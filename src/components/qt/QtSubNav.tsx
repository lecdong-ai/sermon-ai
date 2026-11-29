'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

const QT_SUB_NAV = [
  {
    id: 'qt-list',
    label: '전체 큐티',
    href: '/qt',
    match: (p: string) =>
      p === '/qt' ||
      (p.startsWith('/qt/') &&
        !p.startsWith('/qt/published') &&
        !p.startsWith('/qt/about') &&
        !p.startsWith('/qt/templates') &&
        !p.startsWith('/qt/shop') &&
        !p.startsWith('/qt/admin')),
  },
  {
    id: 'qt-published',
    label: '발행 큐티',
    href: '/qt/published',
    match: (p: string) => p.startsWith('/qt/published'),
  },
  {
    id: 'qt-about',
    label: '소개',
    href: '/qt/about',
    match: (p: string) => p.startsWith('/qt/about'),
  },
  {
    id: 'qt-templates',
    label: '노션 템플릿',
    href: '/qt/templates',
    match: (p: string) => p.startsWith('/qt/templates'),
  },
  {
    id: 'qt-shop',
    label: '스토어',
    href: '/qt/shop',
    match: (p: string) => p.startsWith('/qt/shop'),
  },
] as const

export function QtSubNav() {
  const pathname = usePathname() || '/qt'

  return (
    <div className="bg-white border-b border-[#E6E2D9] print:hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-6">
          {/* Left: Return to Bunker 목양 home + QT Archive wordmark */}
          <div className="flex items-center gap-2.5 text-[13.5px] min-w-0 pt-1 sm:pt-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 min-h-[44px] pr-2 text-[#57534E] hover:text-[#161614] font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Bunker 목양 홈</span>
            </Link>
            <span className="text-[#E6E2D9] select-none" aria-hidden="true">
              /
            </span>
            <Link
              href="/qt"
              className="inline-flex items-center min-h-[44px] px-1 font-editorial font-semibold text-[15px] text-[#161614] hover:text-[#2F483B] transition-colors whitespace-nowrap truncate"
            >
              큐티 아카이브
            </Link>
          </div>

          {/* Right: Underlined editorial text tabs */}
          <nav
            aria-label="큐티 아카이브 섹션 메뉴"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto scrollbar-hide -mx-1 px-1 sm:mx-0 sm:px-0"
          >
            {QT_SUB_NAV.map((item) => {
              const isActive = item.match(pathname)
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center min-h-[44px] py-2 text-[13.5px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#161614] text-[#161614] font-semibold'
                      : 'border-transparent text-[#57534E] hover:text-[#161614]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </div>
  )
}
