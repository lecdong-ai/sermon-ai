'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ADVANCED_MENUS, SECTION_LABELS } from '@/lib/advanced/constants'
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Network,
  Sparkles,
  Archive,
  Settings,
  Info,
  ArrowLeft,
  BrainCircuit,
  Cross,
  Layers,
  Video,
  BookMarked,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { MINISTRY_TOOLS } from '@/components/dashboard/MinistrySwitcher'

const MENU_ICONS: Record<string, LucideIcon> = {
  intro: Info,
  dashboard: LayoutDashboard,
  projects: FileText,
  bible: BookOpen,
  prepare: FileText,
  manuscript: FileText,
  archive: Archive,
  graph: Network,
  notes: Sparkles,
  series: Layers,
  youtube: Video,
  settings: Settings,
  qt: BookMarked,
}

const VERSES = [
  { ref: '잠 3:5-6', text: '마음을 다하여 여호와를 신뢰하고 네 명철을 의지하지 말라' },
  { ref: '빌 4:13', text: '내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라' },
  { ref: '시 23:1', text: '여호와는 나의 목자시니 내게 부족함이 없으리로다' },
  { ref: '사 40:31', text: '오직 여호와를 앙망하는 자는 새 힘을 얻으리니' },
  { ref: '롬 8:28', text: '하나님을 사랑하는 자 곧 그 뜻대로 부르심을 입은 자들에게는 모든 것이 합력하여 선을 이루느니라' },
  { ref: '마 11:28', text: '수고하고 무거운 짐 진 자들아 다 내게로 오라 내가 너희를 쉬게 하리라' },
  { ref: '딤후 3:16-17', text: '모든 성경은 하나님의 영감으로 된 것으로 교훈과 책망과 바르게 함과 의로 교육하기에 유익하니' },
]

function getDailyVerse(): { ref: string; text: string } {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)
  return VERSES[dayOfYear % VERSES.length]
}

interface AdvancedSidebarProps {
  isAdminUser?: boolean
  mobileOpen?: boolean
  onCloseMobile?: () => void
  variant?: 'dark' | 'light'
}

