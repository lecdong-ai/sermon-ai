'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import {
  LogOut,
  User,
  LayoutDashboard,
  Menu,
  Plus,
  Crown,
  ScrollText,
  Home,
} from 'lucide-react'
import MinistrySwitcher from './MinistrySwitcher'

function getPageTitle(pathname: string | null): string {
  if (!pathname || pathname === '/dashboard') return '개요'
  if (pathname === '/dashboard/sermons/uploaded') return '업로드된 설교'
  if (pathname.startsWith('/dashboard/sermons')) return '설교 목록'
  if (pathname.startsWith('/dashboard/graph')) return '지식 그래프'
  if (pathname.startsWith('/dashboard/statistics')) return '통계'
  if (pathname.startsWith('/dashboard/series')) return '시리즈'
  if (pathname.startsWith('/dashboard/tags')) return '태그 관리'
  if (pathname.startsWith('/dashboard/settings')) return '설정'
  return '대시보드'
}

interface DashboardHeaderProps {
  onOpenMobileMenu?: () => void
}

export default function DashboardHeader({ onOpenMobileMenu }: DashboardHeaderProps) {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [plan, setPlan] = useState<string | null>(null)
  const [isSupporter, setIsSupporter] = useState<boolean>(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null)

  useEffect(() => {
    if (user) {
      fetch('/api/usage')
        .then((r) => r.json())
        .then((d) => {
          if (!d.error) {
            setPlan(d.plan)
            setIsSupporter(!!d.supporter)
          }
        })
        .catch(() => {})
    }
  }, [user])

  useEffect(() => {
    if (menuOpen && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      setMenuPos({ top: rect.bottom + 8, right: Math.max(12, window.innerWidth - rect.right) })
    } else {
      setMenuPos(null)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const handleSignOut = async () => {
    setMenuOpen(false)
    await signOut()
    router.push('/')
  }

  const pageTitle = getPageTitle(pathname)
  const displayName = user?.user_metadata?.name || user?.email?.split('@')[0] || '사역자'
  const isMemberSupporter = plan === 'pro' || isSupporter

  return (
    <header className="h-14 border-b border-[#E6E2D9] bg-white flex items-center justify-between gap-2 px-3 sm:px-6 shrink-0 relative z-20">
      {/* Left: Mobile drawer trigger + Service Switcher + Page context */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="대시보드 메뉴 열기"
            className="lg:hidden w-10 h-10 -ml-1 rounded-md flex items-center justify-center text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <MinistrySwitcher variant="light" currentService="dashboard" compact />

        <div className="hidden md:flex items-center gap-2 text-[13px] min-w-0">
          <span className="text-[#CFC9BD]">/</span>
          <span className="font-medium text-[#57534E] truncate break-keep">{pageTitle}</span>
        </div>
      </div>

      {/* Right: Quick Action + Supporter Status + Profile Menu */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          href="/sermon/new"
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>새 설교</span>
        </Link>

        {user && plan && (
          <span
            className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11.5px] font-medium border ${
              isMemberSupporter
                ? 'bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/20'
                : 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]'
            }`}
          >
            {isMemberSupporter && <Crown className="w-3 h-3" aria-hidden="true" />}
            {isMemberSupporter ? '사역 동참자' : '무료 이용 중'}
          </span>
        )}

        {user ? (
          <div className="relative">
            <button
              ref={btnRef}
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 h-9 px-2 sm:px-2.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-[#161614] flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              </div>
              <span className="text-[13px] font-medium text-[#161614] max-w-[100px] truncate hidden sm:inline">
                {displayName}
              </span>
            </button>

            {menuOpen && typeof document !== 'undefined' && createPortal(
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                {menuPos && (
                  <div
                    role="menu"
                    className="fixed z-50 w-60 bg-white rounded-md shadow-[0_10px_30px_rgba(22,22,20,0.08)] border border-[#E6E2D9] py-2 text-[#161614]"
                    style={{ top: menuPos.top, right: menuPos.right }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-2.5 border-b border-[#E6E2D9] mb-1.5">
                      <p className="text-[11px] text-[#8C877E] font-medium">로그인 계정</p>
                      <p className="text-[13px] font-semibold text-[#161614] truncate mt-0.5">{user.email}</p>
                      {plan && (
                        <div className="mt-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium border ${
                              isMemberSupporter
                                ? 'bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/20'
                                : 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]'
                            }`}
                          >
                            {isMemberSupporter ? '사역 동참자' : '무료 회원'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="px-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => { setMenuOpen(false); router.push('/mypage') }}
                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-[13px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
                      >
                        <User className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                        마이페이지
                      </button>
                      <button
                        type="button"
                        onClick={() => { setMenuOpen(false); router.push('/dashboard') }}
                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-[13px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                        대시보드 홈
                      </button>
                      <button
                        type="button"
                        onClick={() => { setMenuOpen(false); router.push('/advanced/bible') }}
                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-[13px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
                      >
                        <ScrollText className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                        말씀 연구실
                      </button>
                      <button
                        type="button"
                        onClick={() => { setMenuOpen(false); router.push('/') }}
                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-[13px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
                      >
                        <Home className="w-4 h-4 text-[#8C877E]" aria-hidden="true" />
                        Bunker 목양 홈
                      </button>
                    </div>

                    <div className="border-t border-[#E6E2D9] mt-1.5 pt-1.5 px-1.5">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-[13px] font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        로그아웃
                      </button>
                    </div>
                  </div>
                )}
              </>,
              document.body
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center h-9 px-3.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
          >
            로그인
          </Link>
        )}
      </div>
    </header>
  )
}
