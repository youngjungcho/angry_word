import { describe, expect, it } from 'vitest'
import { buildSystemPrompt } from '@/lib/ai/prompts'

describe('buildSystemPrompt', () => {
  it.each([
    ['kneel', '비굴'],
    ['sob', '반성문'],
    ['cider', '망신'],
    ['sincere', '진심'],
  ] as const)('%s 스타일 지시 포함', (style, kw) => {
    const p = buildSystemPrompt({ targetType: 'boss', style })
    expect(p).toContain(kw)
    expect(p).toContain('욕설')
    expect(p).toContain('훈계')
    expect(p).toContain('상사')
  })
  it('호칭이 있으면 포함', () => {
    expect(buildSystemPrompt({ targetType: 'boss', targetLabel: '김부장', style: 'kneel' })).toContain('김부장')
  })
})
