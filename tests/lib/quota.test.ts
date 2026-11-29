import { describe, expect, it } from 'vitest'
import { checkQuota, consumeQuota, seoulDate } from '@/lib/quota'
import { getActor } from '@/lib/actor'
import { createMemoryRepo } from '@/lib/repo/memory'

const at = (iso: string) => new Date(iso)

describe('seoulDate', () => {
  it('UTC 15:00이 서울 자정 경계', () => {
    expect(seoulDate(at('2026-11-29T14:59:59Z'))).toBe('2026-11-29')
    expect(seoulDate(at('2026-11-29T15:00:00Z'))).toBe('2026-11-30')
  })
})

describe('quota', () => {
  it('기기당 하루 3회, 다음 날 초기화', async () => {
    const repo = createMemoryRepo()
    const actor = { deviceId: 'd1', ipHash: 'ip1' }
    const now = at('2026-11-29T03:00:00Z')
    for (let i = 0; i < 3; i++) {
      expect((await checkQuota(repo, actor, now)).allowed).toBe(true)
      await consumeQuota(repo, actor, now)
    }
    expect(await checkQuota(repo, actor, now)).toEqual({ allowed: false, remaining: 0 })
    expect(await checkQuota(repo, actor, at('2026-11-29T15:00:00Z'))).toEqual({ allowed: true, remaining: 3 })
  })
  it('쿠키를 바꿔도 같은 IP는 하루 20회까지', async () => {
    const repo = createMemoryRepo()
    const now = at('2026-11-29T03:00:00Z')
    for (let i = 0; i < 20; i++) await consumeQuota(repo, { deviceId: `d${i}`, ipHash: 'same' }, now)
    expect((await checkQuota(repo, { deviceId: 'fresh', ipHash: 'same' }, now)).allowed).toBe(false)
  })
})

describe('getActor', () => {
  it('쿠키가 없으면 새 기기 ID', () => {
    const a = getActor(new Request('http://x', { headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } }))
    expect(a.isNew).toBe(true)
    expect(a.deviceId).toMatch(/^[0-9a-f-]{36}$/)
    const b = getActor(new Request('http://x', { headers: { cookie: `aw_did=${a.deviceId}`, 'x-forwarded-for': '1.2.3.4' } }))
    expect(b).toMatchObject({ isNew: false, deviceId: a.deviceId, ipHash: a.ipHash })
  })
  it('잘못된 형식의 쿠키는 무시', () => {
    const a = getActor(new Request('http://x', { headers: { cookie: 'aw_did=../../evil' } }))
    expect(a.isNew).toBe(true)
  })
})
