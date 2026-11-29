'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'

const TABS = [
  { href: '/forest', emoji: '🌲', label: '숲' },
  { href: '/', emoji: '✍️', label: '화풀이' },
  { href: '/me', emoji: '🙋', label: '내 기록' },
]

export function TabBar() {
  return (
    <Suspense fallback={<Tabs path={null} />}>
      <ActiveTabs />
    </Suspense>
  )
}

function ActiveTabs() {
  return <Tabs path={usePathname()} />
}

function Tabs({ path }: { path: string | null }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-[480px]">
        {TABS.map((t) => {
          const active = path !== null && (t.href === '/' ? path === '/' : path.startsWith(t.href))
          return (
            <li key={t.href} className="flex-1">
              <Link
                href={t.href}
                className={`flex flex-col items-center py-2 text-xs ${active ? 'text-bamboo-deep font-bold' : 'text-muted'}`}
              >
                <span className="text-xl leading-6">{t.emoji}</span>
                {t.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
