import { describe, expect, it } from 'vitest'
import { isAllowedEvent } from '@/lib/events'

describe('이벤트 기록 허용 목록', () => {
  it('정해진 특수 반응 클릭만 허용', () => {
    expect(isAllowedEvent('locked_special:chairman')).toBe(true)
    expect(isAllowedEvent('locked_special:mom')).toBe(true)
    expect(isAllowedEvent('locked_special:news')).toBe(true)
    expect(isAllowedEvent('locked_special:anything')).toBe(false)
    expect(isAllowedEvent('spam')).toBe(false)
    expect(isAllowedEvent(42)).toBe(false)
  })
})
