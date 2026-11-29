// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { AdSlot } from '@/components/AdSlot'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('AdSlot', () => {
  it('퍼블리셔 ID가 없으면 아무것도 그리지 않는다', () => {
    vi.stubEnv('NEXT_PUBLIC_ADSENSE_CLIENT', '')
    const { container } = render(<AdSlot slot="feed" />)
    expect(container).toBeEmptyDOMElement()
  })
  it('있으면 adsbygoogle 슬롯을 그린다', () => {
    vi.stubEnv('NEXT_PUBLIC_ADSENSE_CLIENT', 'ca-pub-123')
    const { container } = render(<AdSlot slot="feed" />)
    expect(container.querySelector('ins.adsbygoogle')).toHaveAttribute('data-ad-client', 'ca-pub-123')
  })
})
