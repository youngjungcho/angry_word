'use client'
import { useRef, useState } from 'react'
import { LIMITS, type ReactionStyle, type SafetyLabel, type TargetType } from '@/lib/domain'
import { TargetChips } from './TargetChips'
import { StyleChips } from './StyleChips'
import { ReactionView } from './ReactionView'
import { CrisisNotice } from './CrisisNotice'
import { LockedSpecials } from './LockedSpecials'
import { ResultActions } from './ResultActions'
import { AdSlot } from './AdSlot'

type Phase = 'edit' | 'streaming' | 'done' | 'crisis'

export function RantForm() {
  const [target, setTarget] = useState<TargetType | null>(null)
  const [label, setLabel] = useState('')
  const [content, setContent] = useState('')
  const [style, setStyle] = useState<ReactionStyle>('random')
  const [phase, setPhase] = useState<Phase>('edit')
  const [reaction, setReaction] = useState('')
  const [rantId, setRantId] = useState<string | null>(null)
  const [safety, setSafety] = useState<SafetyLabel>('ok')
  const [remaining, setRemaining] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isFallback, setIsFallback] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)

  const canSubmit = target !== null && content.trim().length > 0 && phase !== 'streaming'

  async function submit() {
    if (!target) return
    setError(null)
    setReaction('')
    setRantId(null)
    setPhase('streaming')
    try {
      const res = await fetch('/api/rant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ targetType: target, targetLabel: label || undefined, content, style }),
      })
      const type = res.headers.get('content-type') ?? ''
      if (!res.ok || type.includes('application/json')) {
        const data = await res.json().catch(() => ({}))
        if (data.crisis) {
          setPhase('crisis')
          return
        }
        if (res.status === 429) setRemaining(0)
        setError(data.error ?? 'AI가 잠시 도망갔어요. 다시 시도해 주세요')
        setPhase('edit')
        return
      }
      setRantId(res.headers.get('x-rant-id'))
      setIsFallback(res.headers.get('x-fallback') === '1')
      setSafety((res.headers.get('x-safety') as SafetyLabel) ?? 'ok')
      const rem = res.headers.get('x-remaining')
      if (rem !== null) setRemaining(Number(rem))
      requestAnimationFrame(() => resultRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }))
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let text = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        text += decoder.decode(value, { stream: true })
        setReaction(text)
      }
      setPhase('done')
    } catch {
      setError('AI가 잠시 도망갔어요. 다시 시도해 주세요')
      setPhase('edit')
    }
  }

  if (phase === 'crisis') return <CrisisNotice onBack={() => setPhase('edit')} />

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="font-bold">누구한테 할 말 있어요?</h2>
        <TargetChips value={target} onChange={setTarget} />
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={LIMITS.labelMax}
          placeholder="호칭 (선택) 예: 김부장, 옆자리 빌런"
          className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm"
        />
      </section>

      <section className="space-y-2">
        <h2 className="font-bold">하고 싶은 말</h2>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={LIMITS.contentMax}
          rows={5}
          placeholder="참지 말고 다 적으세요. 여긴 숲이에요 🌲"
          className="w-full resize-none rounded-2xl border border-line bg-surface p-3 leading-relaxed"
        />
        <div className="text-right text-xs text-muted">{content.length}/{LIMITS.contentMax}</div>
      </section>

      <section className="space-y-2">
        <h2 className="font-bold">어떤 말투로 받아칠까요?</h2>
        <StyleChips value={style} onChange={setStyle} />
      </section>

      <LockedSpecials />

      {error && (
        <p role="alert" className="rounded-xl bg-angry-soft px-3 py-2 text-sm text-angry">
          {error}
          {remaining === 0 && ' · 내일 다시 와요 🌙'}
        </p>
      )}

      <button
        type="button"
        disabled={!canSubmit}
        onClick={submit}
        className="w-full rounded-2xl bg-bamboo py-4 font-display text-xl text-white shadow-sm transition active:scale-[0.98] disabled:opacity-40"
      >
        {phase === 'streaming' ? '🌲 숲이 듣는 중...' : '🌲 숲에 외치기'}
      </button>
      {remaining !== null && <p className="text-center text-xs text-muted">오늘 남은 무료 {remaining}회</p>}

      {(phase === 'streaming' || phase === 'done') && target && (
        <div ref={resultRef} className="space-y-4 scroll-mt-4">
          <ReactionView
            targetType={target}
            targetLabel={label}
            content={content}
            reaction={reaction || '...'}
            streaming={phase === 'streaming'}
          />
          {phase === 'done' && isFallback && (
            <p className="text-center text-xs text-muted">🤖 지금은 AI가 잠깐 쉬는 중이라 미리 준비한 기본 답변을 보여 드렸어요</p>
          )}
          {phase === 'done' && (
            <ResultActions
              rantId={rantId}
              safety={safety}
              shareText={`나: ${content}\n${label || '그 사람'}: ${reaction}`}
              onRetry={remaining === 0 ? undefined : submit}
            />
          )}
          {phase === 'done' && <AdSlot slot="result" />}
        </div>
      )}
    </div>
  )
}
