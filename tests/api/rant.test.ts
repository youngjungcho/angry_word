import { describe, expect, it } from 'vitest'
import { createRantHandler } from '@/app/api/rant/handler'
import { createMemoryRepo } from '@/lib/repo/memory'
import { deviceKey } from '@/lib/actor'
import { seoulDate } from '@/lib/quota'
import { failingModel, jsonModel, midStreamFailModel, textModel } from '../helpers/mock-models'

const DEV = '11111111-1111-4111-8111-111111111111'
const req = (body: unknown) =>
  new Request('http://x/api/rant', {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `aw_did=${DEV}`, 'x-forwarded-for': '9.9.9.9' },
    body: JSON.stringify(body),
  })
const ok = { targetType: 'boss', content: '금요일 6시에 회의 잡지 마세요', style: 'random' }

function setup(opts: { model?: ReturnType<typeof textModel>; label?: string } = {}) {
  const repo = createMemoryRepo()
  const handler = createRantHandler({
    repo,
    quota: true,
    model: opts.model ?? textModel(['제가 ', '미쳤었습니다']),
    classifyModel: jsonModel({ label: opts.label ?? 'ok', names: [] }),
  })
  const used = () => repo.getUsage(deviceKey(DEV), seoulDate())
  return { repo, handler, used }
}

describe('POST /api/rant', () => {
  it('정상: 스트림 본문, 저장, 횟수 차감', async () => {
    const { repo, handler, used } = setup()
    const res = await handler(req(ok))
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('제가 미쳤었습니다')
    const id = res.headers.get('x-rant-id')!
    expect(res.headers.get('x-safety')).toBe('ok')
    expect(res.headers.get('x-remaining')).toBe('2')
    const saved = await repo.getRant(id)
    expect(saved?.aiResponse).toBe('제가 미쳤었습니다')
    expect(['kneel', 'sincere', 'sob', 'cider']).toContain(saved?.style)
    expect(await used()).toBe(1)
  })
  it.each([
    ['공백만', { ...ok, content: '   ' }],
    ['501자', { ...ok, content: 'ㅋ'.repeat(501) }],
    ['이모지만', { ...ok, content: '🤬🤬🤬' }],
    ['잘못된 대상', { ...ok, targetType: 'cat' }],
    ['21자 호칭', { ...ok, targetLabel: '가'.repeat(21) }],
  ])('%s → 400, 차감 없음', async (_n, body) => {
    const { handler, used } = setup()
    const res = await handler(req(body))
    expect(res.status).toBe(400)
    expect((await res.json()).error).toBeTruthy()
    expect(await used()).toBe(0)
  })
  it('JSON이 아니면 400', async () => {
    const { handler } = setup()
    const res = await handler(new Request('http://x', { method: 'POST', body: 'nope' }))
    expect(res.status).toBe(400)
  })
  it('AI를 쓸 수 없으면 기본 답변으로 대체하고 저장한다', async () => {
    const { repo, handler, used } = setup({ model: failingModel() as never })
    const failing = failingModel()
    const h = createRantHandler({ repo, model: failing, classifyModel: failing, quota: true })
    const res = await h(req(ok))
    expect(res.status).toBe(200)
    expect(res.headers.get('x-fallback')).toBe('1')
    expect(res.headers.get('x-safety')).toBe('ok')
    const text = await res.text()
    expect(text.length).toBeGreaterThan(20)
    const saved = await repo.getRant(res.headers.get('x-rant-id')!)
    expect(saved?.aiResponse).toBe(text)
    expect(await used()).toBe(1)
    void handler
  })
  it('AI를 쓸 수 없을 때도 위기 신호는 상담 안내', async () => {
    const repo = createMemoryRepo()
    const failing = failingModel()
    const h = createRantHandler({ repo, model: failing, classifyModel: failing })
    const res = await h(req({ ...ok, content: '회사 때문에 다 죽고 싶다' }))
    expect(await res.json()).toEqual({ crisis: true })
  })
  it('정상 AI 응답에는 x-fallback 헤더가 없다', async () => {
    const { handler } = setup()
    const res = await handler(req(ok))
    await res.text()
    expect(res.headers.get('x-fallback')).toBeNull()
  })
  it('하루 3회 사용 후 429', async () => {
    const { repo, handler } = setup()
    for (let i = 0; i < 3; i++) await repo.incUsage(deviceKey(DEV), seoulDate())
    const res = await handler(req(ok))
    expect(res.status).toBe(429)
    expect((await res.json()).error).toBe('오늘 무료 횟수를 다 썼어요')
  })
  it('위기 입력 → crisis 응답, 차감 없음', async () => {
    const { handler, used } = setup({ label: 'crisis' })
    const res = await handler(req(ok))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ crisis: true })
    expect(await used()).toBe(0)
  })
  it('private_only 라벨이 헤더로 전달', async () => {
    const { handler } = setup({ label: 'private_only' })
    const res = await handler(req(ok))
    await res.text()
    expect(res.headers.get('x-safety')).toBe('private_only')
  })
  it('첫 방문이면 쿠키 발급', async () => {
    const { handler } = setup()
    const res = await handler(new Request('http://x', { method: 'POST', body: JSON.stringify(ok) }))
    await res.text()
    expect(res.headers.get('set-cookie')).toMatch(/^aw_did=/)
  })
  it('동시 요청 5개 중 3개만 통과', async () => {
    const { handler, used } = setup()
    const res = await Promise.all(Array.from({ length: 5 }, () => handler(req(ok))))
    await Promise.all(res.map((r) => r.text()))
    expect(res.map((r) => r.status).sort()).toEqual([200, 200, 200, 429, 429])
    expect(await used()).toBe(3)
  })
  it('스트림 도중 실패 → 클라이언트가 오류를 받고, 차감·저장 없음', async () => {
    const { repo, handler, used } = setup({ model: midStreamFailModel() as never })
    const res = await handler(req(ok))
    expect(res.status).toBe(200)
    await expect(res.text()).rejects.toThrow()
    expect(await used()).toBe(0)
    expect(await repo.listRantsByDevice(DEV)).toHaveLength(0)
  })
  it('기본 설정은 무제한 무료: 10번 연속 요청해도 모두 통과, 남은 횟수 헤더 없음', async () => {
    const repo = createMemoryRepo()
    const h = createRantHandler({ repo, model: textModel(['네']), classifyModel: jsonModel({ label: 'ok', names: [] }) })
    for (let i = 0; i < 10; i++) {
      const res = await h(req(ok))
      expect(res.status).toBe(200)
      expect(res.headers.get('x-remaining')).toBeNull()
      await res.text()
    }
  })
})
