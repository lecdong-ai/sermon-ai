'use client'

import { useEffect, useRef, useState, memo } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import {
  LogOut,
  LayoutDashboard,
  User,
  ScrollText,
  Heart,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react'
import { useAuth } from './AuthProvider'

interface NavItem {
  id: string
  label: string
  description: string
  href: string
  match: (pathname: string) => boolean
}

export default memo(function Header() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname() || '/'

  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [supporter, setSupporter] = useState<{ active: boolean; until: string | null } | null>(null)
  const userMenuRef = useRef<HTMLDivElement | null>(null)

  const navItems: NavItem[] = [
    {
      id: 'sermon',
      label: '설교 연구',
      description: '설교 원고 분석 · 5종 자동 가공',
      href: user ? '/dashboard' : '/workspace',
      match: (p) =>
        p.startsWith('/workspace') ||
        p.startsWith('/dashboard') ||
        p.startsWith('/advanced') ||
        p.startsWith('/sermon'),
    },
    {
      id: 'conti',
      label: '예배 콘티',
      description: '찬양 콘티 구성 · 악보 · 곡 관리',
      href: '/conti',
      match: (p) => p.startsWith('/conti'),
    },
    {
      id: 'school',
      label: '교회학교',
      description: '부서 공지문 · 행사 신청 관리',
      href: '/school',
      match: (p) => p.startsWith('/school'),
    },
    {
      id: 'qt',
      label: '매일 큐티',
      description: '세대별 묵상 · 나눔 아카이브',
      href: '/qt',
      match: (p) => p.startsWith('/qt'),
    },
    {
      id: 'notion',
      label: '세컨드 브레인',
      description: '사역자 전용 노션 PARA 스튜디오',
      href: '/notion',
      match: (p) => p.startsWith('/notion'),
    },
    {
      id: 'shop',
      label: '스토어',
      description: '묵상 다이어리 · 사역 템플릿',
      href: '/shop',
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
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setMobileOpen(false)
  }, [pathname])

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
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-6">
          {/* 순수 에디토리얼 세리프 워드마크 */}
          <Link
            href="/"
            className="shrink-0 py-1 rounded-sm focus-visible:outline-none"
          >
            <span className="font-editorial text-[19px] font-semibold tracking-[-0.02em] text-[#161614] whitespace-nowrap">
              Bunker 목양
            </span>
          </Link>

          {/* 데스크톱 텍스트 전용 내비게이션 */}
          <nav
            aria-label="주요 사역 서비스"
            className="hidden lg:flex items-center justify-center gap-7 flex-1 min-w-0"
          >
            {navItems.map((item) => {
              const isActive = item.match(pathname)
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-[14px] whitespace-nowrap break-keep border-b-[1.5px] transition-colors duration-150 ${
                    isActive
                      ? 'border-[#161614] text-[#161614] font-medium'
                      : 'border-transparent text-[#57534E] font-normal hover:text-[#161614]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* 우측 유틸리티 + 계정 액션 + 모바일 토글 */}
          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/support"
              aria-current={pathname.startsWith('/support') ? 'page' : undefined}
              className={`hidden sm:inline-flex items-center py-1.5 text-[14px] whitespace-nowrap border-b-[1.5px] transition-colors ${
                pathname.startsWith('/support')
                  ? 'border-[#161614] text-[#161614] font-medium'
                  : 'border-transparent text-[#57534E] hover:text-[#161614]'
              }`}
            >
              후원
            </Link>

            {loading ? (
              <div
                className="w-20 h-9 rounded-md animate-pulse bg-[#F4F1EA]"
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
                  className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 min-h-[40px] rounded-md border border-[#E6E2D9] bg-white hover:bg-[#FAF9F6] text-[#161614] transition-colors"
                >
                  <span className="relative w-6 h-6 rounded-sm bg-[#161614] text-[#FAF9F6] flex items-center justify-center text-[11px] font-semibold shrink-0">
                    {avatarInitial}
                    {supporter?.active && (
                      <span
                        className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#2F483B] ring-2 ring-white"
                        title="사역 동참자"
                      />
                    )}
                  </span>
                  <span className="hidden sm:inline text-[13.5px] font-medium max-w-[104px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#57534E] transition-transform duration-150 ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    aria-label="계정 메뉴"
                    className="absolute right-0 top-full mt-2 w-64 rounded-md border border-[#E6E2D9] bg-white text-[#161614] shadow-[0_12px_32px_rgba(22,22,20,0.08)] py-2 z-[70]"
                  >
                    <div className="px-4 py-3 border-b border-[#E6E2D9] mb-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[14px] font-semibold truncate">{displayName}</p>
                        {supporter && (
                          <span className="text-[11px] font-medium text-[#57534E] shrink-0">
                            {supporter.active ? '사역 동참자' : '무료 회원'}
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#8C877E] truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="px-1.5 space-y-0.5">
                      <Link
                        href="/mypage"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                      >
                        <User className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                        마이페이지
                      </Link>
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                        설교 대시보드
                      </Link>
                      <Link
                        href="/advanced/bible"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                      >
                        <ScrollText className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                        말씀 연구실
                      </Link>
                      <Link
                        href="/support"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[#161614] hover:bg-[#FAF9F6] transition-colors"
                      >
                        <Heart className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                        후원 안내
                      </Link>
                    </div>

                    <div className="mt-1.5 pt-1.5 px-1.5 border-t border-[#E6E2D9]">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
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
                href="/login"
                className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium whitespace-nowrap transition-colors"
              >
                로그인
              </Link>
            )}

            {/* 모바일 메뉴 버튼 (44x44px 접근성 터치 타겟) */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? '메뉴 닫기' : '전체 메뉴 열기'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E6E2D9] bg-white text-[#161614] hover:bg-[#FAF9F6] transition-colors"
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

      {/* 모바일 에디토리얼 내비게이션 드로어 */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-[72px] z-[55]">
          <div
            className="absolute inset-0 bg-[#161614]/30 animate-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          <nav
            id="mobile-nav-drawer"
            aria-label="모바일 사역 메뉴"
            className="relative max-h-[calc(100dvh-4.5rem)] overflow-y-auto bg-white border-b border-[#E6E2D9] text-[#161614] shadow-lg"
          >
            <div className="max-w-7xl mx-auto px-5 py-5 space-y-5">
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
                  MINISTRY DIRECTORY
                </p>
                <div className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                  {navItems.map((item) => {
                    const isActive = item.match(pathname)
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className="flex items-center justify-between gap-4 py-3.5 min-h-[52px] break-keep hover:bg-[#FAF9F6] px-1 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[15px] ${
                                isActive ? 'font-semibold text-[#161614]' : 'font-medium text-[#161614]'
                              }`}
                            >
                              {item.label}
                            </span>
                            {isActive && (
                              <span className="text-[11px] font-medium text-[#2F483B]">
                                · 현재 위치
                              </span>
                            )}
                          </div>
                          <p className="text-[12.5px] text-[#57534E] truncate mt-0.5">
                            {item.description}
                          </p>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#8C877E] shrink-0" aria-hidden="true" />
                      </Link>
                    )
                  })}

                  <Link
                    href="/advanced/bible"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between gap-4 py-3.5 min-h-[52px] break-keep hover:bg-[#FAF9F6] px-1 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="text-[15px] font-medium text-[#161614] block">말씀 연구실</span>
                      <p className="text-[12.5px] text-[#57534E] truncate mt-0.5">
                        본문 주석 · 강해 시리즈 · 지식 그래프
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#8C877E] shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div>
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold truncate text-[#161614]">{displayName}</p>
                        <p className="text-[12px] text-[#57534E] truncate">{user.email}</p>
                      </div>
                      {supporter && (
                        <span className="text-[11.5px] font-medium text-[#57534E] shrink-0">
                          {supporter.active ? '사역 동참자' : '무료 회원'}
                        </span>
                      )}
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
                        onClick={handleSignOut}
                        className="flex items-center justify-center min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-white text-[13px] font-medium text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                      >
                        로그아웃
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center min-h-[48px] px-4 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                    >
                      로그인 / 시작하기
                    </Link>
                    <Link
                      href="/support"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center min-h-[48px] px-4 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#FAF9F6] text-[#161614] text-[14px] font-medium transition-colors"
                    >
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
