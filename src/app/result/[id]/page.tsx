import { connection } from 'next/server'
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getRepo } from '@/lib/repo'
import { currentDeviceId } from '@/lib/server-actor'
import { ReactionView } from '@/components/ReactionView'
import { ResultActions } from '@/components/ResultActions'

export const metadata: Metadata = { title: '내 화풀이 결과', robots: { index: false } }

async function Result({ params, searchParams }: PageProps<'/result/[id]'>) {
  await connection()
  const [{ id }, sp, deviceId] = await Promise.all([params, searchParams, currentDeviceId()])
  const rant = await getRepo().getRant(id)
  if (!rant || !deviceId || rant.deviceId !== deviceId) notFound()
  return (
    <div className="space-y-5">
      <ReactionView targetType={rant.targetType} targetLabel={rant.targetLabel} content={rant.content} reaction={rant.aiResponse} />
      <ResultActions
        rantId={rant.isPublic ? null : rant.id}
        safety={rant.safety}
        shareText={`나: ${rant.content}\n${rant.targetLabel || '그 사람'}: ${rant.aiResponse}`}
        autoPublish={sp.publish === '1' && !rant.isPublic}
        publishedId={rant.isPublic ? rant.id : null}
      />
    </div>
  )
}

export default function Page(props: PageProps<'/result/[id]'>) {
  return (
    <Suspense fallback={<p className="text-muted">불러오는 중...</p>}>
      <Result {...props} />
    </Suspense>
  )
}
