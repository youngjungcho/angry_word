import { targetMeta, type TargetType } from '@/lib/domain'

export function ReactionView({
  targetType, targetLabel, content, reaction, streaming = false,
}: { targetType: TargetType; targetLabel?: string | null; content: string; reaction: string; streaming?: boolean }) {
  const meta = targetMeta(targetType)
  const who = targetLabel || meta.label
  return (
    <div className="space-y-3">
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-angry px-4 py-3 text-white whitespace-pre-wrap">
        {content}
      </div>
      <div className="flex gap-2">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-bamboo-soft text-lg">{meta.emoji}</div>
        <div>
          <div className="mb-1 text-xs text-muted">{who}</div>
          <div className="rounded-2xl rounded-tl-sm border border-line bg-surface px-4 py-3 whitespace-pre-wrap leading-relaxed">
            {reaction}
            {streaming && <span className="ml-0.5 inline-block animate-pulse">▍</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
