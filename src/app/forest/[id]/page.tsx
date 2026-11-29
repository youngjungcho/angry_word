import { connection } from 'next/server'
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { deviceKey } from '@/lib/actor'
import { getRepo } from '@/lib/repo'
import { currentDeviceId } from '@/lib/server-actor'
import { PostCard } from '@/components/PostCard'
import { ShareButton } from '@/components/ShareButton'

export async function generateMetadata({ params }: PageProps<'/forest/[id]'>): Promise<Metadata> {
  const { id } = await params
  const post = await getRepo().getPost(id)
  if (!post) return { title: '사라진 글' }
  const title = post.maskedContent.length > 30 ? `${post.maskedContent.slice(0, 30)}…` : post.maskedContent
  return { title, description: post.maskedAiResponse.slice(0, 80) }
}

async function Detail({ params }: { params: PageProps<'/forest/[id]'>['params'] }) {
  await connection()
  const { id } = await params
  const repo = getRepo()
  const [post, deviceId] = await Promise.all([repo.getPost(id), currentDeviceId()])
  if (!post) notFound()
  const mine = deviceId ? (await repo.getActiveReactions([id], deviceKey(deviceId)))[id] : []
  return (
    <div className="space-y-4">
      <PostCard post={post} mine={mine} link={false} />
      <ShareButton text={`${post.maskedContent}\n→ ${post.maskedAiResponse}`} />
      <Link href="/" className="block w-full rounded-2xl bg-bamboo py-4 text-center font-display text-xl text-white">
        🌲 나도 외치러 가기
      </Link>
      <Link href="/forest" className="block text-center text-sm text-muted underline">숲 더 둘러보기</Link>
    </div>
  )
}

export default function PostPage(props: PageProps<'/forest/[id]'>) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">불러오는 중...</p>}>
      <Detail params={props.params} />
    </Suspense>
  )
}
