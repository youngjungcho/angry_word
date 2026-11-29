import { NextResponse, type NextRequest } from 'next/server'

const DEVICE_COOKIE = 'aw_did'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** 페이지 첫 방문 시 익명 기기 쿠키를 발급한다. 공감·신고는 이 쿠키가 있어야 동작한다. */
export function proxy(req: NextRequest) {
  const current = req.cookies.get(DEVICE_COOKIE)?.value
  if (current && UUID.test(current)) return NextResponse.next()
  const id = crypto.randomUUID()
  // 이번 요청의 서버 컴포넌트도 같은 ID를 보도록 요청 쿠키에도 넣는다
  req.cookies.set(DEVICE_COOKIE, id)
  const res = NextResponse.next({ request: { headers: req.headers } })
  res.cookies.set(DEVICE_COOKIE, id, {
    path: '/',
    maxAge: 31536000,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  return res
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:png|jpg|svg|ico)$).*)'],
}
