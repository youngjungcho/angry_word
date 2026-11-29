import { LIMITS, type ReactionType } from '@/lib/domain'
import { toPost, type ListQuery, type Post, type Rant, type Repo } from './types'

const WEEK = 7 * 24 * 3600 * 1000

export function createMemoryRepo(): Repo {
  const rants = new Map<string, Rant>()
  const reactions = new Set<string>() // `${postId}|${actor}|${type}`
  const reports = new Map<string, Set<string>>()
  const usage = new Map<string, number>()
  const events: { name: string; actorKey: string; at: string }[] = []

  const visible = (r: Rant) => r.isPublic && !r.hidden
  const score = (p: Post) => p.same + p.cider
  const sortPosts = (list: Post[], sort: ListQuery['sort']) =>
    list.sort((a, b) =>
      sort === 'hot' && score(b) !== score(a) ? score(b) - score(a) : b.publishedAt.localeCompare(a.publishedAt),
    )

  return {
    async insertRant(r, now = new Date()) {
      const row: Rant = {
        ...r, isPublic: false, hidden: false, maskedContent: null, maskedAiResponse: null, maskedLabel: null,
        same: 0, cider: 0, createdAt: now.toISOString(), publishedAt: null,
      }
      rants.set(r.id, row)
      return { ...row }
    },
    async getRant(id) {
      const r = rants.get(id)
      return r ? { ...r } : null
    },
    async getPost(id) {
      const r = rants.get(id)
      return r && visible(r) ? toPost(r) : null
    },
    async saveMasked(id, m) {
      const r = rants.get(id)
      if (r) Object.assign(r, { maskedContent: m.content, maskedAiResponse: m.aiResponse, maskedLabel: m.label })
    },
    async publishRant(id, m, now = new Date()) {
      const r = rants.get(id)
      if (!r) return
      Object.assign(r, {
        isPublic: true, maskedContent: m.content, maskedAiResponse: m.aiResponse, maskedLabel: m.label,
        publishedAt: now.toISOString(),
      })
    },
    async deleteRant(id, deviceId) {
      const r = rants.get(id)
      if (!r || r.deviceId !== deviceId) return false
      rants.delete(id)
      return true
    },
    async listRantsByDevice(deviceId) {
      return [...rants.values()].filter((r) => r.deviceId === deviceId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((r) => ({ ...r }))
    },
    async listPosts(q) {
      const all = sortPosts(
        [...rants.values()].filter((r) => visible(r) && (!q.target || r.targetType === q.target)).map(toPost),
        q.sort,
      )
      const offset = q.cursor ? Math.max(0, parseInt(q.cursor, 10) || 0) : 0
      const items = all.slice(offset, offset + q.limit)
      const next = offset + q.limit
      return { items, nextCursor: next < all.length ? String(next) : undefined }
    },
    async weeklyTop(now, n) {
      const since = now.getTime() - WEEK
      return sortPosts(
        [...rants.values()].filter((r) => visible(r) && Date.parse(r.publishedAt!) >= since).map(toPost),
        'hot',
      ).slice(0, n)
    },
    async toggleReaction(postId, actorKey, type) {
      const r = rants.get(postId)
      if (!r) return { same: 0, cider: 0, active: false }
      const key = `${postId}|${actorKey}|${type}`
      const active = !reactions.has(key)
      if (active) reactions.add(key)
      else reactions.delete(key)
      r[type] += active ? 1 : -1
      return { same: r.same, cider: r.cider, active }
    },
    async getActiveReactions(postIds, actorKey) {
      const out: Record<string, ReactionType[]> = {}
      for (const id of postIds) {
        out[id] = (['same', 'cider'] as const).filter((t) => reactions.has(`${id}|${actorKey}|${t}`))
      }
      return out
    },
    async addReport(postId, actorKey) {
      const r = rants.get(postId)
      if (!r) return { hidden: false }
      const set = reports.get(postId) ?? new Set<string>()
      set.add(actorKey)
      reports.set(postId, set)
      if (set.size >= LIMITS.reportHideThreshold) r.hidden = true
      return { hidden: r.hidden }
    },
    async getUsage(actorKey, date) {
      return usage.get(`${actorKey}|${date}`) ?? 0
    },
    async incUsage(actorKey, date) {
      const k = `${actorKey}|${date}`
      const n = (usage.get(k) ?? 0) + 1
      usage.set(k, n)
      return n
    },
    async decUsage(actorKey, date) {
      const k = `${actorKey}|${date}`
      usage.set(k, Math.max(0, (usage.get(k) ?? 0) - 1))
    },
    async logEvent(name, actorKey) {
      events.push({ name, actorKey, at: new Date().toISOString() })
    },
  }
}
