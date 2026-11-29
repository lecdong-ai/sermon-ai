'use client'

import { useEffect, useRef, useState, memo } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import {
  LogIn,
  User,
  LogOut,
  LayoutDashboard,
  Cross,
  Heart,
  ScrollText,
  Music2,
  GraduationCap,
  BookOpen,
  BrainCircuit,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  FileText,
  Sparkles,
} from 'lucide-react'
import { useAuth } from './AuthProvider'

interface NavItem {
  id: string
  label: string
  description: string
  href: string
  icon: typeof LayoutDashboard
  match: (pathname: string) => boolean
  badge?: string
}

export default memo(function Header() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname() || '/'
  const isDarkHeader = pathname === '/'

  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [supporter, setSupporter] = useState<{ active: boolean; until: string | null } | null>(null)
  const userMenuRef = useRef<HTMLDivElement | null>(null)

  const navItems: NavItem[] = [
    {
      id: 'sermon',
      label: '설교 연구',
      description: '설교 원고 분석 · 6종 자동 가공',
      href: user ? '/dashboard' : '/workspace',
      icon: FileText,
      match: (p) =>
        p.startsWith('/workspace') ||
        p.startsWith('/dashboard') ||
        p.startsWith('/advanced') ||
        p.startsWith('/sermon'),
    },
    {
      id: 'conti',
      label: '예배 콘티',
      description: '찬양 콘티 구성 · 악보 · PPT',
      href: '/conti',
      icon: Music2,
      match: (p) => p.startsWith('/conti'),
    },
    {
      id: 'school',
      label: '교회학교',
      description: '부서 공지문 · 행사 신청 관리',
      href: '/school',
      icon: GraduationCap,
      match: (p) => p.startsWith('/school'),
    },
    {
      id: 'qt',
      label: '매일 큐티',
      description: '세대별 묵상 · 나눔 아카이브',
      href: '/qt',
      icon: BookOpen,
      match: (p) => p.startsWith('/qt'),
    },
    {
      id: 'notion',
      label: '세컨드 브레인',
      description: '사역자 전용 노션 PARA 스튜디오',
      href: '/notion',
      icon: BrainCircuit,
      match: (p) => p.startsWith('/notion'),
    },
    {
      id: 'shop',
      label: '스토어',
      description: '묵상 다이어리 · 사역 템플릿',
      href: '/shop',
      icon: ShoppingBag,
      match: (p) => p.startsWith('/shop'),
    },
  ]

  useEffect(() => {
    if (!user) {
      setSupporter(null)
      return
    }
    let cancelled = false
    fetch('/api/usage')
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && !d.error) {
          setSupporter({ active: Boolean(d.supporter), until: d.supporter_until ?? null })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [user])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false)
    setMobileOpen(false)
  }, [pathname])

  // Escape & outside-click handling
  useEffect(() => {
    if (!menuOpen && !mobileOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setMobileOpen(false)
      }
    }
    const handleClickOutside = (e: MouseEvent) => {
      if (menuOpen && userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [menuOpen, mobileOpen])

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  const displayName =
    (user?.user_metadata?.name as string | undefined) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    '사역자'

  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'B'

  const handleSignOut = async () => {
    setMenuOpen(false)
    setMobileOpen(false)
    await signOut()
    router.push('/')
  }

  const headerSurface = isDarkHeader
    ? scrolled
      ? 'bg-[#0B1020]/95 backdrop-blur-xl border-b border-white/[0.10] text-[#F8F6F1] shadow-[0_8px_30px_-10px_rgba(0,0,0,0.45)]'
      : 'bg-[#0B1020]/80 backdrop-blur-md border-b border-white/[0.08] text-[#F8F6F1]'
    : scrolled
    ? 'bg-[#FAF8F4]/95 backdrop-blur-xl border-b border-[#E6E0D6] text-[#1A1D24] shadow-[0_6px_24px_-12px_rgba(26,29,36,0.12)]'
    : 'bg-[#FAF8F4]/90 backdrop-blur-md border-b border-[#E6E0D6]/90 text-[#1A1D24]'

  return (
    <>
      {/* 키보드 접근성 본문 바로가기 */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#0F1629] focus:text-[#F8F6F1] focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        본문으로 바로가기
      </a>

      <header className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-200 ${headerSurface}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* 브랜드 로고 */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2"
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 ${
                isDarkHeader
                  ? 'bg-[#F5B942]/15 border border-[#F5B942]/35 text-[#F5B942] group-hover:bg-[#F5B942]/25'
                  : 'bg-[#0F1629] text-[#F5B942] shadow-sm group-hover:bg-[#1B2541]'
              }`}
            >
              <Cross className="w-4 h-4" aria-hidden="true" />
            </div>
            <span
              className={`text-[17px] font-bold tracking-tight whitespace-nowrap ${
                isDarkHeader ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'
              }`}
            >
              Bunker 목양
            </span>
          </Link>

          {/* 데스크톱 핵심 서비스 네비게이션 (로그인/비로그인 모두 노출) */}
          <nav
            aria-label="주요 사역 서비스"
            className="hidden lg:flex items-center gap-1 flex-1 justify-center min-w-0"
          >
            {navItems.map((item) => {
              const isActive = item.match(pathname)
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-3 py-2 rounded-xl text-[14px] whitespace-nowrap break-keep transition-all duration-150 ${
                    isActive
                      ? isDarkHeader
                        ? 'bg-white/[0.11] text-[#F8F6F1] font-semibold'
                        : 'bg-[#EFEAE1] text-[#1A1D24] font-semibold'
                      : isDarkHeader
                      ? 'text-[#C6CFDD] font-medium hover:text-[#F8F6F1] hover:bg-white/[0.06]'
                      : 'text-[#525866] font-medium hover:text-[#1A1D24] hover:bg-[#F3EFE8]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 bottom-0.5 w-4 h-[2px] rounded-full ${
                        isDarkHeader ? 'bg-[#F5B942]' : 'bg-[#D97706]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* 우측 유틸리티 + 계정 액션 + 모바일 토글 */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/support"
              aria-current={pathname.startsWith('/support') ? 'page' : undefined}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13.5px] font-medium whitespace-nowrap transition-colors ${
                pathname.startsWith('/support')
                  ? isDarkHeader
                    ? 'bg-[#F5B942]/15 text-[#F5B942] font-semibold'
                    : 'bg-amber-50 text-[#B45309] font-semibold'
                  : isDarkHeader
                  ? 'text-[#C6CFDD] hover:text-[#F8F6F1] hover:bg-white/[0.07]'
                  : 'text-[#525866] hover:text-[#1A1D24] hover:bg-[#F3EFE8]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>후원</span>
            </Link>

            {loading ? (
              <div
                className={`w-20 h-9 rounded-xl animate-pulse ${
                  isDarkHeader ? 'bg-white/10' : 'bg-[#E6E0D6]/80'
                }`}
                aria-hidden="true"
              />
            ) : user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label="내 계정 메뉴"
                  className={`inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 min-h-[40px] rounded-xl border transition-all duration-150 ${
                    isDarkHeader
                      ? 'bg-white/[0.06] border-white/[0.12] hover:bg-white/[0.11] text-[#F8F6F1]'
                      : 'bg-white border-[#E6E0D6] hover:bg-[#F3EFE8] text-[#1A1D24] shadow-[0_1px_2px_rgba(26,29,36,0.04)]'
                  }`}
                >
                  <span
                    className={`relative w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold shrink-0 ${
                      isDarkHeader
                        ? 'bg-[#F5B942] text-[#0B1020]'
                        : 'bg-[#0F1629] text-[#F8F6F1]'
                    }`}
                  >
                    {avatarInitial}
                    {supporter?.active && (
                      <span
                        className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#16A34A] ring-2 ring-white"
                        title="사역 동참자"
                      />
                    )}
                  </span>
                  <span className="hidden sm:inline text-[13.5px] font-semibold max-w-[104px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    aria-label="계정 메뉴"
                    className={`absolute right-0 top-full mt-2 w-64 rounded-2xl border backdrop-blur-xl py-2 z-[70] animate-scale-in ${
                      isDarkHeader
                        ? 'bg-[#0F1629]/[0.98] border-white/[0.12] text-[#F8F6F1] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65)]'
                        : 'bg-white border-[#E6E0D6] text-[#1A1D24] shadow-[0_24px_60px_-12px_rgba(26,29,36,0.16)]'
                    }`}
                  >
                    {/* 사용자 프로필 요약 */}
                    <div
                      className={`px-4 py-3 border-b mb-1.5 ${
                        isDarkHeader ? 'border-white/[0.08]' : 'border-[#E6E0D6]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[14px] font-bold truncate">{displayName}</p>
                        {supporter && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${
                              supporter.active
                                ? isDarkHeader
                                  ? 'bg-[#F5B942]/15 text-[#F5B942] border border-[#F5B942]/25'
                                  : 'bg-amber-50 text-[#B45309] border border-amber-200'
                                : isDarkHeader
                                ? 'bg-white/[0.07] text-slate-300'
                                : 'bg-[#F3EFE8] text-[#525866]'
                            }`}
                          >
                            {supporter.active ? (
                              <>
                                <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                                사역 동참자
                              </>
                            ) : (
                              '무료 회원'
                            )}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-[12px] truncate mt-0.5 ${
                          isDarkHeader ? 'text-slate-400' : 'text-[#525866]'
                        }`}
                      >
                        {user.email}
                      </p>
                    </div>

                    <div className="px-1.5 space-y-0.5">
                      <Link
                        href="/mypage"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                          isDarkHeader
                            ? 'text-slate-200 hover:text-white hover:bg-white/[0.07]'
                            : 'text-[#1A1D24] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <User
                          className={`w-4 h-4 ${isDarkHeader ? 'text-[#F5B942]' : 'text-[#525866]'}`}
                          aria-hidden="true"
                        />
                        마이페이지
                      </Link>
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                          isDarkHeader
                            ? 'text-slate-200 hover:text-white hover:bg-white/[0.07]'
                            : 'text-[#1A1D24] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <LayoutDashboard
                          className={`w-4 h-4 ${isDarkHeader ? 'text-indigo-300' : 'text-[#3B5BDB]'}`}
                          aria-hidden="true"
                        />
                        설교 대시보드
                      </Link>
                      <Link
                        href="/advanced/bible"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                          isDarkHeader
                            ? 'text-slate-200 hover:text-white hover:bg-white/[0.07]'
                            : 'text-[#1A1D24] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <ScrollText
                          className={`w-4 h-4 ${isDarkHeader ? 'text-amber-300' : 'text-[#D97706]'}`}
                          aria-hidden="true"
                        />
                        말씀 연구실
                      </Link>
                      <Link
                        href="/support"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                          isDarkHeader
                            ? 'text-slate-200 hover:text-white hover:bg-white/[0.07]'
                            : 'text-[#1A1D24] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${isDarkHeader ? 'text-rose-300' : 'text-rose-600'}`}
                          aria-hidden="true"
                        />
                        후원 안내
                      </Link>
                    </div>

                    <div
                      className={`mt-1.5 pt-1.5 px-1.5 border-t ${
                        isDarkHeader ? 'border-white/[0.08]' : 'border-[#E6E0D6]'
                      }`}
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition-colors ${
                          isDarkHeader
                            ? 'text-rose-300 hover:text-rose-200 hover:bg-rose-500/10'
                            : 'text-rose-600 hover:text-rose-700 hover:bg-rose-50'
                        }`}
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
                href="/login"
                className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-[13.5px] font-bold whitespace-nowrap transition-all duration-150 ${
                  isDarkHeader
                    ? 'bg-[#F5B942] hover:bg-[#F7C55F] text-[#0B1020] shadow-sm'
                    : 'bg-[#0F1629] hover:bg-[#1B2541] text-[#F8F6F1] shadow-sm'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>로그인</span>
              </Link>
            )}

            {/* 모바일 메뉴 버튼 (44x44px 접근성 터치 타겟) */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? '메뉴 닫기' : '전체 메뉴 열기'}
              className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors ${
                isDarkHeader
                  ? 'border-white/[0.12] bg-white/[0.05] text-[#F8F6F1] hover:bg-white/[0.11]'
                  : 'border-[#E6E0D6] bg-white text-[#1A1D24] hover:bg-[#F3EFE8]'
              }`}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 모바일 슬라이드-다운 내비게이션 드로어 */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-[55]">
          {/* 배경 스크림 */}
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          {/* 드로어 패널 */}
          <nav
            id="mobile-nav-drawer"
            aria-label="모바일 사역 메뉴"
            className={`relative max-h-[calc(100dvh-4rem)] overflow-y-auto border-b shadow-2xl animate-slide-down ${
              isDarkHeader
                ? 'bg-[#0F1629] border-white/[0.10] text-[#F8F6F1]'
                : 'bg-[#FAF8F4] border-[#E6E0D6] text-[#1A1D24]'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-5">
              {/* 핵심 사역 서비스 */}
              <div>
                <p
                  className={`px-2 mb-2 text-[11.5px] font-semibold tracking-wider uppercase ${
                    isDarkHeader ? 'text-slate-400' : 'text-[#525866]'
                  }`}
                >
                  사역 도구
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = item.match(pathname)
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center gap-3 px-3.5 py-3 min-h-[52px] rounded-xl border transition-all break-keep ${
                          isActive
                            ? isDarkHeader
                              ? 'bg-white/[0.10] border-[#F5B942]/40 text-[#F8F6F1]'
                              : 'bg-white border-[#D97706]/40 text-[#1A1D24] shadow-xs'
                            : isDarkHeader
                            ? 'bg-white/[0.03] border-white/[0.06] text-[#F8F6F1] hover:bg-white/[0.07]'
                            : 'bg-white/80 border-[#E6E0D6]/80 text-[#1A1D24] hover:bg-white'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isActive
                              ? isDarkHeader
                                ? 'bg-[#F5B942]/20 text-[#F5B942]'
                                : 'bg-amber-50 text-[#D97706]'
                              : isDarkHeader
                              ? 'bg-white/[0.06] text-slate-300'
                              : 'bg-[#F3EFE8] text-[#525866]'
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[14.5px] font-bold">{item.label}</span>
                            {isActive && (
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                                  isDarkHeader
                                    ? 'bg-[#F5B942]/20 text-[#F5B942]'
                                    : 'bg-amber-100 text-[#B45309]'
                                }`}
                              >
                                현재
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[12px] truncate ${
                              isDarkHeader ? 'text-slate-400' : 'text-[#525866]'
                            }`}
                          >
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    )
                  })}

                  {/* 말씀 연구실 바로가기 */}
                  <Link
                    href="/advanced/bible"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 min-h-[52px] rounded-xl border transition-all break-keep ${
                      isDarkHeader
                        ? 'bg-white/[0.03] border-white/[0.06] text-[#F8F6F1] hover:bg-white/[0.07]'
                        : 'bg-white/80 border-[#E6E0D6]/80 text-[#1A1D24] hover:bg-white'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isDarkHeader
                          ? 'bg-amber-500/15 text-[#F5B942]'
                          : 'bg-amber-50 text-[#D97706]'
                      }`}
                    >
                      <ScrollText className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[14.5px] font-bold block">말씀 연구실</span>
                      <p
                        className={`text-[12px] truncate ${
                          isDarkHeader ? 'text-slate-400' : 'text-[#525866]'
                        }`}
                      >
                        본문 주석 · 강해 시리즈 · 지식 그래프
                      </p>
                    </div>
                  </Link>
                </div>
              </div>

              {/* 계정 및 후원 영역 */}
              <div
                className={`pt-4 border-t space-y-2.5 ${
                  isDarkHeader ? 'border-white/[0.08]' : 'border-[#E6E0D6]'
                }`}
              >
                {user ? (
                  <>
                    <div
                      className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border ${
                        isDarkHeader
                          ? 'bg-white/[0.04] border-white/[0.08]'
                          : 'bg-white border-[#E6E0D6]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-bold truncate">{displayName}</p>
                        <p
                          className={`text-[12px] truncate ${
                            isDarkHeader ? 'text-slate-400' : 'text-[#525866]'
                          }`}
                        >
                          {user.email}
                        </p>
                      </div>
                      {supporter && (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                            supporter.active
                              ? isDarkHeader
                                ? 'bg-[#F5B942]/15 text-[#F5B942]'
                                : 'bg-amber-50 text-[#B45309]'
                              : isDarkHeader
                              ? 'bg-white/[0.07] text-slate-300'
                              : 'bg-[#F3EFE8] text-[#525866]'
                          }`}
                        >
                          {supporter.active ? '사역 동참자' : '무료 회원'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Link
                        href="/mypage"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl text-[13px] font-semibold border transition-colors ${
                          isDarkHeader
                            ? 'bg-white/[0.05] border-white/[0.08] text-[#F8F6F1] hover:bg-white/[0.10]'
                            : 'bg-white border-[#E6E0D6] text-[#1A1D24] hover:bg-[#F3EFE8]'
                        }`}
                      >
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                        마이페이지
                      </Link>
                      <Link
                        href="/support"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl text-[13px] font-semibold border transition-colors ${
                          isDarkHeader
                            ? 'bg-white/[0.05] border-white/[0.08] text-[#F8F6F1] hover:bg-white/[0.10]'
                            : 'bg-white border-[#E6E0D6] text-[#1A1D24] hover:bg-[#F3EFE8]'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                        후원
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className={`flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl text-[13px] font-semibold border transition-colors ${
                          isDarkHeader
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-300 hover:bg-rose-500/20'
                            : 'bg-rose-50 border-rose-200/80 text-rose-600 hover:bg-rose-100'
                        }`}
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        로그아웃
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl text-[14.5px] font-bold transition-colors ${
                        isDarkHeader
                          ? 'bg-[#F5B942] hover:bg-[#F7C55F] text-[#0B1020]'
                          : 'bg-[#0F1629] hover:bg-[#1B2541] text-[#F8F6F1]'
                      }`}
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      로그인 / 시작하기
                    </Link>
                    <Link
                      href="/support"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl text-[14px] font-semibold border transition-colors ${
                        isDarkHeader
                          ? 'bg-white/[0.05] border-white/[0.10] text-[#F8F6F1] hover:bg-white/[0.10]'
                          : 'bg-white border-[#E6E0D6] text-[#1A1D24] hover:bg-[#F3EFE8]'
                      }`}
                    >
                      <Heart className="w-4 h-4 text-rose-500" aria-hidden="true" />
                      비영리 사역 후원 안내
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  )
})
