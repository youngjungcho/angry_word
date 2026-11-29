'use client'
import Link from 'next/link'
import { useState } from 'react'
import type { SafetyLabel } from '@/lib/domain'
import { addRelief } from '@/lib/relief'
import { PublishSheet } from './PublishSheet'

export function ResultActions({
  rantId, safety, shareText, onRetry, publishedId, autoPublish = false,
}: {
  rantId: string | null
  safety: SafetyLabel
  shareText: string
  onRetry?: () => void
  autoPublish?: boolean
  publishedId?: string | null
}) {
  const [relief, setRelief] = useState<number | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [publishing, setPublishing] = useState(autoPublish && !!rantId && safety === 'ok')

  async function share() {
    const text = `${shareText}\n\n🌲 앵그리워드 — 직장인 대나무숲`
    try {
      if (navigator.share) {
        await navigator.share({ text, url: location.origin })
        return
      }
      await navigator.clipboard.writeText(text)
      setNote('복사했어요! 단톡방에 붙여 넣어 보세요')
    } catch {
      /* 사용자가 공유 취소 */
    }
  }

  const btn = 'rounded-2xl border border-line bg-surface py-3 text-sm font-bold active:scale-95 transition'
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={btn} onClick={() => setRelief(addRelief())}>
          😆 후련함 +1{relief !== null && ` (${relief})`}
        </button>
        {onRetry ? (
          <button type="button" className={btn} onClick={onRetry}>🔄 다른 답변 받기</button>
        ) : (
          <span className={`${btn} text-center text-muted`}>🌙 내일 또 와요</span>
        )}
        {safety === 'private_only' ? (
          <span className={`${btn} col-span-2 text-center text-muted`}>🔒 이 글은 나만 볼 수 있어요</span>
        ) : publishedId ? (
          <Link href={`/forest/${publishedId}`} className={`${btn} text-center`}>🌲 숲에서 보기</Link>
        ) : rantId ? (
          <button type="button" onClick={() => setPublishing(true)} className={`${btn} bg-bamboo text-white`}>
            📢 숲에 올리기
          </button>
        ) : null}
        <button type="button" className={`${btn} ${safety === 'private_only' ? 'col-span-2' : ''}`} onClick={share}>
          🖼 공유하기
        </button>
      </div>
      {note && <p role="status" className="text-center text-xs text-bamboo-deep">{note}</p>}
      {publishing && rantId && <PublishSheet rantId={rantId} onClose={() => setPublishing(false)} />}
    </div>
  )
}
