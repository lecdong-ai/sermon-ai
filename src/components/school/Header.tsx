'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Menu,
  X,
  LogOut,
  User as UserIcon,
  LayoutDashboard,
  Music2,
  ScrollText,
  Heart,
  BookMarked,
  Home,
  ChevronDown,
  ArrowUpRight,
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
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { isLoggedIn, user, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setDropdownOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!dropdownOpen && !mobileOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [dropdownOpen, mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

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

  const displayName =
    (user?.user_metadata?.name as string | undefined) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    '사역자'

  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'B'

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#161614] focus:text-white focus:text-sm focus:font-medium focus:shadow-sm"
      >
        본문으로 바로가기
      </a>

      <header
        className={`fixed top-0 left-0 right-0 z-[60] bg-white/95 backdrop-blur-sm border-b border-[#E6E2D9] text-[#161614] transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_1px_12px_rgba(22,22,20,0.05)]' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Left: Serif Wordmark + Service Switcher */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/school"
              className="shrink-0 py-1 rounded-sm focus-visible:outline-none"
            >
              <span className="font-editorial text-[19px] font-semibold tracking-[-0.02em] text-[#161614] whitespace-nowrap">
                Bunker 교회학교
              </span>
            </Link>

            <span className="hidden sm:block w-px h-4 bg-[#E6E2D9]" aria-hidden="true" />

            <MinistrySwitcher variant="light" currentService="school" compact />
          </div>

          {/* Center: Text-only Underlined Nav Links */}
          <nav
            className="hidden lg:flex items-center justify-center gap-6 flex-1 min-w-0"
            aria-label="교회학교 메뉴"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.href, item.exact)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1.5 text-[14px] whitespace-nowrap break-keep border-b-[1.5px] transition-colors duration-150 ${
                    active
                      ? 'border-[#161614] text-[#161614] font-medium'
                      : 'border-transparent text-[#57534E] font-normal hover:text-[#161614]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Right: Desktop User / Auth + Mobile Menu Button */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden lg:flex items-center gap-3">
              {isLoggedIn ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((v) => !v)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    aria-label="내 계정 메뉴"
                    className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 min-h-[40px] rounded-md border border-[#E6E2D9] bg-white hover:bg-[#FAF9F6] text-[#161614] transition-colors"
                  >
                    <span className="w-6 h-6 rounded-sm bg-[#161614] text-[#FAF9F6] flex items-center justify-center text-[11px] font-semibold shrink-0">
                      {avatarInitial}
                    </span>
                    <span className="text-[13.5px] font-medium max-w-[104px] truncate">
                      {displayName}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#57534E] transition-transform duration-150 ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {dropdownOpen && (
                    <div
                      role="menu"
                      aria-label="계정 메뉴"
                      className="absolute right-0 top-full mt-2 w-64 rounded-md border border-[#E6E2D9] bg-white text-[#161614] shadow-[0_12px_32px_rgba(22,22,20,0.08)] py-2 z-[70]"
                    >
                      <div className="px-4 py-3 border-b border-[#E6E2D9] mb-1">
                        <p className="text-[14px] font-semibold truncate">{displayName}</p>
                        <p className="text-[12px] text-[#8C877E] truncate mt-0.5">
                          {user?.email}
                        </p>
                      </div>

                      <div className="px-1.5 space-y-0.5">
                        <Link
                          href="/mypage"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                        >
                          <UserIcon className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                          마이페이지
                        </Link>
                        <Link
                          href="/dashboard"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                          설교 대시보드
                        </Link>
                        <Link
                          href="/advanced/bible"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                        >
                          <ScrollText className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                          말씀 연구실
                        </Link>
                        <Link
                          href="/conti"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                        >
                          <Music2 className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                          예배 콘티
                        </Link>
                        <Link
                          href="/qt"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                        >
                          <BookMarked className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                          매일 큐티
                        </Link>
                        <Link
                          href="/support"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                        >
                          <Heart className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                          후원 안내
                        </Link>
                      </div>

                      <div className="border-t border-[#E6E2D9] mt-1.5 pt-1.5 px-1.5">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-[13.5px] font-medium text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                        >
                          <LogOut className="w-4 h-4" aria-hidden="true" />
                          로그아웃
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login?redirect=/school"
                  className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium whitespace-nowrap transition-colors"
                >
                  로그인
                </Link>
              )}
            </div>

            {/* Mobile Menu Button (44x44px) */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E6E2D9] bg-white text-[#161614] hover:bg-[#FAF9F6] transition-colors"
              aria-label={mobileOpen ? '메뉴 닫기' : '전체 메뉴 열기'}
              aria-expanded={mobileOpen}
              aria-controls="school-mobile-drawer"
            >
              {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Editorial Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-[72px] z-[55]">
          <div
            className="absolute inset-0 bg-[#161614]/30 animate-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          <nav
            id="school-mobile-drawer"
            aria-label="모바일 교회학교 메뉴"
            className="relative max-h-[calc(100dvh-4.5rem)] overflow-y-auto bg-white border-b border-[#E6E2D9] text-[#161614] shadow-lg"
          >
            <div className="max-w-7xl mx-auto px-5 py-5 space-y-5">
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
                  CHURCH SCHOOL DIRECTORY
                </p>
                <div className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                  {NAV_ITEMS.map((item) => {
                    const active = isNavActive(item.href, item.exact)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className="flex items-center justify-between gap-4 py-3.5 min-h-[48px] break-keep hover:bg-[#FAF9F6] px-1 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`text-[15px] ${active ? 'font-semibold text-[#161614]' : 'font-medium text-[#161614]'}`}>
                            {item.label}
                          </span>
                          {active && (
                            <span className="text-[11px] font-medium text-[#2F483B]">
                              · 현재 위치
                            </span>
                          )}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#8C877E] shrink-0" aria-hidden="true" />
                      </Link>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
                    BUNKER 목양 다른 도구
                  </p>
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1 min-h-[36px] text-[12.5px] font-medium text-[#57534E] hover:text-[#161614]"
                  >
                    <Home className="w-3.5 h-3.5" aria-hidden="true" />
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
                        className="flex items-center gap-2.5 px-3 min-h-[44px] rounded-md bg-[#FAF9F6] hover:bg-[#F4F1EA] border border-[#E6E2D9] text-[13px] font-medium text-[#161614] transition-colors break-keep"
                      >
                        <Icon className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />
                        <span className="truncate">{tool.shortLabel}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>

              <div>
                {isLoggedIn ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold truncate text-[#161614]">{displayName}</p>
                        <p className="text-[12px] text-[#57534E] truncate">{user?.email}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Link
                        href="/mypage"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-center min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-white text-[13px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                      >
                        마이페이지
                      </Link>
                      <Link
                        href="/support"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-center min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-white text-[13px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                      >
                        후원
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center justify-center min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-white text-[13px] font-medium text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                      >
                        로그아웃
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/login?redirect=/school"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center min-h-[48px] w-full px-4 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                  >
                    로그인 / 시작하기
                  </Link>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
