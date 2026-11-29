'use client'
import { STYLES, type ReactionStyle } from '@/lib/domain'

export function StyleChips({ value, onChange }: { value: ReactionStyle; onChange: (s: ReactionStyle) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="반응 스타일">
      {STYLES.map((s) => (
        <button
          key={s.style}
          type="button"
          aria-pressed={value === s.style}
          onClick={() => onChange(s.style)}
          className={`rounded-2xl border p-3 text-left transition active:scale-95 ${s.style === 'random' ? 'col-span-2' : ''} ${
            value === s.style ? 'border-bamboo bg-bamboo-soft' : 'border-line bg-surface'
          }`}
        >
          <div className="font-bold">{s.emoji} {s.label}</div>
          <div className="text-xs text-muted">{s.desc}</div>
        </button>
      ))}
    </div>
  )
}
