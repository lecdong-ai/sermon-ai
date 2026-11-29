'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Cross, Heart } from 'lucide-react'
import { useShowSiteFooter } from './SiteHeader'

const SERVICE_LINKS = [
  { label: '설교 연구', href: '/workspace' },
  { label: '설교 대시보드', href: '/dashboard' },
  { label: '말씀 연구실', href: '/advanced/bible' },
  { label: '예배 콘티', href: '/conti' },
  { label: '교회학교', href: '/school' },
  { label: '매일 큐티', href: '/qt' },
  { label: '세컨드 브레인', href: '/notion' },
  { label: '스토어', href: '/shop' },
]

const INFO_LINKS = [
  { label: '후원 안내', href: '/support' },
  { label: '마이페이지', href: '/mypage' },
  { label: '이용약관', href: '/terms' },
  { label: '개인정보처리방침', href: '/privacy' },
]

export function Footer() {
  const showFooter = useShowSiteFooter()
  const pathname = usePathname() || '/'
  if (!showFooter) return null

  const isDark = pathname === '/'
  const year = new Date().getFullYear()

  return (
    <footer
      aria-label="사이트 하단 안내"
      className={`border-t transition-colors ${
        isDark
          ? 'bg-[#080C18] border-white/[0.08] text-[#C6CFDD]'
          : 'bg-[#F3EFE8]/75 border-[#E6E0D6] text-[#525866]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* 브랜드 & 사역 철학 */}
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2"
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isDark
                    ? 'bg-[#F5B942]/15 border border-[#F5B942]/30 text-[#F5B942]'
                    : 'bg-[#0F1629] text-[#F5B942]'
                }`}
              >
                <Cross className="w-4 h-4" aria-hidden="true" />
              </div>
              <span
                className={`text-[17px] font-bold tracking-tight ${
                  isDark ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'
                }`}
              >
                Bunker 목양
              </span>
            </Link>

            <p
              className={`text-[14px] leading-relaxed max-w-sm break-keep ${
                isDark ? 'text-slate-400' : 'text-[#525866]'
              }`}
            >
              말씀을 연구하고 영혼을 돌보는 본질에만 온전히 집중하실 수 있도록,
              한국 교회와 사역자를 위해 만든 통합 목회 도구입니다.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${
                  isDark
                    ? 'bg-emerald-500/15 text-[#34D399] border border-emerald-500/20'
                    : 'bg-emerald-50 text-[#16A34A] border border-emerald-200/80'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                비영리 무료 사역 플랫폼
              </span>
              <Link
                href="/support"
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold transition-colors ${
                  isDark
                    ? 'bg-[#F5B942]/15 text-[#F5B942] border border-[#F5B942]/25 hover:bg-[#F5B942]/20'
                    : 'bg-amber-50 text-[#B45309] border border-amber-200/80 hover:bg-amber-100/80'
                }`}
              >
                <Heart className="w-3 h-3" aria-hidden="true" />
                사역 동참 · 후원하기
              </Link>
            </div>
          </div>

          {/* 핵심 사역 도구 링크 */}
          <div className="md:col-span-4 space-y-3.5">
            <h3
              className={`text-[12.5px] font-bold tracking-wider uppercase ${
                isDark ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'
              }`}
            >
              사역 도구
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {SERVICE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-block py-0.5 text-[14px] transition-colors break-keep ${
                      isDark
                        ? 'text-slate-400 hover:text-[#F8F6F1]'
                        : 'text-[#525866] hover:text-[#1A1D24]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 안내 및 정책 */}
          <div className="md:col-span-3 space-y-3.5">
            <h3
              className={`text-[12.5px] font-bold tracking-wider uppercase ${
                isDark ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'
              }`}
            >
              안내 및 정책
            </h3>
            <ul className="space-y-2.5">
              {INFO_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-block py-0.5 text-[14px] transition-colors break-keep ${
                      isDark
                        ? 'text-slate-400 hover:text-[#F8F6F1]'
                        : 'text-[#525866] hover:text-[#1A1D24]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 하단 저작권 라인 */}
        <div
          className={`mt-10 pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] ${
            isDark ? 'border-white/[0.08] text-slate-500' : 'border-[#E6E0D6] text-[#7A8190]'
          }`}
        >
          <p className="break-keep">
            &copy; {year} Bunker 목양. 목회의 모든 순간을 조용히 돕습니다.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/terms"
              className={`transition-colors ${
                isDark ? 'hover:text-slate-300' : 'hover:text-[#1A1D24]'
              }`}
            >
              이용약관
            </Link>
            <Link
              href="/privacy"
              className={`transition-colors ${
                isDark ? 'hover:text-slate-300' : 'hover:text-[#1A1D24]'
              }`}
            >
              개인정보처리방침
            </Link>
            <Link
              href="/support"
              className={`transition-colors ${
                isDark ? 'hover:text-[#F5B942]' : 'hover:text-[#B45309]'
              }`}
            >
              후원하기
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
