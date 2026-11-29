'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'
import {
  Building2,
  LayoutDashboard,
  CheckSquare,
  HeartHandshake,
  Users,
  ShoppingBag,
  LogOut,
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import { useChurchContext } from '@/lib/church/useChurchContext'
import MinistrySwitcher from '@/components/dashboard/MinistrySwitcher'

const NAV_ITEMS = [
  { href: '/church', label: '소개', icon: Building2, exact: true },
  { href: '/church/dashboard', label: '대시보드', icon: LayoutDashboard },
  { href: '/church/attendance', label: '주일 출결', icon: CheckSquare },
  { href: '/church/visitation', label: '심방 비서', icon: HeartHandshake },
  { href: '/church/members', label: '교인 명부', icon: Users },
  { href: '/church/store', label: '사역 스토어', icon: ShoppingBag },
]

export default function ChurchLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { user, signOut } = useAuth()
  const { church } = useChurchContext()

  const isNavActive = (href: string, exact?: boolean) => {
    if (!pathname) return false
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[#F7F7F5] text-[#0F172A] overflow-y-auto antialiased">
      {/* Dedicated B2B Church Ministry Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5E4DF] shrink-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/church" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-[#0F172A] flex items-center justify-center text-white">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="hidden sm:flex items-baseline gap-1.5">
                <span className="text-[15px] font-bold tracking-tight text-[#0F172A]">
                  목양 데스크
                </span>
                <span className="hidden lg:inline text-[11px] font-medium text-[#64748B] uppercase tracking-wider">
                  Church SaaS
                </span>
              </div>
            </Link>

            <span className="hidden sm:block w-px h-5 bg-[#E5E4DF]" aria-hidden="true" />
            <MinistrySwitcher variant="light" compact />

            <nav className="hidden lg:flex items-center gap-1 ml-2" aria-label="교회 사역 메뉴">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const active = isNavActive(item.href, item.exact)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F0EC]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {church && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F1F0EC] border border-[#E5E4DF] text-xs font-medium text-[#1E293B]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F172A]" />
                {church.name}
              </span>
            )}
            {user ? (
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            ) : (
              <Link
                href="/login?redirect=/church/onboarding"
                className="inline-flex items-center px-3.5 py-1.5 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
              >
                로그인
              </Link>
            )}
          </div>
        </div>

        {/* Mobile & Tablet sub-navigation */}
        <nav
          className="lg:hidden flex items-center gap-1 px-3 py-2 border-t border-[#E5E4DF] bg-[#F7F7F5] overflow-x-auto"
          aria-label="모바일 교회 사역 메뉴"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = isNavActive(item.href, item.exact)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white border border-[#E5E4DF] text-[#475569]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  )
}
