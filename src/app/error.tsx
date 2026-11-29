'use client'

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-4 py-16 text-center">
      <div className="text-5xl">😵</div>
      <h1 className="font-display text-2xl text-bamboo-deep">숲에 잠깐 돌풍이 불었어요</h1>
      <p className="text-sm text-muted">잠시 후 다시 시도해 주세요.</p>
      <button type="button" onClick={reset} className="rounded-2xl bg-bamboo px-4 py-3 text-sm font-bold text-white">
        다시 시도
      </button>
    </div>
  )
}
