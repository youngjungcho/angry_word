import { Suspense } from 'react'
import Link from 'next/link'
import { connection } from 'next/server'
import { RantForm } from '@/components/RantForm'
import { PostCard } from '@/components/PostCard'
import { getRepo } from '@/lib/repo'

async function PopularPreview() {
  await connection()
  const { items } = await getRepo().listPosts({ sort: 'hot', limit: 3 })
  if (!items.length) return null
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-xl text-bamboo-deep">🔥 지금 숲에서 핫한 외침</h2>
        <Link href="/forest" className="text-xs text-muted underline">더 보기</Link>
      </div>
      {items.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </section>
  )
}

export default function Home() {
  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <header className="space-y-1 pt-2">
          <h1 className="font-display text-3xl text-bamboo-deep">🌲 앵그리워드</h1>
          <p className="text-sm text-muted">
            상사한테 못 한 말, 여기 외치면 <b className="text-foreground">그 사람이 대신 싹싹 빌어요.</b>
          </p>
        </header>
        <RantForm />
      </div>
      <Suspense fallback={null}>
        <PopularPreview />
      </Suspense>
    </div>
  )
}
