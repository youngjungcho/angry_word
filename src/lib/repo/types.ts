import type { ConcreteStyle, ReactionType, SafetyLabel, TargetType } from '@/lib/domain'

export interface Rant {
  id: string
  deviceId: string
  targetType: TargetType
  targetLabel: string | null
  content: string
  style: ConcreteStyle
  aiResponse: string
  safety: SafetyLabel
  isPublic: boolean
  hidden: boolean
  maskedContent: string | null
  maskedAiResponse: string | null
  maskedLabel: string | null
  same: number
  cider: number
  createdAt: string
  publishedAt: string | null
}

export type NewRant = Pick<
  Rant,
  'id' | 'deviceId' | 'targetType' | 'targetLabel' | 'content' | 'style' | 'aiResponse' | 'safety'
>

/** 숲에 공개되는 필드만 담는다. 원문·기기 ID는 절대 포함하지 않는다. */
export interface Post {
  id: string
  targetType: TargetType
  targetLabel: string | null
  style: ConcreteStyle
  maskedContent: string
  maskedAiResponse: string
  same: number
  cider: number
  publishedAt: string
}

export interface ListQuery {
  sort: 'hot' | 'new'
  target?: TargetType
  cursor?: string
  limit: number
}

export interface Repo {
  insertRant(r: NewRant, now?: Date): Promise<Rant>
  getRant(id: string): Promise<Rant | null>
  getPost(id: string): Promise<Post | null>
  /** 게시 미리보기로 만든 마스킹본을 저장(아직 비공개) */
  saveMasked(id: string, masked: { content: string; aiResponse: string; label: string | null }): Promise<void>
  publishRant(id: string, masked: { content: string; aiResponse: string; label: string | null }, now?: Date): Promise<void>
  deleteRant(id: string, deviceId: string): Promise<boolean>
  listRantsByDevice(deviceId: string): Promise<Rant[]>
  listPosts(q: ListQuery): Promise<{ items: Post[]; nextCursor?: string }>
  weeklyTop(now: Date, n: number): Promise<Post[]>
  toggleReaction(postId: string, actorKey: string, type: ReactionType): Promise<{ same: number; cider: number; active: boolean }>
  getActiveReactions(postIds: string[], actorKey: string): Promise<Record<string, ReactionType[]>>
  addReport(postId: string, actorKey: string, reason: string): Promise<{ hidden: boolean }>
  getUsage(actorKey: string, date: string): Promise<number>
  /** 원자적으로 1 증가시키고 증가 후 값을 돌려준다 */
  incUsage(actorKey: string, date: string): Promise<number>
  decUsage(actorKey: string, date: string): Promise<void>
  logEvent(name: string, actorKey: string): Promise<void>
}

export function toPost(r: Rant): Post {
  return {
    id: r.id,
    targetType: r.targetType,
    targetLabel: r.maskedLabel,
    style: r.style,
    maskedContent: r.maskedContent ?? '',
    maskedAiResponse: r.maskedAiResponse ?? '',
    same: r.same,
    cider: r.cider,
    publishedAt: r.publishedAt ?? r.createdAt,
  }
}
