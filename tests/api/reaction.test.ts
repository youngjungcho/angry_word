import { describe, expect, it } from 'vitest'
import { createReactionHandler, createReportHandler } from '@/lib/handlers/posts'
import { createMemoryRepo } from '@/lib/repo/memory'

const DEV = '11111111-1111-4111-8111-111111111111'
const req = (body: unknown, dev: string | null = DEV, ip = '1.1.1.1') =>
  new Request('http://x', {
    method: 'POST',
    headers: { ...(dev ? { cookie: `aw_did=${dev}` } : {}), 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
const devN = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

async function setup() {
  const repo = createMemoryRepo()
  await repo.insertRant({ id: 'p1', deviceId: 'w', targetType: 'boss', targetLabel: null, content: 'x', style: 'sob', aiResponse: 'y', safety: 'ok' })
  await repo.publishRant('p1', { content: 'x', aiResponse: 'y', label: null })
  return { repo, react: createReactionHandler({ repo }), report: createReportHandler({ repo }) }
}

describe('reaction / report', () => {
  it('같은 기기 same 두 번 → 해제', async () => {
    const { react } = await setup()
    await react(req({ type: 'same' }), 'p1')
    const res = await react(req({ type: 'same' }), 'p1')
    expect(await res.json()).toEqual({ same: 0, cider: 0, active: false })
  })
  it('same과 cider는 독립', async () => {
    const { react } = await setup()
    await react(req({ type: 'same' }), 'p1')
    expect(await (await react(req({ type: 'cider' }), 'p1')).json()).toEqual({ same: 1, cider: 1, active: true })
  })
  it('잘못된 타입 400, 없는 글 404', async () => {
    const { react } = await setup()
    expect((await react(req({ type: 'love' }), 'p1')).status).toBe(400)
    expect((await react(req({ type: 'same' }), 'nope')).status).toBe(404)
  })
  it('신고는 ok, 없는 글 404', async () => {
    const { report } = await setup()
    expect(await (await report(req({ reason: '실명 노출' }), 'p1')).json()).toEqual({ ok: true })
    expect((await report(req({ reason: 'x' }), 'nope')).status).toBe(404)
  })
  it('쿠키 없는 공감·신고는 403', async () => {
    const { react, report } = await setup()
    expect((await react(req({ type: 'same' }, null), 'p1')).status).toBe(403)
    expect((await report(req({ reason: 'x' }, null), 'p1')).status).toBe(403)
  })
  it('같은 IP에서 쿠키만 바꿔 신고해도 숨겨지지 않음', async () => {
    const { report, repo } = await setup()
    for (let i = 0; i < 3; i++) await report(req({ reason: 'x' }, devN(i), '7.7.7.7'), 'p1')
    expect(await repo.getPost('p1')).not.toBeNull()
  })
  it('서로 다른 IP 3곳에서 신고하면 숨김', async () => {
    const { report, repo } = await setup()
    for (let i = 0; i < 3; i++) await report(req({ reason: 'x' }, devN(i), `8.8.8.${i}`), 'p1')
    expect(await repo.getPost('p1')).toBeNull()
  })
})
