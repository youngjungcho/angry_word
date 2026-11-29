import type { Metadata, Viewport } from 'next'
import { Jua } from 'next/font/google'
import Link from 'next/link'
import Script from 'next/script'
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
        <main className="mx-auto min-h-screen max-w-[480px] px-4 pb-28 pt-4">
          {children}
          <footer className="mt-12 space-y-2 border-t border-line pt-4 text-center text-[11px] text-muted">
            <p>이 숲의 반응은 모두 AI가 지어낸 유머예요. 실제 인물·회사와 무관합니다.</p>
            <p className="space-x-3">
              <Link href="/terms" className="underline">이용약관</Link>
              <Link href="/privacy" className="underline">개인정보처리방침</Link>
            </p>
          </footer>
        </main>
        <TabBar />
        {process.env.NEXT_PUBLIC_ADSENSE_CLIENT && (
          <Script
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT}`}
          />
        )}
      </body>
    </html>
  )
}
