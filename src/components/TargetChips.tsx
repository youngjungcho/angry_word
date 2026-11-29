'use client'
import { TARGETS, type TargetType } from '@/lib/domain'

export function TargetChips({ value, onChange }: { value: TargetType | null; onChange: (t: TargetType) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="대상">
      {TARGETS.map((t) => (
        <button
          key={t.type}
          type="button"
          aria-pressed={value === t.type}
          onClick={() => onChange(t.type)}
          className={`rounded-full border px-3 py-2 text-sm transition active:scale-95 ${
            value === t.type ? 'border-bamboo bg-bamboo text-white' : 'border-line bg-surface'
          }`}
        >
          {t.emoji} {t.label}
        </button>
      ))}
    </div>
  )
}
