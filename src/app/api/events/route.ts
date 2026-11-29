import { deviceKey, getActor } from '@/lib/actor'
import { getRepo } from '@/lib/repo'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const name = body?.name
  if (typeof name !== 'string' || !/^[a-z_]{1,30}(:[a-z_]{1,30})?$/.test(name)) {
    return Response.json({ error: 'bad event' }, { status: 400 })
  }
  await getRepo().logEvent(name, deviceKey(getActor(req).deviceId))
  return Response.json({ ok: true })
}
