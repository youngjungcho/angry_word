'use client'
import { Fragment, useState } from 'react'
import type { ReactionType } from '@/lib/domain'
import type { Post } from '@/lib/repo/types'
import { PostCard } from './PostCard'
import { AdSlot } from './AdSlot'

export function ForestFeed({
  initial, initialCursor, initialMine, query,
}: { initial: Post[]; initialCursor?: string; initialMine: Record<string, ReactionType[]>; query: string }) {
  const [items, setItems] = useState(initial)
  const [cursor, setCursor] = useState(initialCursor)
  const [mine, setMine] = useState(initialMine)
  const [loading, setLoading] = useState(false)

  async function more() {
    if (!cursor || loading) return
    setLoading(true)
    try {
      const r = await fetch(`/api/posts?${query}&cursor=${encodeURIComponent(cursor)}`)
      const data = await r.json()
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id))
        return [...prev, ...data.items.filter((p: Post) => !seen.has(p.id))]
      })
      setMine((m) => ({ ...m, ...data.mine }))
      setCursor(data.nextCursor)
    } finally {
      setLoading(false)
    }
  }

  if (!items.length) {
    return <p className="py-10 text-center text-sm text-muted">아직 조용한 숲이에요. 첫 번째로 외쳐 보세요 🌲</p>
  }
  return (
    <div className="space-y-3">
      {items.map((p, i) => (
        <Fragment key={p.id}>
          <PostCard post={p} mine={mine[p.id]} />
          {(i + 1) % 8 === 0 && <AdSlot slot="feed" />}
        </Fragment>
      ))}
      {cursor && (
        <button type="button" onClick={more} disabled={loading} className="w-full rounded-2xl border border-line py-3 text-sm">
          {loading ? '불러오는 중...' : '더 보기'}
        </button>
      )}
    </div>
  )
}
