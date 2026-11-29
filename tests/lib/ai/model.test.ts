import { expect, it } from 'vitest'
import { MODEL } from '@/lib/ai/model'

it('AI Gateway 모델 ID 형식 (점 버전 표기)', () => {
  expect(MODEL).toBe('anthropic/claude-haiku-5.5')
})
