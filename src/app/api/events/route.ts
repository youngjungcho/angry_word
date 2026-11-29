import { deviceKey, getActor } from '@/lib/actor'
import { isAllowedEvent } from '@/lib/events'
import { getRepo } from '@/lib/repo'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const actor = getActor(req)
  if (!isAllowedEvent(body?.name) || actor.isNew) return Response.json({ error: 'bad event' }, { status: 400 })
  await getRepo().logEvent(body.name, deviceKey(actor.deviceId))
  return Response.json({ ok: true })
}
