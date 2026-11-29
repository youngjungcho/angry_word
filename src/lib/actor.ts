import { createHash, randomUUID } from 'node:crypto'

export const DEVICE_COOKIE = 'aw_did'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export interface Actor {
  deviceId: string
  ipHash: string
  isNew: boolean
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return undefined
}

export function hashIp(ip: string): string {
  return createHash('sha256').update(`${process.env.IP_HASH_SALT || process.env.SUPABASE_JWT_SECRET || 'dev-salt'}:${ip}`).digest('hex').slice(0, 32)
}

export function getActor(req: Request): Actor {
  const raw = readCookie(req.headers.get('cookie'), DEVICE_COOKIE)
  const valid = raw && UUID.test(raw) ? raw : undefined
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
  return { deviceId: valid ?? randomUUID(), ipHash: hashIp(ip), isNew: !valid }
}

export function actorCookie(deviceId: string): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${DEVICE_COOKIE}=${deviceId}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure}`
}

export const deviceKey = (deviceId: string) => `d:${deviceId}`
export const ipKey = (ipHash: string) => `ip:${ipHash}`
