import { simulateReadableStream } from 'ai'
import { MockLanguageModelV4 } from 'ai/test'

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 1, text: 1, reasoning: undefined },
}

export function textModel(parts: string[]) {
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: 'text-start', id: 't' },
          ...parts.map((delta) => ({ type: 'text-delta' as const, id: 't', delta })),
          { type: 'text-end', id: 't' },
          { type: 'finish', finishReason: { unified: 'stop', raw: undefined }, logprobs: undefined, usage },
        ],
      }),
    }),
  })
}

export function failingModel() {
  return new MockLanguageModelV4({
    doStream: async () => {
      throw new Error('gateway down')
    },
    doGenerate: async () => {
      throw new Error('gateway down')
    },
  })
}

export function jsonModel(obj: unknown) {
  return new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: 'text', text: JSON.stringify(obj) }],
      finishReason: { unified: 'stop', raw: undefined },
      usage,
      warnings: [],
    }),
  })
}

/** 첫 조각을 보낸 뒤 스트림 도중 오류 */
export function midStreamFailModel() {
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: 'text-start', id: 't' },
          { type: 'text-delta', id: 't', delta: '제가 ' },
          { type: 'error', error: new Error('provider exploded') },
        ],
      }),
    }),
  })
}

/** 프롬프트 내용에 따라 names를 돌려주는 분류 모델 */
export function namesFromPromptModel(known: string[], label: 'ok' | 'private_only' = 'ok') {
  return new MockLanguageModelV4({
    doGenerate: async (opts) => {
      const prompt = JSON.stringify(opts.prompt)
      return {
        content: [{ type: 'text', text: JSON.stringify({ label, names: known.filter((k) => prompt.includes(k)) }) }],
        finishReason: { unified: 'stop', raw: undefined },
        usage,
        warnings: [],
      }
    },
  })
}

/** 호출할 때마다 다른 JSON을 돌려주는 분류 모델 */
export function sequenceJsonModel(values: unknown[]) {
  let i = 0
  return new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: 'text', text: JSON.stringify(values[Math.min(i++, values.length - 1)]) }],
      finishReason: { unified: 'stop', raw: undefined },
      usage,
      warnings: [],
    }),
  })
}
