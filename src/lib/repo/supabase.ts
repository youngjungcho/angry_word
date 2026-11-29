import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { ReactionType } from '@/lib/domain'
import { toPost, type Post, type Rant, type Repo } from './types'

const PUBLIC_COLS =
  'id,target_type,masked_label,style,masked_content,masked_ai_response,same_count,cider_count,published_at,created_at,is_public,hidden'
type Row = Record<string, unknown>

function fromRow(r: Row): Rant {
  return {
    id: r.id as string,
    deviceId: (r.device_id as string) ?? '',
    targetType: r.target_type as Rant['targetType'],
    targetLabel: (r.target_label as string | null) ?? null,
    content: (r.content as string) ?? '',
    style: r.style as Rant['style'],
    aiResponse: (r.ai_response as string) ?? '',
    safety: (r.safety as Rant['safety']) ?? 'ok',
    isPublic: Boolean(r.is_public),
    hidden: Boolean(r.hidden),
    maskedContent: (r.masked_content as string | null) ?? null,
    maskedAiResponse: (r.masked_ai_response as string | null) ?? null,
    maskedLabel: (r.masked_label as string | null) ?? null,
    same: Number(r.same_count ?? 0),
    cider: Number(r.cider_count ?? 0),
    createdAt: r.created_at as string,
    publishedAt: (r.published_at as string | null) ?? null,
  }
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`supabase: ${res.error.message}`)
  return res.data
}

export function createSupabaseRepo(url: string, serviceKey: string): Repo {
  const db: SupabaseClient = createClient(url, serviceKey, { auth: { persistSession: false } })
  const publicPosts = () => db.from('rants').select(PUBLIC_COLS).eq('is_public', true).eq('hidden', false)

  return {
    async insertRant(r, now = new Date()) {
      const row = check(
        await db.from('rants').insert({
          id: r.id, device_id: r.deviceId, target_type: r.targetType, target_label: r.targetLabel,
          content: r.content, style: r.style, ai_response: r.aiResponse, safety: r.safety,
          created_at: now.toISOString(),
        }).select('*').single(),
      )
      return fromRow(row as Row)
    },
    async getRant(id) {
      const row = check(await db.from('rants').select('*').eq('id', id).maybeSingle())
      return row ? fromRow(row as Row) : null
    },
    async getPost(id) {
      const row = check(await publicPosts().eq('id', id).maybeSingle())
      return row ? toPost(fromRow(row as Row)) : null
    },
    async saveMasked(id, m) {
      check(await db.from('rants').update({
        masked_content: m.content, masked_ai_response: m.aiResponse, masked_label: m.label,
      }).eq('id', id).eq('is_public', false))
    },
    async publishRant(id, m, now = new Date()) {
      check(await db.from('rants').update({
        is_public: true, masked_content: m.content, masked_ai_response: m.aiResponse, masked_label: m.label,
        published_at: now.toISOString(),
      }).eq('id', id))
    },
    async deleteRant(id, deviceId) {
      const rows = check(await db.from('rants').delete().eq('id', id).eq('device_id', deviceId).select('id'))
      return (rows as Row[]).length > 0
    },
    async listRantsByDevice(deviceId) {
      const rows = check(await db.from('rants').select('*').eq('device_id', deviceId).order('created_at', { ascending: false }).limit(100))
      return (rows as Row[]).map(fromRow)
    },
    async listPosts(q) {
      const offset = q.cursor ? Math.max(0, parseInt(q.cursor, 10) || 0) : 0
      let query = publicPosts()
      if (q.target) query = query.eq('target_type', q.target)
      const ordered = q.sort === 'hot'
        ? query.order('score', { ascending: false }).order('published_at', { ascending: false })
        : query.order('published_at', { ascending: false })
      const rows = check(await ordered.range(offset, offset + q.limit))
      const items = (rows as Row[]).map((r) => toPost(fromRow(r)))
      return { items: items.slice(0, q.limit), nextCursor: items.length > q.limit ? String(offset + q.limit) : undefined }
    },
    async weeklyTop(now, n) {
      const since = new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString()
      const rows = check(await publicPosts().gte('published_at', since)
        .order('score', { ascending: false }).order('published_at', { ascending: false }).limit(n))
      return (rows as Row[]).map((r) => toPost(fromRow(r)))
    },
    async toggleReaction(postId, actorKey, type) {
      const rows = check(await db.rpc('toggle_reaction', { p_post: postId, p_actor: actorKey, p_type: type }))
      const r = (rows as Row[])[0]
      return r ? { same: Number(r.same), cider: Number(r.cider), active: Boolean(r.active) } : { same: 0, cider: 0, active: false }
    },
    async getActiveReactions(postIds, actorKey) {
      const out: Record<string, ReactionType[]> = Object.fromEntries(postIds.map((id) => [id, []]))
      if (!postIds.length) return out
      const rows = check(await db.from('reactions').select('post_id,type').eq('actor_key', actorKey).in('post_id', postIds))
      for (const r of rows as Row[]) out[r.post_id as string]?.push(r.type as ReactionType)
      return out
    },
    async addReport(postId, actorKey, reason) {
      const hidden = check(await db.rpc('add_report', { p_post: postId, p_actor: actorKey, p_reason: reason }))
      return { hidden: Boolean(hidden) }
    },
    async getUsage(actorKey, date) {
      const row = check(await db.from('usage_daily').select('count').eq('actor_key', actorKey).eq('date', date).maybeSingle())
      return Number((row as Row | null)?.count ?? 0)
    },
    async incUsage(actorKey, date) {
      return Number(check(await db.rpc('inc_usage', { p_key: actorKey, p_date: date })))
    },
    async decUsage(actorKey, date) {
      check(await db.rpc('dec_usage', { p_key: actorKey, p_date: date }))
    },
    async logEvent(name, actorKey) {
      check(await db.from('events').insert({ name, actor_key: actorKey }))
    },
  }
}

export type { Post }
