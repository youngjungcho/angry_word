import type { Metadata, Viewport } from 'next'
import { Jua } from 'next/font/google'
import { TabBar } from '@/components/TabBar'
import './globals.css'

const jua = Jua({ weight: '400', subsets: ['latin'], variable: '--font-jua', preload: false })

export const metadata: Metadata = {
  title: { default: '앵그리워드 — 직장인 대나무숲', template: '%s | 앵그리워드' },
  description: '상사한테 못 한 말, 여기 외치면 AI가 대신 빌어드려요. 직장인 익명 대나무숲.',
  applicationName: '앵그리워드',
}

export const viewport: Viewport = {
  themeColor: '#3f9b4f',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko" className={`${jua.variable} h-full antialiased`}>
      <body className="min-h-full">
        <main className="mx-auto min-h-screen max-w-[480px] px-4 pb-28 pt-4">{children}</main>
        <TabBar />
      </body>
    </html>
  )
}
