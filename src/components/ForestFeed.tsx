'use client'
import Link from 'next/link'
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
  const [failed, setFailed] = useState(false)

  async function more() {
    if (!cursor || loading) return
    setLoading(true)
    setFailed(false)
    try {
      const r = await fetch(`/api/posts?${query}&cursor=${encodeURIComponent(cursor)}`)
      if (!r.ok) throw new Error(String(r.status))
      const data = await r.json()
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id))
        return [...prev, ...data.items.filter((p: Post) => !seen.has(p.id))]
      })
      setMine((m) => ({ ...m, ...data.mine }))
      setCursor(data.nextCursor)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  if (!items.length) {
    return (
      <div className="space-y-4 py-10 text-center">
        <p className="text-sm text-muted">아직 조용한 숲이에요. 첫 번째로 외쳐 보세요 🌲</p>
        <Link href="/" className="inline-block rounded-2xl bg-bamboo px-5 py-3 font-bold text-white">✍️ 화풀이 하러 가기</Link>
      </div>
    )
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
          {loading ? '불러오는 중...' : failed ? '다시 불러오기' : '더 보기'}
        </button>
      )}
    </div>
  )
}
