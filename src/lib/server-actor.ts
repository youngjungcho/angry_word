import { cookies } from 'next/headers'
import { DEVICE_COOKIE } from './actor'

/** 서버 컴포넌트에서 현재 기기 ID (없으면 null) */
export async function currentDeviceId(): Promise<string | null> {
  const c = await cookies()
  return c.get(DEVICE_COOKIE)?.value ?? null
}
