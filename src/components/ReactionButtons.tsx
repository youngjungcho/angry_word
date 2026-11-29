'use client'
import { useState } from 'react'
import type { ReactionType } from '@/lib/domain'

export function ReactionButtons({
  postId, same, cider, mine = [],
}: { postId: string; same: number; cider: number; mine?: ReactionType[] }) {
  const [counts, setCounts] = useState({ same, cider })
  const [active, setActive] = useState<Set<ReactionType>>(new Set(mine))
  const [busy, setBusy] = useState(false)

  async function toggle(type: ReactionType) {
    if (busy) return
    setBusy(true)
    try {
      const res = await fetch(`/api/posts/${postId}/reaction`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type }),
      })
      if (!res.ok) return
      const r = await res.json()
      setCounts({ same: r.same, cider: r.cider })
      setActive((prev) => {
        const next = new Set(prev)
        if (r.active) next.add(type)
        else next.delete(type)
        return next
      })
    } finally {
      setBusy(false)
    }
  }

  const cls = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition active:scale-95 ${on ? 'border-bamboo bg-bamboo-soft font-bold text-bamboo-deep' : 'border-line'}`
  return (
    <div className="flex gap-2">
      <button type="button" aria-pressed={active.has('same')} className={cls(active.has('same'))} onClick={() => toggle('same')}>
        🙋 나도 당함 {fmt(counts.same)}
      </button>
      <button type="button" aria-pressed={active.has('cider')} className={cls(active.has('cider'))} onClick={() => toggle('cider')}>
        😆 사이다 {fmt(counts.cider)}
      </button>
    </div>
  )
}

export function fmt(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n)
}
