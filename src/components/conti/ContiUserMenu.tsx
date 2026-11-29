'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import {
  User,
  LogOut,
  LayoutDashboard,
  Music2,
  Calendar,
  Users,
  Heart,
  Settings,
  ChevronRight,
  Home,
  ScrollText,
  Music,
  Crown,
} from 'lucide-react'

export default function ContiUserMenu() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [supporter, setSupporter] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (user) {
      fetch('/api/usage')
        .then((r) => r.json())
        .then((d) => {
          if (!d.error) setSupporter(Boolean(d.supporter))
        })
        .catch(() => {})
    }
  }, [user])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) {
      document.addEventListener('mousedown', handleClick)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  async function handleSignOut() {
    setOpen(false)
    await signOut()
    router.push('/')
  }

  if (!user) {
    return (
      <Link
        href="/login?redirect=/conti"
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium transition-colors"
      >
        로그인
      </Link>
    )
  }

  const displayName = user.user_metadata?.name || user.email?.split('@')[0] || '사역자'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 h-9 px-2 sm:px-2.5 rounded-lg border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] transition-colors"
      >
        <div className="w-6 h-6 rounded-full bg-[#2F483B] flex items-center justify-center">
          <User className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="text-xs font-semibold text-[#161614] hidden sm:block max-w-[90px] truncate">
          {displayName}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-[#E6E2D9] py-2 z-50 text-[#161614]"
        >
          <div className="px-4 py-2.5 border-b border-[#E6E2D9] mb-1">
            <p className="text-[11px] text-[#8C877E] font-medium">로그인 계정</p>
            <p className="text-xs font-semibold text-[#161614] truncate mt-0.5">{user.email}</p>
            <div className="mt-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                  supporter
                    ? 'bg-[#2F483B]/10 text-[#2F483B]'
                    : 'bg-[#F4F1EA] text-[#57534E]'
                }`}
              >
                {supporter && <Crown className="w-3 h-3" />}
                {supporter ? '사역 동참자' : '무료 회원'}
              </span>
            </div>
          </div>

          <div className="px-1.5 space-y-0.5">
            <MenuLink href="/conti" icon={<Music2 className="w-4 h-4 text-[#2F483B]" />} label="예배 콘티" onClick={() => setOpen(false)} highlight />
            <MenuLink href="/conti/calendar" icon={<Calendar className="w-4 h-4 text-[#57534E]" />} label="예배 캘린더" onClick={() => setOpen(false)} />
            <MenuLink href="/conti/teams" icon={<Users className="w-4 h-4 text-[#57534E]" />} label="팀 관리" onClick={() => setOpen(false)} />
            <MenuLink href="/conti/songs" icon={<Music className="w-4 h-4 text-[#57534E]" />} label="곡 라이브러리" onClick={() => setOpen(false)} />
          </div>

          <div className="border-t border-[#E6E2D9] my-1.5" />

          <div className="px-1.5 space-y-0.5">
            <MenuLink href="/" icon={<Home className="w-4 h-4 text-[#8C877E]" />} label="Bunker 목양 홈" onClick={() => setOpen(false)} />
            <MenuLink href="/dashboard" icon={<LayoutDashboard className="w-4 h-4 text-[#57534E]" />} label="설교 대시보드" onClick={() => setOpen(false)} />
            <MenuLink href="/advanced/bible" icon={<ScrollText className="w-4 h-4 text-[#2F483B]" />} label="말씀 연구실" onClick={() => setOpen(false)} />
            <MenuLink href="/support" icon={<Heart className="w-4 h-4 text-rose-600" />} label="후원 안내" onClick={() => setOpen(false)} />
            <MenuLink href="/mypage" icon={<Settings className="w-4 h-4 text-[#8C877E]" />} label="마이페이지" onClick={() => setOpen(false)} />
          </div>

          <div className="border-t border-[#E6E2D9] my-1.5" />

          <div className="px-1.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              로그아웃
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function MenuLink({
  href,
  icon,
  label,
  onClick,
  highlight,
}: {
  href: string
  icon: React.ReactNode
  label: string
  onClick?: () => void
  highlight?: boolean
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
        highlight
          ? 'text-[#2F483B] bg-[#F4F1EA] font-semibold'
          : 'text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6]'
      }`}
    >
      {icon}
      <span className="flex-1 break-keep">{label}</span>
      <ChevronRight className="w-3.5 h-3.5 text-[#8C877E]" />
    </Link>
  )
}
