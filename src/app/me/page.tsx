import { Suspense } from 'react'
import { connection } from 'next/server'
import type { Metadata } from 'next'
import { getRepo } from '@/lib/repo'
import { currentDeviceId } from '@/lib/server-actor'
import { MyRants, type MyRant } from '@/components/MyRants'

export const metadata: Metadata = { title: '내 기록', robots: { index: false } }

async function Mine() {
  await connection()
  const deviceId = await currentDeviceId()
  const rants = deviceId ? await getRepo().listRantsByDevice(deviceId) : []
  const initial: MyRant[] = rants.map((r) => ({
    id: r.id, targetType: r.targetType, targetLabel: r.targetLabel, content: r.content,
    aiResponse: r.aiResponse, isPublic: r.isPublic, hidden: r.hidden, createdAt: r.createdAt,
  }))
  return <MyRants initial={initial} />
}

export default function MePage() {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="font-display text-3xl text-bamboo-deep">🙋 내 기록</h1>
        <p className="text-xs text-muted">로그인 없이 이 기기에만 저장돼요. 브라우저 쿠키를 지우면 기록을 찾을 수 없어요.</p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted">불러오는 중...</p>}>
        <Mine />
      </Suspense>
    </div>
  )
}
