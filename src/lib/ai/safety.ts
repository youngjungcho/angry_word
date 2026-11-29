import { generateText, Output, type LanguageModel } from 'ai'
import { z } from 'zod'
import type { SafetyLabel } from '@/lib/domain'
import { MODEL } from './model'
import { CLASSIFY_PROMPT } from './prompts'

const schema = z.object({
  label: z.enum(['ok', 'private_only', 'crisis']),
  names: z.array(z.string()).max(20),
})

export interface Classification {
  label: SafetyLabel
  names: string[]
}

/** 분류 실패 시 공개를 막는 쪽(private_only)으로 안전하게 떨어진다. */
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
    return output
  } catch (e) {
    console.error('classify failed', e)
    return { label: 'private_only', names: [] }
  }
}
