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

    if (body?.confirm === true) {
      // 사용자가 미리보기에서 확인한 마스킹본 그대로 게시한다
      if (rant.maskedContent === null || rant.maskedAiResponse === null) return err('미리보기를 먼저 확인해 주세요', 409)
      const masked = { content: rant.maskedContent, aiResponse: rant.maskedAiResponse, label: rant.maskedLabel }
      await deps.repo.publishRant(id, masked)
      return Response.json({ postId: id })
    }

    if (rant.maskedContent !== null && rant.maskedAiResponse !== null) {
      return Response.json({ maskedContent: rant.maskedContent, maskedAiResponse: rant.maskedAiResponse, maskedLabel: rant.maskedLabel })
    }
    // 호칭도 함께 분류해야 호칭 속 실명·회사명을 찾을 수 있다
    const check = await classify([rant.targetLabel, rant.content].filter(Boolean).join('\n'), deps.classifyModel)
    if (check.label !== 'ok') return err('이 글은 나만 볼 수 있어요', 422)

    const extraTerms = rant.targetLabel ? [rant.targetLabel] : []
    const opts = { names: check.names, extraTerms }
    const masked = {
      content: maskText(rant.content, opts),
      aiResponse: maskText(rant.aiResponse, opts),
      label: rant.targetLabel ? maskText(rant.targetLabel, opts) : null,
    }
    await deps.repo.saveMasked(id, masked)
    return Response.json({ maskedContent: masked.content, maskedAiResponse: masked.aiResponse, maskedLabel: masked.label })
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
