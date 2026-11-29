'use client'
import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

const SLOTS = {
  feed: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FEED,
  result: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT,
}

/** AdSense 퍼블리셔 ID가 없으면 아무것도 그리지 않는다. */
export function AdSlot({ slot }: { slot: keyof typeof SLOTS }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT
  const pushed = useRef(false)
  useEffect(() => {
    if (!client || pushed.current) return
    pushed.current = true
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {}
  }, [client])
  if (!client) return null
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface p-2">
      <div className="mb-1 text-[10px] text-muted">광고</div>
      <ins
        className="adsbygoogle block"
        data-ad-client={client}
        data-ad-slot={SLOTS[slot]}
        data-ad-format="fluid"
        data-full-width-responsive="true"
      />
    </div>
  )
}
