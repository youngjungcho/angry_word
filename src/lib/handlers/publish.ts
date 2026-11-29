import type { LanguageModel } from 'ai'
import { getActor } from '@/lib/actor'
import { classify } from '@/lib/ai/safety'
import { maskText } from '@/lib/mask'
import type { Repo } from '@/lib/repo/types'

const err = (error: string, status: number) => Response.json({ error }, { status })

export function createPublishHandler(deps: { repo: Repo; classifyModel?: LanguageModel }) {
  return async function POST(req: Request, id: string): Promise<Response> {
    const body = await req.json().catch(() => ({}))
    const actor = getActor(req)
    const rant = await deps.repo.getRant(id)
    if (!rant) return err('글을 찾을 수 없어요', 404)
    if (actor.isNew || rant.deviceId !== actor.deviceId) return err('내가 쓴 글만 올릴 수 있어요', 403)
    if (rant.isPublic) return err('이미 숲에 올린 글이에요', 409)
    if (rant.safety !== 'ok') return err('이 글은 나만 볼 수 있어요', 422)

    const check = await classify(rant.content, deps.classifyModel)
    if (check.label !== 'ok') return err('이 글은 나만 볼 수 있어요', 422)

    const extraTerms = rant.targetLabel ? [rant.targetLabel] : []
    const opts = { names: check.names, extraTerms }
    const masked = {
      content: maskText(rant.content, opts),
      aiResponse: maskText(rant.aiResponse, opts),
      label: rant.targetLabel ? maskText(rant.targetLabel, opts) : null,
    }
    if (body?.confirm !== true) {
      return Response.json({ maskedContent: masked.content, maskedAiResponse: masked.aiResponse, maskedLabel: masked.label })
    }
    await deps.repo.publishRant(id, masked)
    return Response.json({ postId: id })
  }
}


export function createDeleteHandler(deps: { repo: Repo }) {
  return async function DELETE(req: Request, id: string): Promise<Response> {
    const actor = getActor(req)
    if (actor.isNew) return err('글을 찾을 수 없어요', 404)
    const ok = await deps.repo.deleteRant(id, actor.deviceId)
    return ok ? Response.json({ ok: true }) : err('글을 찾을 수 없어요', 404)
  }
}
