'use client'
import { useState } from 'react'

export function ShareButton({ text }: { text: string }) {
  const [note, setNote] = useState<string | null>(null)
  async function share() {
    const url = location.href
    try {
      if (navigator.share) {
        await navigator.share({ text: `${text}\n\n🌲 앵그리워드`, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setNote('링크를 복사했어요!')
    } catch {}
  }
  return (
    <div>
      <button type="button" onClick={share} className="w-full rounded-2xl border border-line bg-surface py-3 font-bold">
        🔗 공유하기
      </button>
      {note && <p role="status" className="mt-1 text-center text-xs text-bamboo-deep">{note}</p>}
    </div>
  )
}
