import { describe, expect, it } from 'vitest'
import { LIMITS, STYLES, TARGETS, resolveStyle } from '@/lib/domain'

describe('domain', () => {
  it('random 스타일을 실제 스타일로 바꾼다', () => {
    expect(resolveStyle('random', () => 0)).toBe('kneel')
    expect(resolveStyle('random', () => 0.99)).toBe('cider')
    expect(resolveStyle('sob')).toBe('sob')
  })
  it('대상 6개, 스타일 4개, 제한값', () => {
    expect(TARGETS).toHaveLength(6)
    expect(STYLES).toHaveLength(4)
    expect(LIMITS.freePerDayDevice).toBe(3)
    expect(LIMITS.freePerDayIp).toBe(20)
    expect(LIMITS.contentMax).toBe(500)
  })
})
