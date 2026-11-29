'use client'
import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'
import { targetMeta, type TargetType } from '@/lib/domain'
import { readRelief } from '@/lib/relief'

export interface MyRant {
  id: string
  targetType: TargetType
  targetLabel: string | null
  content: string
  aiResponse: string
  isPublic: boolean
  hidden: boolean
  createdAt: string
}

const noop = () => () => {}

export function MyRants({ initial }: { initial: MyRant[] }) {
  const [items, setItems] = useState(initial)
  const relief = useSyncExternalStore(noop, readRelief, () => 0)

  async function remove(id: string) {
    if (!confirm('이 글을 지울까요? 숲에 올린 글이면 숲에서도 사라져요.')) return
    const r = await fetch(`/api/rant/${id}`, { method: 'DELETE' }).catch(() => null)
    if (r?.ok) setItems((xs) => xs.filter((x) => x.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="text-2xl font-display text-bamboo-deep">{items.length}</div>
          <div className="text-xs text-muted">외친 횟수</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="text-2xl font-display text-bamboo-deep">😆 {relief}</div>
          <div className="text-xs text-muted">후련함 누적</div>
        </div>
      </div>
      {items.length === 0 && (
        <p className="py-8 text-center text-sm text-muted">
          아직 외친 적이 없어요. <Link href="/" className="underline">첫 화풀이 하러 가기</Link>
        </p>
      )}
      {items.map((r) => {
        const meta = targetMeta(r.targetType)
        return (
          <article key={r.id} className="rounded-3xl border border-line bg-surface p-4 text-sm">
            <div className="mb-2 flex items-center justify-between text-xs text-muted">
              <span>
                {meta.emoji} {r.targetLabel || meta.label} ·{' '}
                {r.hidden ? '🙈 신고로 숨김' : r.isPublic ? '🌲 숲에 공개' : '🔒 나만 보기'}
              </span>
              <span>{new Date(r.createdAt).toLocaleDateString('ko-KR')}</span>
            </div>
            <Link href={r.isPublic && !r.hidden ? `/forest/${r.id}` : `/result/${r.id}`} className="block space-y-2">
              <p className="line-clamp-2">{r.content}</p>
              <p className="line-clamp-2 text-muted">↳ {r.aiResponse}</p>
            </Link>
            <button type="button" onClick={() => remove(r.id)} className="mt-2 text-xs text-muted underline">
              삭제
            </button>
          </article>
        )
      })}
    </div>
  )
}
