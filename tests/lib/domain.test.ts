import { describe, expect, it } from 'vitest'
import { LIMITS, STYLES, TARGETS, resolveStyle } from '@/lib/domain'

describe('domain', () => {
  it('random 스타일을 실제 스타일로 바꾼다', () => {
    expect(resolveStyle('random', () => 0)).toBe('kneel')
    expect(resolveStyle('random', () => 0.99)).toBe('cider')
    expect(resolveStyle('sob')).toBe('sob')
    expect(resolveStyle('random', () => 0.3)).toBe('sincere')
  })
  it('대상 6개, 스타일 4개, 제한값', () => {
    expect(TARGETS).toHaveLength(6)
    expect(STYLES).toHaveLength(5)
    expect(STYLES.map((s) => s.label)).toEqual(['비굴하게', '진지하게', '유머러스하게', '사이다 엔딩', '랜덤'])
    expect(LIMITS.freePerDayDevice).toBe(3)
    expect(LIMITS.freePerDayIp).toBe(20)
    expect(LIMITS.contentMax).toBe(500)
  })
})
