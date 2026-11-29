'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutGrid,
  ChevronDown,
  Home,
  LayoutDashboard,
  ScrollText,
  FileText,
  Music2,
  GraduationCap,
  BookOpen,
  BrainCircuit,
  User,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react'

export type ServiceId =
  | 'home'
  | 'dashboard'
  | 'advanced'
  | 'school'
  | 'conti'
  | 'qt'
  | 'notion'
  | 'workspace'

export interface ServiceSwitcherProps {
  variant?: 'dark' | 'light'
  compact?: boolean
  currentService?: ServiceId
  align?: 'left' | 'right'
  className?: string
}

interface ServiceItem {
  id: ServiceId
  label: string
  description: string
  href: string
  icon: typeof LayoutDashboard
  accentDark: string
  accentLight: string
  badge?: string
}

export const SERVICE_SWITCHER_ITEMS: ServiceItem[] = [
  {
    id: 'dashboard',
    label: '설교 대시보드',
    description: '설교 원고 보관 · 요약 · 나눔 관리',
    href: '/dashboard',
    icon: LayoutDashboard,
    accentDark: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/20',
    accentLight: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  },
  {
    id: 'advanced',
    label: '말씀 연구실',
    description: '성경 본문 연구 · 강해 시리즈 · 그래프',
    href: '/advanced/bible',
    icon: ScrollText,
    accentDark: 'bg-amber-500/15 text-amber-300 border-amber-400/20',
    accentLight: 'bg-amber-50 text-amber-700 border-amber-200/70',
  },
  {
    id: 'workspace',
    label: '설교 워크스페이스',
    description: '설교 원고 1초 업로드 · 5종 자동 가공',
    href: '/workspace',
    icon: FileText,
    accentDark: 'bg-sky-500/15 text-sky-300 border-sky-400/20',
    accentLight: 'bg-sky-50 text-sky-700 border-sky-200/70',
  },
  {
    id: 'conti',
    label: '예배 콘티',
    description: '찬양 콘티 구성 · 악보 · 곡 관리',
    href: '/conti',
    icon: Music2,
    accentDark: 'bg-violet-500/15 text-violet-300 border-violet-400/20',
    accentLight: 'bg-violet-50 text-violet-700 border-violet-200/70',
  },
  {
    id: 'school',
    label: '교회학교',
    description: '부서 알림장 공지 · 행사 신청 관리',
    href: '/school',
    icon: GraduationCap,
    accentDark: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20',
    accentLight: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  },
  {
    id: 'qt',
    label: '매일 큐티',
    description: '세대별 매일 묵상 · 나눔 아카이브',
    href: '/qt',
    icon: BookOpen,
    accentDark: 'bg-teal-500/15 text-teal-300 border-teal-400/20',
    accentLight: 'bg-teal-50 text-teal-700 border-teal-200/70',
    badge: '무료',
  },
  {
    id: 'notion',
    label: '세컨드 브레인',
    description: '사역자 전용 노션 PARA 스튜디오',
    href: '/notion',
    icon: BrainCircuit,
    accentDark: 'bg-orange-500/15 text-orange-300 border-orange-400/20',
    accentLight: 'bg-orange-50 text-orange-700 border-orange-200/70',
    badge: '비로그인',
  },
]

function detectService(pathname: string | null): ServiceId {
  if (!pathname || pathname === '/') return 'home'
  if (pathname.startsWith('/dashboard')) return 'dashboard'
  if (pathname.startsWith('/advanced')) return 'advanced'
  if (pathname.startsWith('/workspace')) return 'workspace'
  if (pathname.startsWith('/conti')) return 'conti'
  if (pathname.startsWith('/school')) return 'school'
  if (pathname.startsWith('/qt')) return 'qt'
  if (pathname.startsWith('/notion')) return 'notion'
  return 'home'
}

