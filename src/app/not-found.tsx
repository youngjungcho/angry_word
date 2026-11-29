import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="space-y-4 py-16 text-center">
      <div className="text-5xl">🍃</div>
      <h1 className="font-display text-2xl text-bamboo-deep">바람에 날아간 페이지예요</h1>
      <p className="text-sm text-muted">지워졌거나, 신고로 숨겨졌거나, 처음부터 없던 주소예요.</p>
      <div className="flex justify-center gap-2 pt-2">
        <Link href="/forest" className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-bold">🌲 숲 둘러보기</Link>
        <Link href="/" className="rounded-2xl bg-bamboo px-4 py-3 text-sm font-bold text-white">✍️ 화풀이 하기</Link>
      </div>
    </div>
  )
}
