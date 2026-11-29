'use client'
import { useState } from 'react'

const SPECIALS = [
  { id: 'chairman', emoji: '👑', label: '회장님 등판' },
  { id: 'mom', emoji: '👵', label: '부장 엄마 등판' },
  { id: 'news', emoji: '📺', label: '9시 뉴스 보도' },
]

export function LockedSpecials() {
  const [toast, setToast] = useState<string | null>(null)
  const click = (id: string) => {
    setToast('곧 출시돼요! 기다려 주셔서 고마워요 🙏')
    fetch('/api/events', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: `locked_special:${id}` }),
    }).catch(() => {})
    setTimeout(() => setToast(null), 2000)
  }
  return (
    <div className="space-y-2">
      <div className="text-xs text-muted">✨ 특수 반응</div>
      <div className="flex gap-2 overflow-x-auto">
        {SPECIALS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => click(s.id)}
            className="shrink-0 rounded-full border border-dashed border-line px-3 py-2 text-sm text-muted"
          >
            {s.emoji} {s.label} 🔒 곧 출시
          </button>
        ))}
      </div>
      {toast && <div role="status" className="text-xs text-bamboo-deep">{toast}</div>}
    </div>
  )
}
