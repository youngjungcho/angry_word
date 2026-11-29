import { deviceKey, getActor, ipKey } from '@/lib/actor'
import { isTargetType } from '@/lib/domain'
import type { Repo } from '@/lib/repo/types'

const err = (error: string, status: number) => Response.json({ error }, { status })
/** 쿠키 없는 요청은 매번 새 기기 ID가 생기므로 공감·신고에 쓸 수 없다 (proxy가 페이지 방문 시 쿠키 발급) */
const NO_COOKIE = '잠시 후 다시 시도해 주세요'

export function createReactionHandler(deps: { repo: Repo }) {
  return async function POST(req: Request, id: string) {
    const body = await req.json().catch(() => ({}))
    if (body?.type !== 'same' && body?.type !== 'cider') return err('공감 종류가 올바르지 않아요', 400)
    const actor = getActor(req)
    if (actor.isNew) return err(NO_COOKIE, 403)
    if (!(await deps.repo.getPost(id))) return err('글을 찾을 수 없어요', 404)
    const r = await deps.repo.toggleReaction(id, deviceKey(actor.deviceId), body.type)
    return Response.json(r)
  }
}

export function createReportHandler(deps: { repo: Repo }) {
  return async function POST(req: Request, id: string) {
    const body = await req.json().catch(() => ({}))
    const reason = typeof body?.reason === 'string' ? body.reason.slice(0, 100) : ''
    const actor = getActor(req)
    if (actor.isNew) return err(NO_COOKIE, 403)
    if (!(await deps.repo.getPost(id))) return err('글을 찾을 수 없어요', 404)
    // 신고는 IP 해시 기준 1회 — 쿠키를 바꿔가며 혼자 숨기는 것을 막는다
    await deps.repo.addReport(id, ipKey(actor.ipHash), reason)
    return Response.json({ ok: true })
  }
}

export function createListHandler(deps: { repo: Repo }) {
  return async function GET(req: Request) {
    const url = new URL(req.url)
    const sort = url.searchParams.get('sort') === 'new' ? 'new' : 'hot'
    const t = url.searchParams.get('target')
    const target = isTargetType(t) ? t : undefined
    const cursor = url.searchParams.get('cursor') ?? undefined
    const page = await deps.repo.listPosts({ sort, target, cursor, limit: 20 })
    const actor = getActor(req)
    const mine = actor.isNew ? {} : await deps.repo.getActiveReactions(page.items.map((p) => p.id), deviceKey(actor.deviceId))
    return Response.json({ ...page, mine }, { headers: { 'cache-control': 'no-store' } })
  }
}
