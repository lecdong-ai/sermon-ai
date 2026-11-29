'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  Plus,
  Sparkles,
  Heart,
  LogOut,
  LayoutDashboard,
  BookOpen,
  Archive,
  ScrollText,
  Crown,
  Menu,
  Home,
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import SavedNotesModal from '@/components/advanced/bible/SavedNotesModal'
import GlobalSearch from '@/components/advanced/shared/GlobalSearch'
import MinistrySwitcher from '@/components/dashboard/MinistrySwitcher'

interface AdvancedHeaderProps {
  onOpenMobile?: () => void
  variant?: 'dark' | 'light'
}

export default function AdvancedHeader({ onOpenMobile, variant = 'dark' }: AdvancedHeaderProps) {
  const isLight = variant === 'light'
  const router = useRouter()
  const { user, signOut } = useAuth()
  const [query, setQuery] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const [showSavedNotes, setShowSavedNotes] = useState(false)
  const [isSupporter, setIsSupporter] = useState<boolean>(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (user) {
      fetch('/api/usage')
        .then((r) => r.json())
        .then((d) => {
          if (!d.error) {
            setIsSupporter(!!d.supporter)
          }
        })
        .catch(() => {})
    }
  }, [user])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setShowMenu(false)
    }
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [showMenu])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/advanced/projects?search=${encodeURIComponent(query.trim())}`)
    }
  }

  const handleSignOut = async () => {
    setShowMenu(false)
    await signOut()
    router.push('/login')
  }

  const emailPrefix = user?.email ? user.email.split('@')[0] : '?'
  const fullEmail = user?.email || '로그인 필요'

  return (
    <>
      <header className={`h-14 border-b flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 shrink-0 relative z-20 ${
        isLight
          ? 'border-[#E6E2D9] bg-white text-[#161614]'
          : 'border-white/10 bg-[#0F1629]/95 backdrop-blur-md'
      }`}>
        {/* Left: Mobile drawer + Service Switcher + Unified Search */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          {onOpenMobile && (
            <button
              type="button"
              onClick={onOpenMobile}
              aria-label="말씀 연구실 메뉴 열기"
              className={`lg:hidden w-10 h-10 -ml-1 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                isLight
                  ? 'text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA]'
                  : 'text-slate-300 hover:text-[#F8F6F1] hover:bg-white/[0.06]'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <MinistrySwitcher variant={isLight ? 'light' : 'dark'} currentService="advanced" compact className="shrink-0" />

          <form onSubmit={handleSearch} className="flex-1 max-w-sm min-w-0">
            <div className="relative group">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${
                isLight ? 'text-[#8C877E] group-focus-within:text-[#2F483B]' : 'text-slate-400 group-focus-within:text-[#F5B942]'
              }`} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="설교, 구절, 노트 검색..."
                className={`w-full h-9 text-[13px] border rounded-md pl-8 pr-3 sm:pr-12 outline-none transition-all font-medium ${
                  isLight
                    ? 'bg-[#FAF9F6] border-[#E6E2D9] text-[#161614] placeholder:text-[#8C877E] focus:border-[#161614]'
                    : 'bg-[#151D33] border-white/10 rounded-xl text-[#F8F6F1] placeholder:text-slate-500 focus:border-[#F5B942]/50 focus:ring-1 focus:ring-[#F5B942]/20'
                }`}
              />
              <kbd className={`hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] px-1.5 py-0.5 rounded border font-mono ${
                isLight
                  ? 'text-[#8C877E] bg-white border-[#E6E2D9]'
                  : 'text-slate-400 bg-white/[0.05] border-white/10'
              }`}>
                ⌘K
              </kbd>
            </div>
          </form>
        </div>

        {/* Right: Notes quick button + Status + Avatar Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowSavedNotes(true)}
            className={`hidden md:inline-flex items-center gap-1.5 h-9 px-3 border text-[12.5px] font-medium transition-colors ${
              isLight
                ? 'rounded-md bg-[#FAF9F6] hover:bg-[#F4F1EA] border-[#E6E2D9] text-[#161614]'
                : 'rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-200 hover:text-[#F8F6F1] font-semibold'
            }`}
          >
            <BookOpen className={`w-3.5 h-3.5 ${isLight ? 'text-[#2F483B]' : 'text-[#F5B942]'}`} />
            <span>연구 노트</span>
          </button>

          {!isLight && (
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              AI 연구 준비됨
            </div>
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setShowMenu((v) => !v)}
              aria-expanded={showMenu}
              aria-haspopup="menu"
              aria-label="계정 메뉴"
              className={`w-9 h-9 border flex items-center justify-center text-[11px] font-bold transition-colors ${
                isLight
                  ? 'rounded-md bg-[#FAF9F6] border-[#E6E2D9] text-[#161614] hover:border-[#161614]'
                  : 'rounded-xl bg-[#151D33] border-white/10 text-[#F5B942] shadow-sm hover:border-[#F5B942]/40'
              }`}
            >
              {emailPrefix.slice(0, 2).toUpperCase()}
            </button>

            {showMenu && (
              <div
                role="menu"
                className={`absolute right-0 top-full mt-2 w-60 border overflow-hidden z-50 ${
                  isLight
                    ? 'rounded-md bg-white border-[#E6E2D9] shadow-lg text-[#161614]'
                    : 'rounded-2xl bg-[#151D33] border-white/10 shadow-2xl shadow-black/50 text-[#F8F6F1]'
                }`}
              >
                <div className={`px-4 py-3 border-b ${isLight ? 'border-[#E6E2D9] bg-[#FAF9F6]' : 'border-white/10 bg-[#0F1629]/60'}`}>
                  <p className={`text-[13px] font-semibold truncate ${isLight ? 'text-[#161614]' : 'text-[#F8F6F1]'}`}>{fullEmail}</p>
                </div>

                <div className={`p-1.5 space-y-0.5 border-b ${isLight ? 'border-[#E6E2D9]' : 'border-white/10'}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false)
                      setShowSavedNotes(true)
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#161614] hover:bg-[#FAF9F6]' : 'text-slate-200 hover:bg-white/[0.06] hover:text-[#F8F6F1]'
                    }`}
                  >
                    <BookOpen className={`w-4 h-4 ${isLight ? 'text-[#2F483B]' : 'text-[#F5B942]'}`} />
                    연구 노트
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false)
                      router.push('/advanced/projects/new')
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#2F483B] hover:bg-[#FAF9F6]' : 'text-indigo-300 hover:bg-white/[0.06] hover:text-indigo-200'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    새 설교 프로젝트
                  </button>
                </div>

                <div className="p-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false)
                      router.push('/mypage')
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#161614]' : 'text-slate-200 hover:bg-white/[0.06] hover:text-[#F8F6F1]'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 opacity-70" />
                    마이페이지
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false)
                      router.push('/dashboard')
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#161614]' : 'text-slate-200 hover:bg-white/[0.06] hover:text-[#F8F6F1]'
                    }`}
                  >
                    <Archive className="w-4 h-4 opacity-70" />
                    설교 서재
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false)
                      router.push('/advanced/bible')
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#161614]' : 'text-slate-200 hover:bg-white/[0.06] hover:text-[#F8F6F1]'
                    }`}
                  >
                    <ScrollText className="w-4 h-4 opacity-70" />
                    성경 연구
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false)
                      router.push('/support')
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#161614]' : 'text-slate-200 hover:bg-white/[0.06] hover:text-[#F8F6F1]'
                    }`}
                  >
                    <Heart className="w-4 h-4 opacity-70" />
                    후원 안내
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false)
                      router.push('/')
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#161614]' : 'text-slate-200 hover:bg-white/[0.06] hover:text-[#F8F6F1]'
                    }`}
                  >
                    <Home className="w-4 h-4 opacity-70" />
                    Bunker 목양 홈
                  </button>
                </div>

                <div className={`p-1.5 border-t ${isLight ? 'border-[#E6E2D9]' : 'border-white/10'}`}>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      isLight ? 'text-[#B44332] hover:bg-[#FCF5F4]' : 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-300'
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                    로그아웃
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Modal (Cmd+K) */}
      <GlobalSearch />

      {/* Saved Notes Modal */}
      {showSavedNotes && <SavedNotesModal onClose={() => setShowSavedNotes(false)} />}
    </>
  )
}
