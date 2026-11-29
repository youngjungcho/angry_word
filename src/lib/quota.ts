import { LIMITS } from '@/lib/domain'
import { deviceKey, ipKey } from '@/lib/actor'
import type { Repo } from '@/lib/repo/types'

type QuotaActor = { deviceId: string; ipHash: string }

/** 서울 기준 날짜 YYYY-MM-DD */
export function seoulDate(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

export async function checkQuota(repo: Repo, actor: QuotaActor, now: Date = new Date()) {
  const date = seoulDate(now)
  const [d, ip] = await Promise.all([
    repo.getUsage(deviceKey(actor.deviceId), date),
    repo.getUsage(ipKey(actor.ipHash), date),
  ])
  const remaining = Math.max(0, Math.min(LIMITS.freePerDayDevice - d, LIMITS.freePerDayIp - ip))
  return { allowed: remaining > 0, remaining }
}

/**
 * 무료 횟수를 원자적으로 선점한다. 한도를 넘으면 즉시 되돌리고 allowed=false.
 * 성공했지만 나중에 AI 실패 등으로 쓰지 못하면 releaseQuota로 반납한다.
 */
export async function reserveQuota(repo: Repo, actor: QuotaActor, now: Date = new Date()) {
  const date = seoulDate(now)
  const [d, ip] = await Promise.all([
    repo.incUsage(deviceKey(actor.deviceId), date),
    repo.incUsage(ipKey(actor.ipHash), date),
  ])
  if (d > LIMITS.freePerDayDevice || ip > LIMITS.freePerDayIp) {
    await releaseQuota(repo, actor, now)
    return { allowed: false, remaining: 0 }
  }
  return { allowed: true, remaining: Math.min(LIMITS.freePerDayDevice - d, LIMITS.freePerDayIp - ip) }
}

export async function releaseQuota(repo: Repo, actor: QuotaActor, now: Date = new Date()) {
  const date = seoulDate(now)
  await Promise.all([repo.decUsage(deviceKey(actor.deviceId), date), repo.decUsage(ipKey(actor.ipHash), date)])
}

export async function consumeQuota(repo: Repo, actor: QuotaActor, now: Date = new Date()) {
  const date = seoulDate(now)
  await Promise.all([repo.incUsage(deviceKey(actor.deviceId), date), repo.incUsage(ipKey(actor.ipHash), date)])
}
