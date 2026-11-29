'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Music2, Calendar, Users, Music, Menu, X, Home } from 'lucide-react'
import ContiUserMenu from './ContiUserMenu'
import MinistrySwitcher, { MINISTRY_TOOLS } from '@/components/dashboard/MinistrySwitcher'

const CONTI_NAV = [
  { href: '/conti', label: '콘티 홈', icon: Music2, exact: true },
  { href: '/conti/calendar', label: '예배 캘린더', icon: Calendar },
  { href: '/conti/teams', label: '팀 관리', icon: Users },
  { href: '/conti/songs', label: '곡 라이브러리', icon: Music },
]

export default function ContiTopBar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const isNavActive = (href: string, exact?: boolean) => {
    if (!pathname) return false
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-40 h-14 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E6E2D9] shrink-0">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand + Bunker Ministry Switcher */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Link href="/conti" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#2F483B] group-hover:bg-[#23382D] flex items-center justify-center transition-colors">
              <Music2 className="w-4 h-4 text-white" strokeWidth={2.1} />
            </div>
            <div className="hidden sm:flex items-baseline gap-1.5">
              <span className="font-editorial text-[15px] font-semibold text-[#161614] tracking-tight group-hover:text-[#2F483B] transition-colors break-keep">
                예배 콘티
              </span>
              <span className="hidden lg:inline text-[10px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                Editorial
              </span>
            </div>
          </Link>

          <span className="hidden sm:block w-px h-5 bg-[#E6E2D9]" aria-hidden="true" />

          <MinistrySwitcher variant="light" currentService="conti" compact />
        </div>

        {/* Center: Desktop Conti Sub-navigation */}
        <nav
          className="hidden md:flex items-center gap-0.5 p-1 rounded-lg bg-[#F4F1EA] border border-[#E6E2D9]"
          aria-label="예배 콘티 메뉴"
        >
          {CONTI_NAV.map((item) => {
            const Icon = item.icon
            const active = isNavActive(item.href, item.exact)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] whitespace-nowrap break-keep transition-all duration-150 ${
                  active
                    ? 'bg-white text-[#161614] font-semibold shadow-xs border border-[#E6E2D9]'
                    : 'text-[#57534E] font-medium hover:text-[#161614] hover:bg-white/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#2F483B]' : 'text-[#8C877E]'}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Right: User menu + Mobile drawer trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ContiUserMenu />

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? '메뉴 닫기' : '콘티 메뉴 열기'}
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#E6E2D9] shadow-xl max-h-[calc(100vh-3.5rem)] overflow-y-auto">
          <nav className="px-4 py-4 space-y-1" aria-label="모바일 콘티 메뉴">
            <p className="px-3 pb-1.5 text-[11px] font-semibold text-[#8C877E] uppercase tracking-wider">
              예배 콘티 스튜디오
            </p>
            {CONTI_NAV.map((item) => {
              const Icon = item.icon
              const active = isNavActive(item.href, item.exact)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 min-h-[44px] py-2.5 rounded-lg text-sm transition-colors break-keep ${
                    active
                      ? 'bg-[#F4F1EA] text-[#161614] font-semibold border border-[#E6E2D9]'
                      : 'text-[#57534E] font-medium hover:bg-[#FAF9F6] hover:text-[#161614]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#2F483B]' : 'text-[#8C877E]'}`} />
                  <span>{item.label}</span>
                </Link>
              )
            })}

            <div className="pt-3.5 mt-3.5 border-t border-[#E6E2D9]">
              <div className="flex items-center justify-between px-3 pb-2">
                <p className="text-[11px] font-semibold text-[#2F483B] uppercase tracking-wider">
                  Bunker 목양 다른 도구
                </p>
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2 rounded-md text-xs font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA]"
                >
                  <Home className="w-3.5 h-3.5" />
                  홈으로
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {MINISTRY_TOOLS.filter((t) => t.id !== 'conti').map((tool) => {
                  const Icon = tool.icon
                  return (
                    <Link
                      key={tool.id}
                      href={tool.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 min-h-[44px] py-2.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F4F1EA] border border-[#E6E2D9] text-xs font-medium text-[#161614] transition-colors break-keep"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#2F483B] shrink-0" />
                      <span className="truncate">{tool.shortLabel}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
