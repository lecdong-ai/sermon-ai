'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Menu,
  X,
  GraduationCap,
  LogOut,
  User as UserIcon,
  LayoutDashboard,
  Music2,
  ScrollText,
  Heart,
  BookMarked,
  Home,
  ChevronDown,
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import MinistrySwitcher, { MINISTRY_TOOLS } from '@/components/dashboard/MinistrySwitcher'

const NAV_ITEMS = [
  { href: '/school', label: '홈', exact: true },
  { href: '/school/workspace', label: '워크스페이스' },
  { href: '/school/ppt-studio', label: 'PPT 스튜디오' },
  { href: '/school/notice-writer', label: '공지문 작성기' },
  { href: '/school/events/manage', label: '행사 관리' },
  { href: '/school/pricing', label: '스토어' },
]

export default function Header() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { isLoggedIn, user, logout } = useAuth()

  useEffect(() => {
    setMobileOpen(false)
    setDropdownOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!dropdownOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [dropdownOpen])

  const handleLogout = async () => {
    setDropdownOpen(false)
    setMobileOpen(false)
    await logout()
  }

  const isNavActive = (href: string, exact?: boolean) => {
    if (!pathname) return false
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const displayName = user?.user_metadata?.name || user?.email?.split('@')[0] || '사역자'

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E6E0D6] shadow-[0_1px_2px_rgba(26,29,36,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left: School Brand + Cross-service Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link href="/school" className="flex items-center gap-2.5 group shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B5BDB] to-[#2B46B8] flex items-center justify-center shadow-xs group-hover:shadow-sm transition-shadow">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block leading-tight">
                <span className="block text-[14px] font-bold text-[#1A1D24] tracking-tight">
                  교회학교
                </span>
                <span className="block text-[10.5px] font-medium text-[#525866]">
                  Bunker 목양
                </span>
              </div>
            </Link>

            <span className="hidden sm:block w-px h-5 bg-[#E6E0D6]" aria-hidden="true" />

            <MinistrySwitcher variant="light" currentService="school" compact />
          </div>

          {/* Center: Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="교회학교 메뉴">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href, item.exact)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 text-[13.5px] rounded-xl whitespace-nowrap break-keep transition-all duration-150 ${
                    active
                      ? 'bg-[#FAF8F4] text-[#1A1D24] font-semibold ring-1 ring-[#E6E0D6]'
                      : 'text-[#525866] font-medium hover:text-[#1A1D24] hover:bg-[#FAF8F4]/80'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#3B5BDB]" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Right: Desktop User / Auth + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-2">
              {isLoggedIn ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((v) => !v)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] border border-[#E6E0D6] text-[13px] font-semibold text-[#1A1D24] transition-colors"
                  >
                    <UserIcon className="w-4 h-4 text-[#3B5BDB]" />
                    <span className="max-w-[110px] truncate">{displayName}님</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#525866] transition-transform ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {dropdownOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-[#E6E0D6] py-2 z-50"
                    >
                      <div className="px-4 py-2.5 border-b border-[#E6E0D6] mb-1">
                        <p className="text-[11.5px] text-[#525866] font-medium">{displayName}님</p>
                        <p className="text-[12.5px] font-semibold text-[#1A1D24] truncate mt-0.5">
                          {user?.email}
                        </p>
                      </div>

                      <div className="px-1.5 space-y-0.5">
                        <Link
                          href="/dashboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A1D24] hover:bg-[#FAF8F4] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#3B5BDB]" />
                          설교 대시보드
                        </Link>
                        <Link
                          href="/advanced/bible"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A1D24] hover:bg-[#FAF8F4] transition-colors"
                        >
                          <ScrollText className="w-4 h-4 text-[#D97706]" />
                          말씀 연구실
                        </Link>
                        <Link
                          href="/conti"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A1D24] hover:bg-[#FAF8F4] transition-colors"
                        >
                          <Music2 className="w-4 h-4 text-[#3B5BDB]" />
                          예배 콘티
                        </Link>
                        <Link
                          href="/qt"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A1D24] hover:bg-[#FAF8F4] transition-colors"
                        >
                          <BookMarked className="w-4 h-4 text-emerald-600" />
                          매일 큐티
                        </Link>
                        <Link
                          href="/support"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A1D24] hover:bg-[#FAF8F4] transition-colors"
                        >
                          <Heart className="w-4 h-4 text-rose-500" />
                          후원 안내
                        </Link>
                      </div>

                      <div className="border-t border-[#E6E0D6] mt-1.5 pt-1.5 px-1.5 space-y-0.5">
                        <Link
                          href="/mypage"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A1D24] hover:bg-[#FAF8F4] transition-colors"
                        >
                          <UserIcon className="w-4 h-4 text-[#525866]" />
                          마이페이지
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[13px] font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          로그아웃
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login?redirect=/school"
                  className="inline-flex items-center h-9 px-4 rounded-xl bg-[#3B5BDB] hover:bg-[#324FC7] text-white text-[13px] font-semibold transition-colors shadow-xs"
                >
                  로그인
                </Link>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden w-11 h-11 rounded-xl flex items-center justify-center text-[#1A1D24] hover:bg-[#FAF8F4] border border-transparent hover:border-[#E6E0D6] transition-colors"
              aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-down Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E6E0D6] shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1" aria-label="모바일 교회학교 메뉴">
            <p className="px-3 pb-1 text-[11px] font-bold text-[#525866] uppercase tracking-wider">
              교회학교 메뉴
            </p>
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href, item.exact)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3.5 py-3 text-[15px] rounded-xl transition-colors break-keep ${
                    active
                      ? 'bg-[#FAF8F4] text-[#3B5BDB] font-bold ring-1 ring-[#E6E0D6]'
                      : 'text-[#1A1D24] font-medium hover:bg-[#FAF8F4]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}

            <hr className="my-3 border-[#E6E0D6]" />

            <div className="flex items-center justify-between px-3 pb-1.5">
              <p className="text-[11px] font-bold text-[#D97706] uppercase tracking-wider">
                Bunker 목양 다른 도구
              </p>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#525866] hover:text-[#1A1D24]"
              >
                <Home className="w-3.5 h-3.5" />
                홈으로
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MINISTRY_TOOLS.filter((t) => t.id !== 'school').map((tool) => {
                const Icon = tool.icon
                return (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] border border-[#E6E0D6] text-[13px] font-semibold text-[#1A1D24] transition-colors break-keep"
                  >
                    <Icon className="w-4 h-4 text-[#3B5BDB] shrink-0" />
                    <span className="truncate">{tool.shortLabel}</span>
                  </Link>
                )
              })}
            </div>

            <hr className="my-3 border-[#E6E0D6]" />

            {isLoggedIn ? (
              <div className="space-y-1">
                <Link
                  href="/mypage"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3.5 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6]"
                >
                  <div className="min-w-0">
                    <span className="block text-[14px] font-bold text-[#1A1D24] truncate">
                      마이페이지 ({displayName}님)
                    </span>
                    <span className="block text-[12px] text-[#525866] truncate mt-0.5">
                      {user?.email}
                    </span>
                  </div>
                  <UserIcon className="w-4 h-4 text-[#525866] shrink-0" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3.5 py-3 text-[14px] font-semibold text-rose-600 rounded-xl hover:bg-rose-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  로그아웃
                </button>
              </div>
            ) : (
              <Link
                href="/login?redirect=/school"
                onClick={() => setMobileOpen(false)}
                className="w-full py-3 rounded-xl bg-[#3B5BDB] hover:bg-[#324FC7] text-white text-center text-[15px] font-semibold transition-colors"
              >
                로그인하고 시작하기
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