export default function AdvancedSidebar({
  isAdminUser,
  mobileOpen = false,
  onCloseMobile,
  variant = 'dark',
}: AdvancedSidebarProps) {
  const isLight = variant === 'light'
  const pathname = usePathname()
  const router = useRouter()
  const verse = getDailyVerse()

  const visibleMenus = ADVANCED_MENUS.filter((m) => !m.adminOnly || isAdminUser)
  const sections = Array.from(new Set(visibleMenus.map((m) => m.section)))

  const handleNavigate = (href: string) => {
    router.push(href)
    onCloseMobile?.()
  }

  const sidebarInner = (
    <div className={`flex flex-col h-full border-r ${
      isLight
        ? 'bg-[#F4F1EA] border-[#E6E2D9] text-[#161614]'
        : 'bg-[#0F1629] border-white/10 text-[#F8F6F1]'
    }`}>
      {/* Brand Header */}
      <div className={`px-4 py-4 border-b flex items-center justify-between gap-2 ${
        isLight ? 'border-[#E6E2D9]' : 'border-white/10'
      }`}>
        <button
          type="button"
          onClick={() => handleNavigate('/advanced')}
          className="flex items-center gap-2.5 text-left group min-w-0"
        >
          <div className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
            isLight
              ? 'bg-[#161614] text-white'
              : 'rounded-xl bg-gradient-to-br from-[#F5B942] to-[#D97706] shadow-sm text-[#0B1020]'
          }`}>
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className={`text-[15px] tracking-tight transition-colors truncate ${
              isLight
                ? 'font-editorial font-semibold text-[#161614] group-hover:text-[#2F483B]'
                : 'font-bold text-[#F8F6F1] group-hover:text-[#F5B942] font-outfit'
            }`}>
              말씀 연구실
            </h1>
            <p className={`text-[11px] font-medium truncate break-keep ${
              isLight ? 'text-[#8C877E]' : 'text-slate-400'
            }`}>
              {isLight ? '깊은 묵상 · 본문 연구' : '깊은 묵상 · AI 설교 연구'}
            </p>
          </div>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="사이드바 닫기"
            className={`lg:hidden w-9 h-9 rounded-md flex items-center justify-center transition-colors shrink-0 ${
              isLight
                ? 'text-[#57534E] hover:text-[#161614] hover:bg-white'
                : 'text-slate-400 hover:text-[#F8F6F1] hover:bg-white/[0.06]'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Daily Verse Card */}
      <div className={`px-4 py-3.5 border-b ${
        isLight ? 'border-[#E6E2D9]' : 'border-white/10 bg-[#0B1020]/35'
      }`}>
        <div className={`px-3 py-2.5 border ${
          isLight
            ? 'rounded-md bg-white border-[#E6E2D9]'
            : 'rounded-xl bg-[#151D33]/80 border-[#F5B942]/15'
        }`}>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5">
              <Cross className={`w-3 h-3 ${isLight ? 'text-[#2F483B]' : 'text-[#F5B942]'}`} />
              <span className={`text-[10.5px] font-semibold tracking-wide ${
                isLight ? 'text-[#2F483B]' : 'text-[#F5B942]/90'
              }`}>
                오늘의 말씀
              </span>
            </div>
            <span className={`text-[10.5px] font-semibold ${isLight ? 'text-[#8C877E]' : 'text-slate-400 font-outfit'}`}>
              {verse.ref}
            </span>
          </div>
          <p className={`text-[11.5px] leading-relaxed break-keep ${
            isLight ? 'text-[#57534E]' : 'text-slate-300'
          }`}>
            {verse.text}
          </p>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5 scrollbar-thin" aria-label="말씀 연구실 메뉴">
        {sections.map((section) => (
          <div key={section} className="space-y-0.5">
            {section !== 'main' && (
              <p className={`px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider break-keep ${
                isLight ? 'text-[#8C877E]' : 'text-slate-400/80'
              }`}>
                {SECTION_LABELS[section]}
              </p>
            )}
            {visibleMenus
              .filter((m) => m.section === section)
              .map((menu) => {
                const isActive =
                  pathname === menu.href ||
                  (menu.key === 'projects' && pathname?.startsWith('/advanced/projects')) ||
                  (menu.key === 'series' && pathname?.startsWith('/advanced/series')) ||
                  (menu.key === 'intro' && pathname === '/intro')

                const IconComp = MENU_ICONS[menu.key] || FileText

                return (
                  <button
                    key={menu.key}
                    type="button"
                    onClick={() => handleNavigate(menu.href)}
                    className={`relative w-full text-left px-3 py-2.5 text-[13.5px] font-medium flex items-center justify-between gap-2 transition-all duration-150 group break-keep ${
                      isLight
                        ? isActive
                          ? 'rounded-md bg-white text-[#161614] font-semibold border border-[#E6E2D9] shadow-[0_1px_2px_rgba(22,22,20,0.03)]'
                          : 'rounded-md text-[#57534E] hover:bg-[#EAE5DA]/70 hover:text-[#161614] border border-transparent'
                        : isActive
                        ? 'rounded-xl bg-[#151D33] text-[#F8F6F1] font-semibold ring-1 ring-white/10 shadow-sm'
                        : 'rounded-xl text-slate-300/80 hover:bg-white/[0.04] hover:text-[#F8F6F1]'
                    }`}
                  >
                    {isActive && (
                      <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full ${
                        isLight ? 'bg-[#2F483B]' : 'bg-[#F5B942]'
                      }`} />
                    )}
                    <div className="flex items-center gap-3 min-w-0">
                      <IconComp
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isLight
                            ? isActive
                              ? 'text-[#2F483B]'
                              : 'text-[#8C877E] group-hover:text-[#161614]'
                            : isActive
                            ? 'text-[#F5B942]'
                            : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      <span className="truncate">{menu.label}</span>
                    </div>
                  </button>
                )
              })}
          </div>
        ))}

        {/* Mobile cross-service quick switcher */}
        <div className={`pt-4 border-t lg:hidden ${isLight ? 'border-[#E6E2D9]' : 'border-white/10'}`}>
          <p className={`px-3 mb-2 text-[11px] font-semibold tracking-wider uppercase ${
            isLight ? 'text-[#8C877E]' : 'text-[#F5B942]/90'
          }`}>
            Bunker 목양 다른 도구
          </p>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {MINISTRY_TOOLS.filter((t) => t.id !== 'advanced').map((tool) => {
              const Icon = tool.icon
              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  onClick={() => onCloseMobile?.()}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-[12px] font-medium transition-colors break-keep ${
                    isLight
                      ? 'bg-white hover:bg-[#FAF9F6] border-[#E6E2D9] text-[#161614]'
                      : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.06] text-slate-200'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-[#2F483B]' : 'text-[#F5B942]'}`} />
                  <span className="truncate">{tool.shortLabel}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className={`px-3 py-3 border-t ${isLight ? 'border-[#E6E2D9]' : 'border-white/10 bg-[#0B1020]/50'}`}>
        <Link
          href="/"
          onClick={() => onCloseMobile?.()}
          className={`w-full px-3 py-2.5 text-[12.5px] font-medium rounded-md transition-colors flex items-center gap-2 group ${
            isLight
              ? 'text-[#57534E] hover:text-[#161614] hover:bg-[#EAE5DA]/70'
              : 'text-slate-300 hover:text-[#F8F6F1] hover:bg-white/[0.05]'
          }`}
        >
          <ArrowLeft className={`w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-all ${
            isLight ? 'text-[#8C877E] group-hover:text-[#161614]' : 'text-slate-400 group-hover:text-[#F5B942]'
          }`} />
          <span>Bunker 목양 홈</span>
        </Link>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-full relative z-20">
        {sidebarInner}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarInner}
          </aside>
        </div>
      )}
    </>
  )
}
