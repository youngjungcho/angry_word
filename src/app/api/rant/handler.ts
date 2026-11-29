import { randomUUID } from 'node:crypto'
import type { LanguageModel } from 'ai'
import { LIMITS, isReactionStyle, isTargetType, resolveStyle, type TargetType, type ReactionStyle } from '@/lib/domain'
import { actorCookie, getActor } from '@/lib/actor'
import { releaseQuota, reserveQuota } from '@/lib/quota'
import { classify } from '@/lib/ai/safety'
import { startReaction } from '@/lib/ai/react'
import { fallbackReaction } from '@/lib/ai/fallback'
import type { Repo } from '@/lib/repo/types'

export const AI_FAIL = 'AI가 잠시 도망갔어요. 다시 시도해 주세요'
export const QUOTA_FAIL = '오늘 무료 횟수를 다 썼어요'

const bad = (error: string, status = 400) => Response.json({ error }, { status })

interface Body {
  targetType: TargetType
  targetLabel: string | null
  content: string
  style: ReactionStyle
}

function parse(raw: unknown): Body | string {
  if (!raw || typeof raw !== 'object') return '요청 형식이 올바르지 않아요'
  const b = raw as Record<string, unknown>
  if (!isTargetType(b.targetType)) return '대상을 골라 주세요'
  if (!isReactionStyle(b.style)) return '반응 스타일을 골라 주세요'
  const content = typeof b.content === 'string' ? b.content.trim() : ''
  if (!content) return '하고 싶은 말을 적어 주세요'
  if ([...content].length > LIMITS.contentMax) return `${LIMITS.contentMax}자까지 쓸 수 있어요`
  if (!/[\p{L}\p{N}]/u.test(content)) return '이모지만으로는 부족해요. 한 마디라도 적어 주세요'
  const label = typeof b.targetLabel === 'string' ? b.targetLabel.trim() : ''
  if ([...label].length > LIMITS.labelMax) return `호칭은 ${LIMITS.labelMax}자까지예요`
  return { targetType: b.targetType, style: b.style, content, targetLabel: label || null }
}

export function createRantHandler(deps: {
  repo: Repo
  model?: LanguageModel
  classifyModel?: LanguageModel
  /** 무료 횟수 제한 사용 여부 (기본값은 LIMITS.quotaEnabled) */
  quota?: boolean
}) {
  const useQuota = deps.quota ?? LIMITS.quotaEnabled
  return async function POST(req: Request): Promise<Response> {
    let raw: unknown
    try {
      raw = await req.json()
    } catch {
      return bad('요청 형식이 올바르지 않아요')
    }
    const body = parse(raw)
    if (typeof body === 'string') return bad(body)

    const actor = getActor(req)
    const cookieHeaders: Record<string, string> = actor.isNew ? { 'set-cookie': actorCookie(actor.deviceId) } : {}
    const quota = useQuota ? await reserveQuota(deps.repo, actor) : null
    if (quota && !quota.allowed) return Response.json({ error: QUOTA_FAIL }, { status: 429, headers: cookieHeaders })
    const release = async () => {
      if (quota) await releaseQuota(deps.repo, actor).catch((e) => console.error('quota release failed', e))
    }

    const safety = await classify(body.content, deps.classifyModel ?? deps.model)
    if (safety.label === 'crisis') {
      await release()
      return Response.json({ crisis: true }, { headers: cookieHeaders })
    }

    const style = resolveStyle(body.style)
    const reaction = await startReaction({ ...body, style }, deps.model)
    // AI를 쓸 수 없으면(결제 미등록·장애) 오류 대신 미리 써 둔 기본 답변을 보여 준다
    const fallback = reaction.first === null
    const first = fallback ? fallbackReaction({ ...body, style, content: body.content }) : reaction.first!

    const id = randomUUID()
    const encoder = new TextEncoder()
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let full = first
        controller.enqueue(encoder.encode(full))
        try {
          while (!fallback) {
            const n = await reaction.rest.next()
            if (n.done) break
            full += n.value
            controller.enqueue(encoder.encode(n.value))
          }
          if (!fallback && reaction.failed()) throw new Error('reaction stream failed')
          await deps.repo.insertRant({
            id, deviceId: actor.deviceId, targetType: body.targetType, targetLabel: body.targetLabel,
            content: body.content, style, aiResponse: full, safety: safety.label,
          })
          controller.close()
        } catch (e) {
          console.error('rant stream failed', e)
          await release()
          // 클라이언트의 reader.read()가 실패하도록 스트림을 오류로 끝낸다
          controller.error(new Error(AI_FAIL))
        }
      },
    })
    return new Response(stream, {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'x-rant-id': id,
        'x-safety': safety.label,
        'x-style': style,
        ...(quota ? { 'x-remaining': String(quota.remaining) } : {}),
        ...(fallback ? { 'x-fallback': '1' } : {}),
        ...cookieHeaders,
      },
    })
  }
}
