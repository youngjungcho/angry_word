import { actorCookie, deviceKey, getActor } from '@/lib/actor'
import { isTargetType } from '@/lib/domain'
import type { Repo } from '@/lib/repo/types'

const err = (error: string, status: number) => Response.json({ error }, { status })
const cookieFor = (a: ReturnType<typeof getActor>): Record<string, string> =>
  a.isNew ? { 'set-cookie': actorCookie(a.deviceId) } : {}

export function createReactionHandler(deps: { repo: Repo }) {
  return async function POST(req: Request, id: string) {
    const body = await req.json().catch(() => ({}))
    if (body?.type !== 'same' && body?.type !== 'cider') return err('공감 종류가 올바르지 않아요', 400)
    if (!(await deps.repo.getPost(id))) return err('글을 찾을 수 없어요', 404)
    const actor = getActor(req)
    const r = await deps.repo.toggleReaction(id, deviceKey(actor.deviceId), body.type)
    return Response.json(r, { headers: cookieFor(actor) })
  }
}

export function createReportHandler(deps: { repo: Repo }) {
  return async function POST(req: Request, id: string) {
    const body = await req.json().catch(() => ({}))
    const reason = typeof body?.reason === 'string' ? body.reason.slice(0, 100) : ''
    if (!(await deps.repo.getPost(id))) return err('글을 찾을 수 없어요', 404)
    const actor = getActor(req)
    await deps.repo.addReport(id, deviceKey(actor.deviceId), reason)
    return Response.json({ ok: true }, { headers: cookieFor(actor) })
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
