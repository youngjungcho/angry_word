'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Preview {
  maskedContent: string
  maskedAiResponse: string
  maskedLabel: string | null
}

export function PublishSheet({ rantId, onClose }: { rantId: string; onClose: () => void }) {
  const router = useRouter()
  const [preview, setPreview] = useState<Preview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    fetch(`/api/rant/${rantId}/publish`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ confirm: false }),
    })
      .then(async (r) => {
        const data = await r.json()
        if (!alive) return
        if (r.ok) setPreview(data)
        else setError(data.error ?? '미리보기를 만들지 못했어요')
      })
      .catch(() => alive && setError('미리보기를 만들지 못했어요'))
    return () => {
      alive = false
    }
  }, [rantId])

  async function confirmPublish() {
    setBusy(true)
    const r = await fetch(`/api/rant/${rantId}/publish`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ confirm: true }),
    }).catch(() => null)
    const data = await r?.json().catch(() => ({}))
    if (r?.ok && data?.postId) {
      router.push(`/forest/${data.postId}`)
      return
    }
    setError(data?.error ?? '올리지 못했어요. 잠시 후 다시 시도해 주세요')
    setBusy(false)
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/40" onClick={onClose}>
      <div
        role="dialog"
        aria-label="숲에 올리기"
        className="mx-auto w-full max-w-[480px] space-y-4 rounded-t-3xl bg-background p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-xl text-bamboo-deep">📢 숲에 이렇게 올라가요</h2>
        <p className="text-xs text-muted">실명·회사명·연락처는 자동으로 가렸어요. 아직 보이는 게 있으면 올리지 말아 주세요.</p>
        {error && <p role="alert" className="rounded-xl bg-angry-soft px-3 py-2 text-sm text-angry">{error}</p>}
        {!preview && !error && <p className="text-sm text-muted">가리는 중...</p>}
        {preview && (
          <div className="space-y-2 rounded-2xl border border-line bg-surface p-4 text-sm">
            {preview.maskedLabel && <div className="text-xs text-muted">대상: {preview.maskedLabel}</div>}
            <p className="whitespace-pre-wrap">{preview.maskedContent}</p>
            <p className="whitespace-pre-wrap rounded-xl bg-bamboo-soft p-3">{preview.maskedAiResponse}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className="rounded-2xl border border-line py-3 font-bold">취소</button>
          <button
            type="button"
            disabled={!preview || busy}
            onClick={confirmPublish}
            className="rounded-2xl bg-bamboo py-3 font-bold text-white disabled:opacity-40"
          >
            {busy ? '올리는 중...' : '🌲 이대로 올리기'}
          </button>
        </div>
      </div>
    </div>
  )
}
