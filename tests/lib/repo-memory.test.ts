import { describe, expect, it } from 'vitest'
import { createMemoryRepo } from '@/lib/repo/memory'
import type { NewRant } from '@/lib/repo/types'

const base = (id: string, over: Partial<NewRant> = {}): NewRant => ({
  id, deviceId: 'dev', targetType: 'boss', targetLabel: null, content: '야근 그만', style: 'kneel',
  aiResponse: '죄송합니다', safety: 'ok', ...over,
})

async function seedPublic(repo: ReturnType<typeof createMemoryRepo>, id: string, when?: Date) {
  await repo.insertRant(base(id), when)
  await repo.publishRant(id, { content: `m-${id}`, aiResponse: `r-${id}`, label: null }, when)
}

describe('memory repo', () => {
  it('공감 토글: 두 번 누르면 해제, 종류별 독립', async () => {
    const repo = createMemoryRepo()
    await seedPublic(repo, 'p1')
    expect(await repo.toggleReaction('p1', 'a', 'same')).toEqual({ same: 1, cider: 0, active: true })
    expect(await repo.toggleReaction('p1', 'a', 'cider')).toEqual({ same: 1, cider: 1, active: true })
    expect(await repo.toggleReaction('p1', 'a', 'same')).toEqual({ same: 0, cider: 1, active: false })
  })
  it('신고 3회면 숨김, 같은 사람 중복 신고는 무시', async () => {
    const repo = createMemoryRepo()
    await seedPublic(repo, 'p1')
    expect(await repo.addReport('p1', 'a', 'x')).toEqual({ hidden: false })
    expect(await repo.addReport('p1', 'a', 'x')).toEqual({ hidden: false })
    await repo.addReport('p1', 'b', 'x')
    expect(await repo.addReport('p1', 'c', 'x')).toEqual({ hidden: true })
    expect((await repo.listPosts({ sort: 'new', limit: 20 })).items).toHaveLength(0)
  })
  it('공감순 정렬과 공개 필드만 노출', async () => {
    const repo = createMemoryRepo()
    await seedPublic(repo, 'p1'); await seedPublic(repo, 'p2')
    await repo.toggleReaction('p2', 'a', 'same')
    const { items } = await repo.listPosts({ sort: 'hot', limit: 20 })
    expect(items.map((p) => p.id)).toEqual(['p2', 'p1'])
    expect(items[0]).not.toHaveProperty('content')
    expect(items[0]).not.toHaveProperty('deviceId')
    expect(items[0].maskedContent).toBe('m-p2')
  })
  it('비공개 글은 목록에 없음, 커서 페이지네이션', async () => {
    const repo = createMemoryRepo()
    await repo.insertRant(base('secret'))
    for (let i = 0; i < 25; i++) await seedPublic(repo, `p${i}`)
    const first = await repo.listPosts({ sort: 'new', limit: 20 })
    expect(first.items).toHaveLength(20)
    const second = await repo.listPosts({ sort: 'new', limit: 20, cursor: first.nextCursor })
    expect(second.items).toHaveLength(5)
    expect(second.nextCursor).toBeUndefined()
  })
  it('주간 사이다는 7일 지난 글 제외', async () => {
    const repo = createMemoryRepo()
    const now = new Date('2026-11-29T00:00:00Z')
    await seedPublic(repo, 'old', new Date('2026-11-21T00:00:00Z'))
    await seedPublic(repo, 'new', new Date('2026-11-28T00:00:00Z'))
    await repo.toggleReaction('old', 'a', 'same')
    expect((await repo.weeklyTop(now, 5)).map((p) => p.id)).toEqual(['new'])
  })
  it('삭제는 작성 기기만', async () => {
    const repo = createMemoryRepo()
    await repo.insertRant(base('r1'))
    expect(await repo.deleteRant('r1', 'other')).toBe(false)
    expect(await repo.deleteRant('r1', 'dev')).toBe(true)
    expect(await repo.getRant('r1')).toBeNull()
  })
})
