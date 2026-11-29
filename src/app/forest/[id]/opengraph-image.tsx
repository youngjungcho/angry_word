import { ImageResponse } from 'next/og'
import { getRepo } from '@/lib/repo'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = '앵그리워드 숲의 외침'

// Jua 폰트에 ○ 글리프가 없어 O로 바꿔 그린다
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s).replaceAll('○', 'O')

/** 이미지에 들어갈 글자만 담은 한글 폰트 서브셋을 Google Fonts에서 받는다. 실패하면 기본 폰트. */
async function loadFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Jua&text=${encodeURIComponent(text)}`)
    ).text()
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    return url ? await (await fetch(url)).arrayBuffer() : null
  } catch {
    return null
  }
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = await getRepo().getPost(id)
  const rant = clip(post?.maskedContent ?? '직장인 대나무숲', 70)
  const reply = clip(post?.maskedAiResponse ?? '못 한 말, 여기 외치면 대신 빌어드려요', 90)
  const brand = '🌲 앵그리워드 — 직장인 대나무숲'
  const font = await loadFont(rant + reply + brand)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#e3f3df', padding: 64, fontFamily: 'Jua' }}>
        <div style={{ display: 'flex', alignSelf: 'flex-end', maxWidth: '85%', background: '#ff5a36', color: 'white', fontSize: 44, padding: '24px 32px', borderRadius: 32 }}>
          {rant}
        </div>
        <div style={{ display: 'flex', maxWidth: '90%', background: 'white', color: '#1d2a1f', fontSize: 38, padding: '24px 32px', borderRadius: 32 }}>
          {reply}
        </div>
        <div style={{ display: 'flex', color: '#2a6e37', fontSize: 34 }}>{brand}</div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: 'Jua', data: font, style: 'normal', weight: 400 }] : undefined },
  )
}
