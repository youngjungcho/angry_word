import type { LanguageModel } from 'ai'

/**
 * 로컬 개발에서 AI_GATEWAY_API_KEY가 없을 때만 쓰는 가짜 모델.
 * 배포(Vercel) 환경에서는 절대 사용되지 않는다.
 */
export async function devModels(): Promise<{ model?: LanguageModel; classifyModel?: LanguageModel }> {
  if (process.env.NODE_ENV !== 'development' || process.env.VERCEL || process.env.AI_GATEWAY_API_KEY) return {}
  const { MockLanguageModelV4 } = await import('ai/test')
  const { simulateReadableStream } = await import('ai')
  const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
    outputTokens: { total: 1, text: 1, reasoning: undefined },
  }
  const text =
    '(무릎을 꿇으며) 제가 미쳤었습니다... 앞으로 금요일엔 4시에 먼저 퇴근시키고 법카로 치킨 쏘겠습니다. 제발 용서해 주십쇼 ㅠㅠ [개발용 가짜 응답]'
  const model = new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunkDelayInMs: 40,
        chunks: [
          { type: 'text-start', id: 't' },
          ...text.match(/.{1,6}/gu)!.map((delta) => ({ type: 'text-delta' as const, id: 't', delta })),
          { type: 'text-end', id: 't' },
          { type: 'finish', finishReason: { unified: 'stop', raw: undefined }, logprobs: undefined, usage },
        ],
      }),
    }),
  })
  const classifyModel = new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: 'text', text: '{"label":"ok","names":[]}' }],
      finishReason: { unified: 'stop', raw: undefined },
      usage,
      warnings: [],
    }),
  })
  return { model, classifyModel }
}
