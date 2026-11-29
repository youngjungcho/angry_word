import { generateText, Output, type LanguageModel } from 'ai'
import { z } from 'zod'
import type { SafetyLabel } from '@/lib/domain'
import { MODEL } from './model'
import { CLASSIFY_PROMPT } from './prompts'
import { localClassify } from './fallback'

const schema = z.object({
  label: z.enum(['ok', 'private_only', 'crisis']),
  names: z.array(z.string()).max(20),
})

export interface Classification {
  label: SafetyLabel
  names: string[]
  /** false면 AI 대신 로컬 규칙으로 분류한 결과 */
  ai: boolean
}

/** AI 분류가 실패하면 로컬 규칙(위기 신호 감지)으로 대신한다. */
export async function classify(content: string, model: LanguageModel = MODEL): Promise<Classification> {
  try {
    const { output } = await generateText({
      model,
      instructions: CLASSIFY_PROMPT,
      prompt: content,
      output: Output.object({ schema }),
      maxRetries: 1,
      timeout: { totalMs: 10_000 },
    })
    return { ...output, ai: true }
  } catch (e) {
    console.error('classify failed', e)
    return { ...localClassify(content), ai: false }
  }
}
