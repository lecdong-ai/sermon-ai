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
    <header className="sticky top-0 z-40 h-14 bg-[#090D18]/90 backdrop-blur-xl border-b border-white/[0.08] shrink-0">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand + Bunker Ministry Switcher */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Link href="/conti" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-xl bg-[#F5B942] group-hover:bg-[#F7C65E] flex items-center justify-center shadow-[0_2px_12px_rgba(245,185,66,0.28)] transition-colors">
              <Music2 className="w-4 h-4 text-[#0B1020]" strokeWidth={2.25} />
            </div>
            <div className="hidden sm:flex items-baseline gap-1.5">
              <span className="text-[14.5px] font-bold text-[#F8F6F1] tracking-tight group-hover:text-[#F5B942] transition-colors break-keep">
                예배 콘티
              </span>
              <span className="hidden lg:inline text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6C768D]">
                Studio
              </span>
            </div>
          </Link>

          <span className="hidden sm:block w-px h-5 bg-white/[0.1]" aria-hidden="true" />

          <MinistrySwitcher variant="dark" currentService="conti" compact />
        </div>

        {/* Center: Desktop Conti Sub-navigation */}
        <nav
          className="hidden md:flex items-center gap-0.5 p-1 rounded-xl bg-[#101626] border border-white/[0.08]"
          aria-label="예배 콘티 메뉴"
        >
          {CONTI_NAV.map((item) => {
            const Icon = item.icon
            const active = isNavActive(item.href, item.exact)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] whitespace-nowrap break-keep transition-all duration-150 ${
                  active
                    ? 'bg-[#18223A] text-[#F8F6F1] font-semibold shadow-sm ring-1 ring-white/[0.08]'
                    : 'text-[#A3ADC2] font-medium hover:text-[#F8F6F1] hover:bg-white/[0.04]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#F5B942]' : 'text-[#6C768D]'}`} />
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
            className="md:hidden w-11 h-11 rounded-xl flex items-center justify-center text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-white/[0.06] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#101626] border-b border-white/[0.08] shadow-2xl max-h-[calc(100vh-3.5rem)] overflow-y-auto">
          <nav className="px-4 py-4 space-y-1" aria-label="모바일 콘티 메뉴">
            <p className="px-3 pb-1.5 text-[11px] font-bold text-[#6C768D] uppercase tracking-wider">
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
                  className={`flex items-center gap-3 px-3.5 min-h-[44px] py-2.5 rounded-xl text-[14.5px] transition-colors break-keep ${
                    active
                      ? 'bg-[#18223A] text-[#F8F6F1] font-semibold ring-1 ring-white/[0.08]'
                      : 'text-[#A3ADC2] font-medium hover:bg-white/[0.05] hover:text-[#F8F6F1]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#F5B942]' : 'text-[#6C768D]'}`} />
                  <span>{item.label}</span>
                </Link>
              )
            })}

            <div className="pt-3.5 mt-3.5 border-t border-white/[0.08]">
              <div className="flex items-center justify-between px-3 pb-2">
                <p className="text-[11px] font-bold text-[#F5B942] uppercase tracking-wider">
                  Bunker 목양 다른 도구
                </p>
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2 rounded-lg text-[12px] font-semibold text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-white/[0.05]"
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
                      className="flex items-center gap-2 px-3 min-h-[44px] py-2.5 rounded-xl bg-[#131B2E] hover:bg-[#18223A] border border-white/[0.08] text-[13px] font-medium text-[#F8F6F1] transition-colors break-keep"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#F5B942] shrink-0" />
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
