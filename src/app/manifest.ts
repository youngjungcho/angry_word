import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '앵그리워드 — 직장인 대나무숲',
    short_name: '앵그리워드',
    description: '못 한 말, 숲에 외치면 AI가 대신 빌어드려요.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f9f1',
    theme_color: '#3f9b4f',
    lang: 'ko',
    icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
  }
}
