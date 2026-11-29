import { streamText, type LanguageModel } from 'ai'
import { MODEL } from './model'
import { buildSystemPrompt, buildUserPrompt, type PromptInput } from './prompts'

export interface ReactionStream {
  /** 첫 텍스트 조각. AI 호출이 실패하면 null */
  first: string | null
  /** 나머지 조각들 */
  rest: AsyncIterator<string>
  /** 스트림 도중 오류가 있었는지 (rest 소진 후 확인) */
  failed: () => boolean
}

export async function startReaction(input: PromptInput & { content: string }, model: LanguageModel = MODEL): Promise<ReactionStream> {
  let error: unknown = null
  const result = streamText({
    model,
    instructions: buildSystemPrompt(input),
    prompt: buildUserPrompt(input.content),
    maxRetries: 1,
    timeout: { firstChunkMs: 15_000, chunkMs: 10_000, totalMs: 45_000 },
    onError({ error: e }) {
      error = e
      console.error('reaction stream error', e)
    },
  })
  const it = result.textStream[Symbol.asyncIterator]()
  let first: string | null = null
  try {
    while (first === null) {
      const n = await it.next()
      if (n.done) break
      if (n.value) first = n.value
    }
  } catch (e) {
    error = e
  }
  return { first: error ? null : first, rest: it, failed: () => error !== null }
}
