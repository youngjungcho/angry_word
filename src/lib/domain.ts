export type TargetType = 'boss' | 'peer' | 'junior' | 'client' | 'company' | 'custom'
export type ReactionStyle = 'kneel' | 'sincere' | 'sob' | 'cider' | 'random'
export type ConcreteStyle = Exclude<ReactionStyle, 'random'>
export type SafetyLabel = 'ok' | 'private_only' | 'crisis'
export type ReactionType = 'same' | 'cider'

export const TARGETS: { type: TargetType; emoji: string; label: string }[] = [
  { type: 'boss', emoji: '💼', label: '상사' },
  { type: 'peer', emoji: '👥', label: '동료' },
  { type: 'junior', emoji: '🧑‍💼', label: '후배' },
  { type: 'client', emoji: '🤝', label: '거래처·고객' },
  { type: 'company', emoji: '🏢', label: '회사 그 자체' },
  { type: 'custom', emoji: '✏️', label: '직접 입력' },
]

export const STYLES: { style: ReactionStyle; emoji: string; label: string; desc: string }[] = [
  { style: 'kneel', emoji: '🙇', label: '비굴하게', desc: '무릎 꿇고 싹싹 빌어요' },
  { style: 'sincere', emoji: '🙏', label: '진지하게', desc: '진심으로 사과해요' },
  { style: 'sob', emoji: '😂', label: '유머러스하게', desc: '웃기게 반성해요' },
  { style: 'cider', emoji: '🎬', label: '사이다 엔딩', desc: '통쾌하게 망신당해요' },
  { style: 'random', emoji: '🎲', label: '랜덤', desc: '뭐가 나올지 몰라요' },
]

export const LIMITS = {
  /** 하루 무료 횟수 제한 사용 여부. 지금은 무제한 무료로 운영 (true로 바꾸면 아래 횟수 제한이 다시 켜짐) */
  quotaEnabled: false,
  contentMax: 500,
  labelMax: 20,
  freePerDayDevice: 3,
  freePerDayIp: 20,
  reportHideThreshold: 3,
} as const

const CONCRETE: ConcreteStyle[] = ['kneel', 'sincere', 'sob', 'cider']

export function resolveStyle(s: ReactionStyle, rand: () => number = Math.random): ConcreteStyle {
  if (s !== 'random') return s
  return CONCRETE[Math.min(CONCRETE.length - 1, Math.floor(rand() * CONCRETE.length))]
}

export function targetMeta(t: TargetType) {
  return TARGETS.find((x) => x.type === t) ?? TARGETS[5]
}

export function isTargetType(v: unknown): v is TargetType {
  return TARGETS.some((t) => t.type === v)
}
export function isReactionStyle(v: unknown): v is ReactionStyle {
  return STYLES.some((s) => s.style === v)
}
