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
    <header className="sticky top-0 z-40 h-14 bg-[#0F1629]/95 backdrop-blur-md border-b border-white/10 shrink-0">
      <div className="h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand + Bunker Ministry Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link href="/conti" className="flex items-center gap-2 group shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F5B942] to-[#D97706] flex items-center justify-center shadow-sm">
              <Music2 className="w-4 h-4 text-[#0B1020]" />
            </div>
            <span className="text-[14.5px] font-bold text-[#F8F6F1] tracking-tight hidden sm:inline group-hover:text-[#F5B942] transition-colors">
              예배 콘티
            </span>
          </Link>

          <span className="hidden sm:block w-px h-5 bg-white/10" aria-hidden="true" />

          <MinistrySwitcher variant="dark" currentService="conti" compact />
        </div>

        {/* Center: Desktop Conti Sub-navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="예배 콘티 메뉴">
          {CONTI_NAV.map((item) => {
            const Icon = item.icon
            const active = isNavActive(item.href, item.exact)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] whitespace-nowrap break-keep transition-all duration-150 ${
                  active
                    ? 'bg-[#151D33] text-[#F8F6F1] font-semibold ring-1 ring-white/10'
                    : 'text-slate-300/80 font-medium hover:text-[#F8F6F1] hover:bg-white/[0.05]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#F5B942]' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Right: User menu + Mobile drawer trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <ContiUserMenu />

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? '메뉴 닫기' : '콘티 메뉴 열기'}
            aria-expanded={mobileOpen}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-300 hover:text-[#F8F6F1] hover:bg-white/[0.06] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0F1629] border-b border-white/10 shadow-2xl max-h-[calc(100vh-3.5rem)] overflow-y-auto">
          <nav className="px-4 py-4 space-y-1" aria-label="모바일 콘티 메뉴">
            <p className="px-3 pb-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              예배 콘티
            </p>
            {CONTI_NAV.map((item) => {
              const Icon = item.icon
              const active = isNavActive(item.href, item.exact)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-[14.5px] transition-colors break-keep ${
                    active
                      ? 'bg-[#151D33] text-[#F8F6F1] font-semibold ring-1 ring-white/10'
                      : 'text-slate-300 font-medium hover:bg-white/[0.05] hover:text-[#F8F6F1]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#F5B942]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </Link>
              )
            })}

            <div className="pt-3 mt-3 border-t border-white/10">
              <div className="flex items-center justify-between px-3 pb-2">
                <p className="text-[11px] font-bold text-[#F5B942] uppercase tracking-wider">
                  Bunker 목양 다른 도구
                </p>
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-300 hover:text-[#F8F6F1]"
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
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[13px] font-medium text-slate-200 transition-colors break-keep"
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
