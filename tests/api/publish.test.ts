import { describe, expect, it } from 'vitest'
import { createPublishHandler } from '@/lib/handlers/publish'
import { createMemoryRepo } from '@/lib/repo/memory'
import { jsonModel, namesFromPromptModel, sequenceJsonModel } from '../helpers/mock-models'

const DEV = '11111111-1111-4111-8111-111111111111'
const OTHER = '22222222-2222-4222-8222-222222222222'
const req = (body: unknown, dev = DEV) =>
  new Request('http://x', { method: 'POST', headers: { cookie: `aw_did=${dev}` }, body: JSON.stringify(body) })

async function setup(over: { safety?: 'ok' | 'private_only'; label?: 'ok' | 'private_only' } = {}) {
  const repo = createMemoryRepo()
  await repo.insertRant({
    id: 'r1', deviceId: DEV, targetType: 'boss', targetLabel: '김부장',
    content: '김철수 부장 때문에 삼성전자 그만두고 싶다. 김부장 진짜',
    style: 'kneel', aiResponse: '김부장이 사과드립니다', safety: over.safety ?? 'ok',
  })
  const handler = createPublishHandler({
    repo, classifyModel: jsonModel({ label: over.label ?? 'ok', names: ['김철수', '삼성전자'] }),
  })
  return { repo, handler }
}

describe('POST /api/rant/[id]/publish', () => {
  it('미리보기에는 원 호칭·인명·회사명이 없다', async () => {
    const { handler, repo } = await setup()
    const res = await handler(req({ confirm: false }), 'r1')
    expect(res.status).toBe(200)
    const p = await res.json()
    const all = `${p.maskedContent} ${p.maskedAiResponse} ${p.maskedLabel}`
    for (const raw of ['김철수', '삼성전자', '김부장']) expect(all).not.toContain(raw)
    expect(p.maskedContent).toContain('김○○ 부장')
    expect((await repo.getRant('r1'))?.isPublic).toBe(false)
  })
  it('확정하면 마스킹본만 숲에 노출', async () => {
    const { handler, repo } = await setup()
    await handler(req({ confirm: false }), 'r1')
    const res = await handler(req({ confirm: true }), 'r1')
    expect(await res.json()).toEqual({ postId: 'r1' })
    const { items } = await repo.listPosts({ sort: 'new', limit: 20 })
    expect(items).toHaveLength(1)
    expect(JSON.stringify(items[0])).not.toContain('김철수')
    expect(items[0]).not.toHaveProperty('content')
  })
  it('다른 기기 403', async () => {
    const { handler } = await setup()
    expect((await handler(req({ confirm: true }, OTHER), 'r1')).status).toBe(403)
  })
  it('없는 글 404', async () => {
    const { handler } = await setup()
    expect((await handler(req({ confirm: true }), 'nope')).status).toBe(404)
  })
  it('private_only 글 422', async () => {
    const { handler } = await setup({ safety: 'private_only' })
    expect((await handler(req({ confirm: true }), 'r1')).status).toBe(422)
  })
  it('재분류에서 private_only면 422', async () => {
    const { handler, repo } = await setup({ label: 'private_only' })
    expect((await handler(req({ confirm: false }), 'r1')).status).toBe(422)
    expect((await repo.getRant('r1'))?.isPublic).toBe(false)
  })
  it('이미 게시 409', async () => {
    const { handler } = await setup()
    await handler(req({ confirm: false }), 'r1')
    await handler(req({ confirm: true }), 'r1')
    expect((await handler(req({ confirm: true }), 'r1')).status).toBe(409)
  })
})

import { createDeleteHandler } from '@/lib/handlers/publish'

describe('게시 미리보기 일관성', () => {
  it('미리보기 없이 확정하면 409', async () => {
    const { handler } = await setup()
    expect((await handler(req({ confirm: true }), 'r1')).status).toBe(409)
  })
  it('확정 시 미리보기에서 본 그대로 게시 (재분류 결과가 달라도)', async () => {
    const repo = createMemoryRepo()
    await repo.insertRant({
      id: 'r2', deviceId: DEV, targetType: 'boss', targetLabel: null, content: '박지훈 진짜 싫다',
      style: 'kneel', aiResponse: '사과합니다', safety: 'ok',
    })
    const handler = createPublishHandler({
      repo, classifyModel: sequenceJsonModel([{ label: 'ok', names: ['박지훈'] }, { label: 'ok', names: [] }]),
    })
    const preview = await (await handler(req({ confirm: false }), 'r2')).json()
    await handler(req({ confirm: true }), 'r2')
    const post = await repo.getPost('r2')
    expect(post?.maskedContent).toBe(preview.maskedContent)
    expect(post?.maskedContent).not.toContain('박지훈')
  })
  it('호칭도 분류해서 회사명·이름을 가린다', async () => {
    const repo = createMemoryRepo()
    await repo.insertRant({
      id: 'r3', deviceId: DEV, targetType: 'company', targetLabel: '카카오', content: '야근 그만',
      style: 'cider', aiResponse: '카카오가 망신당했다', safety: 'ok',
    })
    const handler = createPublishHandler({ repo, classifyModel: namesFromPromptModel(['카카오']) })
    const p = await (await handler(req({ confirm: false }), 'r3')).json()
    expect(p.maskedLabel).toBe('○○회사')
    expect(p.maskedAiResponse).not.toContain('카카오')
  })
})

describe('DELETE /api/rant/[id]', () => {
  it('작성 기기만 삭제', async () => {
    const { repo } = await setup()
    const del = createDeleteHandler({ repo })
    const mk = (dev: string) => new Request('http://x', { method: 'DELETE', headers: { cookie: `aw_did=${dev}` } })
    expect((await del(mk(OTHER), 'r1')).status).toBe(404)
    expect((await del(mk(DEV), 'r1')).status).toBe(200)
    expect(await repo.getRant('r1')).toBeNull()
  })
})
