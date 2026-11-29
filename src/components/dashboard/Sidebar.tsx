'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  UploadCloud,
  Network,
  BarChart3,
  Layers,
  Tags,
  Music2,
  Settings,
  ShieldCheck,
  ArrowLeft,
  BookOpen,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import UsagePanel from './UsagePanel'
import { MINISTRY_TOOLS } from './MinistrySwitcher'

interface MenuItem {
  key: string
  label: string
  icon: LucideIcon
  href: string
}

interface MenuGroup {
  id: string
  title: string
  items: MenuItem[]
}

const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'sermon',
    title: '설교 사역',
    items: [
      { key: 'dashboard', label: '대시보드', icon: LayoutDashboard, href: '/dashboard' },
      { key: 'sermons', label: '설교 목록', icon: FileText, href: '/dashboard/sermons' },
      { key: 'new', label: '새 설교 등록', icon: PlusCircle, href: '/sermon/new' },
      { key: 'uploaded', label: '업로드된 설교', icon: UploadCloud, href: '/dashboard/sermons/uploaded' },
    ],
  },
  {
    id: 'knowledge',
    title: '지식 · 분석',
    items: [
      { key: 'graph', label: '그래프', icon: Network, href: '/dashboard/graph' },
      { key: 'statistics', label: '통계', icon: BarChart3, href: '/dashboard/statistics' },
      { key: 'series', label: '시리즈', icon: Layers, href: '/dashboard/series' },
      { key: 'tags', label: '태그 관리', icon: Tags, href: '/dashboard/tags' },
    ],
  },
  {
    id: 'tools',
    title: '도구 · 설정',
    items: [
      { key: 'conti', label: '콘티 제작', icon: Music2, href: '/conti' },
      { key: 'settings', label: '설정', icon: Settings, href: '/dashboard/settings' },
    ],
  },
]

interface SidebarProps {
  mobileOpen?: boolean
  onClose?: () => void
}

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    fetch('/api/admin/check-role')
      .then((r) => r.json())
      .then((d) => setIsAdmin(Boolean(d.admin)))
      .catch(() => {})
  }, [])

  const isMenuActive = (menu: MenuItem) => {
    if (!pathname) return false
    if (pathname === menu.href) return true
    if (
      menu.key === 'sermons' &&
      pathname.startsWith('/dashboard/sermons') &&
      pathname !== '/dashboard/sermons/new' &&
      pathname !== '/dashboard/sermons/uploaded'
    ) {
      return true
    }
    if (menu.key === 'new' && pathname === '/sermon/new') return true
    if (menu.key === 'uploaded' && pathname === '/dashboard/sermons/uploaded') return true
    return false
  }

  const handleNavigate = (href: string) => {
    router.push(href)
    onClose?.()
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#F4F1EA] border-r border-[#E6E2D9] text-[#161614]">
      {/* Brand Header */}
      <div className="px-4 py-4 border-b border-[#E6E2D9] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => handleNavigate('/dashboard')}
          className="flex items-center gap-2.5 text-left group min-w-0"
        >
          <div className="w-8 h-8 rounded-md bg-[#161614] flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-editorial text-[15px] font-semibold tracking-[-0.015em] text-[#161614] group-hover:text-[#2F483B] transition-colors truncate">
              설교 대시보드
            </h1>
            <p className="text-[11px] text-[#8C877E] leading-snug truncate break-keep">
              목회 지식 지도 · 아카이브
            </p>
          </div>
        </button>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="사이드바 닫기"
            className="lg:hidden w-9 h-9 rounded-md flex items-center justify-center text-[#57534E] hover:text-[#161614] hover:bg-white border border-transparent hover:border-[#E6E2D9] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <UsagePanel />

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5" aria-label="대시보드 메뉴">
        {MENU_GROUPS.map((group) => (
          <div key={group.id}>
            <p className="px-3 mb-1.5 text-[11px] font-medium tracking-[0.1em] text-[#8C877E] uppercase break-keep">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((menu) => {
                const Icon = menu.icon
                const active = isMenuActive(menu)
                return (
                  <button
                    key={menu.key}
                    type="button"
                    onClick={() => handleNavigate(menu.href)}
                    className={`relative w-full text-left px-3 py-2.5 rounded-md text-[13.5px] flex items-center gap-3 transition-colors break-keep ${
                      active
                        ? 'bg-white text-[#161614] font-semibold border border-[#E6E2D9] shadow-[0_1px_2px_rgba(22,22,20,0.03)]'
                        : 'text-[#57534E] font-medium hover:bg-[#EAE5DA]/70 hover:text-[#161614] border border-transparent'
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-sm bg-[#2F483B]" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        active ? 'text-[#2F483B]' : 'text-[#8C877E]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{menu.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        {isAdmin && (
          <div className="pt-3 border-t border-[#E6E2D9]">
            <p className="px-3 mb-1.5 text-[11px] font-medium tracking-[0.1em] text-[#8C877E] uppercase">
              관리자
            </p>
            <button
              type="button"
              onClick={() => handleNavigate('/admin')}
              className={`relative w-full text-left px-3 py-2.5 rounded-md text-[13.5px] flex items-center gap-3 transition-colors ${
                pathname?.startsWith('/admin')
                  ? 'bg-white text-[#161614] font-semibold border border-[#E6E2D9]'
                  : 'text-[#57534E] font-medium hover:bg-[#EAE5DA]/70 hover:text-[#161614] border border-transparent'
              }`}
            >
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  pathname?.startsWith('/admin') ? 'text-[#2F483B]' : 'text-[#8C877E]'
                }`}
                aria-hidden="true"
              />
              <span>관리자 패널</span>
            </button>
          </div>
        )}

        {/* Mobile cross-service quick switcher */}
        <div className="pt-4 border-t border-[#E6E2D9] lg:hidden">
          <p className="px-3 mb-2 text-[11px] font-medium tracking-[0.1em] text-[#8C877E] uppercase">
            Bunker 목양 다른 도구
          </p>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {MINISTRY_TOOLS.filter((t) => t.id !== 'dashboard').map((tool) => {
              const Icon = tool.icon
              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  onClick={() => onClose?.()}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-md bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[12px] font-medium text-[#161614] transition-colors break-keep"
                >
                  <Icon className="w-3.5 h-3.5 text-[#2F483B] shrink-0" aria-hidden="true" />
                  <span className="truncate">{tool.shortLabel}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-[#E6E2D9] bg-[#F4F1EA]">
        <Link
          href="/"
          onClick={() => onClose?.()}
          className="w-full px-3 py-2 text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-white rounded-md transition-colors flex items-center gap-2 group"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#8C877E] group-hover:text-[#161614] group-hover:-translate-x-0.5 transition-all" />
          <span>Bunker 목양 홈</span>
        </Link>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#161614]/35 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl border-r border-[#E6E2D9]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
