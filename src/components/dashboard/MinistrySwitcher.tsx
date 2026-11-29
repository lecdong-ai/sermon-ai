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
  BookMarked,
  Brain,
  User,
  Store,
  Check,
  ArrowUpRight,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type ServiceId =
  | 'home'
  | 'dashboard'
  | 'advanced'
  | 'school'
  | 'conti'
  | 'qt'
  | 'notion'
  | 'workspace'

export interface MinistrySwitcherProps {
  variant?: 'dark' | 'light'
  compact?: boolean
  currentService?: ServiceId
  align?: 'left' | 'right'
  className?: string
}

export interface MinistryToolItem {
  id: ServiceId
  label: string
  shortLabel: string
  description: string
  href: string
  icon: LucideIcon
  accentDark: string
  accentLight: string
}

export const MINISTRY_TOOLS: MinistryToolItem[] = [
  {
    id: 'dashboard',
    label: '설교 대시보드',
    shortLabel: '설교 대시보드',
    description: '설교 아카이브 · 시리즈 · 통계',
    href: '/dashboard',
    icon: LayoutDashboard,
    accentDark: 'text-indigo-300 bg-indigo-500/15',
    accentLight: 'text-[#3B5BDB] bg-[#3B5BDB]/10',
  },
  {
    id: 'advanced',
    label: '말씀 연구실',
    shortLabel: '말씀 연구실',
    description: '성경 연구 · 강해 · 지식 그래프',
    href: '/advanced/bible',
    icon: ScrollText,
    accentDark: 'text-amber-300 bg-amber-500/15',
    accentLight: 'text-[#D97706] bg-[#D97706]/10',
  },
  {
    id: 'workspace',
    label: '설교 워크스페이스',
    shortLabel: '워크스페이스',
    description: 'AI 6종 가공 · 나눔 · 대본 · PPT',
    href: '/workspace',
    icon: FileText,
    accentDark: 'text-sky-300 bg-sky-500/15',
    accentLight: 'text-[#3B5BDB] bg-[#3B5BDB]/10',
  },
  {
    id: 'conti',
    label: '예배 콘티',
    shortLabel: '예배 콘티',
    description: '주간 콘티 · 악보 · 찬양팀 관리',
    href: '/conti',
    icon: Music2,
    accentDark: 'text-amber-300 bg-amber-500/15',
    accentLight: 'text-[#D97706] bg-[#D97706]/10',
  },
  {
    id: 'school',
    label: '교회학교',
    shortLabel: '교회학교',
    description: '부서 공지문 · 행사 · PPT 스튜디오',
    href: '/school',
    icon: GraduationCap,
    accentDark: 'text-emerald-300 bg-emerald-500/15',
    accentLight: 'text-emerald-700 bg-emerald-600/10',
  },
  {
    id: 'qt',
    label: '매일 큐티',
    shortLabel: '매일 큐티',
    description: '세대별 묵상 아카이브 · 템플릿',
    href: '/qt',
    icon: BookMarked,
    accentDark: 'text-teal-300 bg-teal-500/15',
    accentLight: 'text-teal-700 bg-teal-600/10',
  },
  {
    id: 'notion',
    label: '세컨드 브레인',
    shortLabel: '세컨드 브레인',
    description: '사역자 노션 PARA 시스템',
    href: '/notion',
    icon: Brain,
    accentDark: 'text-violet-300 bg-violet-500/15',
    accentLight: 'text-indigo-700 bg-indigo-600/10',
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

export default function MinistrySwitcher({
  variant = 'dark',
  compact = false,
  currentService,
  align = 'left',
  className = '',
}: MinistrySwitcherProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const activeId = currentService ?? detectService(pathname)
  const activeTool = MINISTRY_TOOLS.find((t) => t.id === activeId)
  const isDark = variant === 'dark'

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Bunker 목양 사역 도구 전환"
        className={`inline-flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-xl text-[13px] font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 ${
          isDark
            ? open
              ? 'bg-[#151D33] text-[#F8F6F1] border border-[#F5B942]/40 focus-visible:ring-[#F5B942]/50'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-[#F8F6F1]/90 border border-white/10 focus-visible:ring-[#F5B942]/50'
            : open
            ? 'bg-[#FAF8F4] text-[#1A1D24] border border-[#3B5BDB]/40 shadow-xs focus-visible:ring-[#3B5BDB]/40'
            : 'bg-white hover:bg-[#FAF8F4] text-[#1A1D24] border border-[#E6E0D6] shadow-xs focus-visible:ring-[#3B5BDB]/40'
        }`}
      >
        <LayoutGrid
          className={`w-4 h-4 shrink-0 ${
            isDark ? 'text-[#F5B942]' : 'text-[#D97706]'
          }`}
        />
        <span className={`${compact ? 'hidden sm:inline' : 'inline'} whitespace-nowrap break-keep`}>
          {activeTool ? activeTool.shortLabel : '사역 도구'}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isDark ? 'text-slate-400' : 'text-[#525866]'}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute top-full mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border shadow-2xl overflow-hidden z-50 ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${
            isDark
              ? 'bg-[#151D33] border-white/10 text-[#F8F6F1] shadow-black/50'
              : 'bg-white border-[#E6E0D6] text-[#1A1D24] shadow-slate-900/10'
          }`}
        >
          {/* Header */}
          <div
            className={`flex items-center justify-between px-4 py-3 border-b ${
              isDark ? 'border-white/10 bg-[#0F1629]/80' : 'border-[#E6E0D6] bg-[#FAF8F4]'
            }`}
          >
            <div>
              <p
                className={`text-[11px] font-bold tracking-wider uppercase ${
                  isDark ? 'text-[#F5B942]' : 'text-[#D97706]'
                }`}
              >
                Bunker 목양
              </p>
              <p
                className={`text-[12px] font-medium mt-0.5 break-keep ${
                  isDark ? 'text-slate-400' : 'text-[#525866]'
                }`}
              >
                사역 도구 빠른 전환
              </p>
            </div>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                isDark
                  ? 'bg-white/[0.06] hover:bg-white/[0.12] text-[#F8F6F1] border border-white/10'
                  : 'bg-white hover:bg-[#F3EFE8] text-[#1A1D24] border border-[#E6E0D6]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>홈</span>
            </Link>
          </div>

          {/* Tool list */}
          <div className="p-2 max-h-[65vh] overflow-y-auto space-y-0.5">
            {MINISTRY_TOOLS.map((tool) => {
              const Icon = tool.icon
              const isActive = activeId === tool.id
              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                    isDark
                      ? isActive
                        ? 'bg-white/[0.08] text-[#F8F6F1]'
                        : 'text-slate-300 hover:bg-white/[0.05] hover:text-[#F8F6F1]'
                      : isActive
                      ? 'bg-[#FAF8F4] text-[#1A1D24] ring-1 ring-[#E6E0D6]'
                      : 'text-[#1A1D24] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isDark ? tool.accentDark : tool.accentLight
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] font-semibold truncate break-keep">
                        {tool.label}
                      </span>
                      {isActive && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                            isDark
                              ? 'bg-[#F5B942]/15 text-[#F5B942]'
                              : 'bg-[#3B5BDB]/10 text-[#3B5BDB]'
                          }`}
                        >
                          현재
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] truncate mt-0.5 break-keep ${
                        isDark ? 'text-slate-400' : 'text-[#525866]'
                      }`}
                    >
                      {tool.description}
                    </p>
                  </div>
                  {isActive ? (
                    <Check
                      className={`w-4 h-4 shrink-0 ${
                        isDark ? 'text-[#F5B942]' : 'text-[#3B5BDB]'
                      }`}
                    />
                  ) : (
                    <ArrowUpRight
                      className={`w-3.5 h-3.5 shrink-0 opacity-40 ${
                        isDark ? 'text-slate-400' : 'text-[#525866]'
                      }`}
                    />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Footer links */}
          <div
            className={`px-3 py-2.5 border-t flex items-center justify-between gap-2 ${
              isDark ? 'border-white/10 bg-[#0F1629]/70' : 'border-[#E6E0D6] bg-[#FAF8F4]'
            }`}
          >
            <Link
              href="/mypage"
              onClick={() => setOpen(false)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                isDark
                  ? 'text-slate-300 hover:text-[#F8F6F1] hover:bg-white/[0.06]'
                  : 'text-[#525866] hover:text-[#1A1D24] hover:bg-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>마이페이지</span>
            </Link>
            <span className={`w-px h-4 ${isDark ? 'bg-white/10' : 'bg-[#E6E0D6]'}`} />
            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                isDark
                  ? 'text-slate-300 hover:text-[#F8F6F1] hover:bg-white/[0.06]'
                  : 'text-[#525866] hover:text-[#1A1D24] hover:bg-white'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>스토어</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