export function ServiceSwitcher({
  variant = 'light',
  compact = false,
  currentService,
  align = 'left',
  className = '',
}: ServiceSwitcherProps) {
  const pathname = usePathname()
  const activeService = currentService ?? detectService(pathname)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const isDark = variant === 'dark'

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handlePointerDown)
    }
  }, [open])

  const triggerStyles = isDark
    ? 'bg-white/[0.06] hover:bg-white/[0.11] text-[#F8F6F1] border-white/[0.12] hover:border-white/20 focus-visible:ring-[#F5B942]/70'
    : 'bg-[#FAF8F4] hover:bg-[#F3EFE8] text-[#1A1D24] border-[#E6E0D6] hover:border-[#D4CCC0] focus-visible:ring-[#3B5BDB]/60'

  const panelStyles = isDark
    ? '!bg-[#0F1629] border-white/[0.12] text-[#F8F6F1] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65)]'
    : '!bg-white border-[#E6E0D6] text-[#1A1D24] shadow-[0_24px_60px_-12px_rgba(26,29,36,0.16)]'

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="다른 사역 도구 열기"
        className={`inline-flex items-center gap-2 rounded-xl border font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 break-keep ${
          compact ? 'px-2.5 py-2 text-[13px] min-h-[38px]' : 'px-3.5 py-2 text-[13.5px] min-h-[40px]'
        } ${triggerStyles}`}
      >
        <LayoutGrid
          className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#F5B942]' : 'text-[#D97706]'}`}
          aria-hidden="true"
        />
        <span className={compact ? 'hidden sm:inline' : 'inline'}>다른 사역 도구</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 opacity-70 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Bunker 목양 사역 도구 전환"
          className={`absolute top-full mt-2 z-[80] w-[320px] sm:w-[360px] max-w-[calc(100vw-24px)] rounded-2xl border backdrop-blur-xl overflow-hidden animate-scale-in ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${panelStyles}`}
        >
          {/* 상단 헤더 + 홈 링크 */}
          <div
            className={`px-4 py-3 flex items-center justify-between border-b ${
              isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-[#E6E0D6] bg-[#FAF8F4]/70'
            }`}
          >
            <div>
              <p className={`text-[12px] font-bold tracking-tight ${isDark ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'}`}>
                Bunker 목양 사역 도구
              </p>
              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-[#525866]'}`}>
                원하는 사역 공간으로 바로 이동하세요
              </p>
            </div>
            <Link
              href="/"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                activeService === 'home'
                  ? isDark
                    ? 'bg-[#F5B942]/15 text-[#F5B942]'
                    : 'bg-amber-50 text-[#B45309]'
                  : isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                  : 'text-[#525866] hover:text-[#1A1D24] hover:bg-[#EFEAE1]'
              }`}
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              홈
            </Link>
          </div>

          {/* 7대 핵심 도구 목록 */}
          <div className="p-2 max-h-[65vh] overflow-y-auto space-y-0.5">
            {SERVICE_SWITCHER_ITEMS.map((item) => {
              const Icon = item.icon
              const isCurrent = activeService === item.id
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={`group flex items-center gap-3 px-3 py-2.5 min-h-[48px] rounded-xl transition-all duration-150 break-keep ${
                    isCurrent
                      ? isDark
                        ? 'bg-white/[0.09] ring-1 ring-[#F5B942]/35'
                        : 'bg-[#FAF8F4] ring-1 ring-[#D97706]/30'
                      : isDark
                      ? 'hover:bg-white/[0.06]'
                      : 'hover:bg-[#FAF8F4]'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                      isDark ? item.accentDark : item.accentLight
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[13.5px] font-bold truncate ${
                          isDark ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'
                        }`}
                      >
                        {item.label}
                      </span>
                      {isCurrent && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                            isDark
                              ? 'bg-[#F5B942]/20 text-[#F5B942]'
                              : 'bg-amber-100 text-[#B45309]'
                          }`}
                        >
                          현재
                        </span>
                      )}
                      {!isCurrent && item.badge && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                            isDark
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11.5px] truncate mt-0.5 ${
                        isDark ? 'text-slate-400' : 'text-[#525866]'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                  <ArrowUpRight
                    className={`w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-70 transition-opacity ${
                      isDark ? 'text-slate-300' : 'text-[#525866]'
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              )
            })}
          </div>

          {/* 하단 계정 / 스토어 바로가기 */}
          <div
            className={`px-3 py-2.5 border-t flex items-center justify-between gap-2 ${
              isDark ? 'border-white/[0.08] bg-white/[0.02]' : 'border-[#E6E0D6] bg-[#FAF8F4]/70'
            }`}
          >
            <Link
              href="/mypage"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-semibold transition-colors ${
                isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                  : 'text-[#525866] hover:text-[#1A1D24] hover:bg-[#EFEAE1]'
              }`}
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              마이페이지
            </Link>
            <span
              className={`w-px h-4 ${isDark ? 'bg-white/10' : 'bg-[#E6E0D6]'}`}
              aria-hidden="true"
            />
            <Link
              href="/shop"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-semibold transition-colors ${
                isDark
                  ? 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                  : 'text-[#525866] hover:text-[#1A1D24] hover:bg-[#EFEAE1]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              스토어
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default ServiceSwitcher
