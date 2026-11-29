import { connection } from 'next/server'
import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { TARGETS, isTargetType } from '@/lib/domain'
import { deviceKey } from '@/lib/actor'
import { getRepo } from '@/lib/repo'
import { currentDeviceId } from '@/lib/server-actor'
import { ForestFeed } from '@/components/ForestFeed'
import { PostCard } from '@/components/PostCard'

export const metadata: Metadata = {
  title: '숲 — 직장인들의 외침',
  description: '오늘도 참은 직장인들의 화풀이와 사이다 반응 모음',
}

async function Feed({ searchParams }: { searchParams: PageProps<'/forest'>['searchParams'] }) {
  await connection()
  const sp = await searchParams
  const sort = sp.sort === 'new' ? 'new' : 'hot'
  const target = isTargetType(sp.target) ? sp.target : undefined
  const repo = getRepo()
  const [page, top, deviceId] = await Promise.all([
    repo.listPosts({ sort, target, limit: 20 }),
    sort === 'hot' && !target ? repo.weeklyTop(new Date(), 5) : Promise.resolve([]),
    currentDeviceId(),
  ])
  const ids = [...page.items, ...top].map((p) => p.id)
  const mine = deviceId ? await repo.getActiveReactions(ids, deviceKey(deviceId)) : {}
  const query = new URLSearchParams({ sort, ...(target ? { target } : {}) }).toString()
  const href = (o: Record<string, string | undefined>) => {
    const q = new URLSearchParams()
    const s = o.sort ?? sort
    const t = 'target' in o ? o.target : target
    if (s === 'new') q.set('sort', 'new')
    if (t) q.set('target', t)
    const str = q.toString()
    return str ? `/forest?${str}` : '/forest'
  }
  const tab = (on: boolean) => `flex-1 rounded-xl py-2 text-center text-sm ${on ? 'bg-surface font-bold shadow-sm' : 'text-muted'}`
  const chip = (on: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-xs ${on ? 'border-bamboo bg-bamboo text-white' : 'border-line bg-surface'}`

  return (
    <div className="space-y-4">
      <div className="flex rounded-2xl bg-line/60 p-1">
        <Link href={href({ sort: 'hot' })} className={tab(sort === 'hot')}>🔥 공감순</Link>
        <Link href={href({ sort: 'new' })} className={tab(sort === 'new')}>🆕 최신순</Link>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
        <Link href={href({ target: undefined })} className={chip(!target)}>전체</Link>
        {TARGETS.filter((t) => t.type !== 'custom').map((t) => (
          <Link key={t.type} href={href({ target: t.type })} className={chip(target === t.type)}>
            {t.emoji} {t.label}
          </Link>
        ))}
      </div>
      {top.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-display text-lg text-bamboo-deep">🏆 이번 주 사이다</h2>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
            {top.map((p) => (
              <div key={p.id} className="w-[85%] shrink-0 snap-start">
                <PostCard post={p} mine={mine[p.id]} />
              </div>
            ))}
          </div>
        </section>
      )}
      <ForestFeed key={query} initial={page.items} initialCursor={page.nextCursor} initialMine={mine} query={query} />
    </div>
  )
}

export default function ForestPage(props: PageProps<'/forest'>) {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="font-display text-3xl text-bamboo-deep">🌲 숲</h1>
        <p className="text-sm text-muted">오늘도 참은 직장인들의 외침</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted">숲을 둘러보는 중...</p>}>
        <Feed searchParams={props.searchParams} />
      </Suspense>
    </div>
  )
}
