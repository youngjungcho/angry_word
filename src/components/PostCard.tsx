'use client'
import Link from 'next/link'
import { useState } from 'react'
import { targetMeta, type ReactionType } from '@/lib/domain'
import type { Post } from '@/lib/repo/types'
import { ReactionButtons } from './ReactionButtons'

export function PostCard({ post, mine, link = true }: { post: Post; mine?: ReactionType[]; link?: boolean }) {
  const meta = targetMeta(post.targetType)
  const [reported, setReported] = useState(false)

  async function report() {
    if (!confirm('이 글을 신고할까요? 실명 노출이나 불쾌한 내용이면 신고해 주세요.')) return
    await fetch(`/api/posts/${post.id}/report`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ reason: 'user_report' }),
    }).catch(() => {})
    setReported(true)
  }

  const body = (
    <>
      <p className="whitespace-pre-wrap leading-relaxed">{post.maskedContent}</p>
      <div className="mt-3 rounded-2xl bg-bamboo-soft px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
        <span className="mr-1">{meta.emoji}</span>
        <b>{post.targetLabel || meta.label}:</b> {post.maskedAiResponse}
      </div>
    </>
  )

  return (
    <article className="rounded-3xl border border-line bg-surface p-4">
      <div className="mb-2 flex items-center justify-between text-xs text-muted">
        <span>{meta.emoji} 대상: {post.targetLabel || meta.label}</span>
        <button type="button" onClick={report} disabled={reported} className="px-1" aria-label="신고">
          {reported ? '신고됨' : '⋯ 신고'}
        </button>
      </div>
      {link ? <Link href={`/forest/${post.id}`} className="block">{body}</Link> : body}
      <div className="mt-3">
        <ReactionButtons postId={post.id} same={post.same} cider={post.cider} mine={mine} />
      </div>
    </article>
  )
}
