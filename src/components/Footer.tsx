'use client'

import Link from 'next/link'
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
  { label: '노션 템플릿', href: '/qt/templates' },
  { label: '마이페이지', href: '/mypage' },
  { label: '이용약관', href: '/terms' },
  { label: '개인정보처리방침', href: '/privacy' },
]

export function Footer() {
  const showFooter = useShowSiteFooter()
  if (!showFooter) return null

  const year = new Date().getFullYear()

  return (
    <footer
      aria-label="사이트 하단 안내"
      className="bg-[#F4F1EA] border-t border-[#E6E2D9] text-[#57534E]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* 브랜드 & 사역 철학 */}
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-block rounded-sm focus-visible:outline-none"
            >
              <span className="font-editorial text-[19px] font-semibold tracking-[-0.02em] text-[#161614]">
                Bunker 목양
              </span>
            </Link>

            <p className="text-[14px] leading-relaxed max-w-sm text-[#57534E] break-keep">
              말씀을 연구하고 영혼을 돌보는 본질에만 온전히 마음을 쏟으실 수 있도록,
              한국 교회와 사역자를 위해 만든 비영리 통합 목회 도구입니다.
            </p>

            <div className="pt-1">
              <Link
                href="/support"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors"
              >
                <span>사역 후원에 함께하기</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* 핵심 사역 도구 링크 */}
          <div className="md:col-span-4 space-y-3.5">
            <h3 className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
              MINISTRY TOOLS
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {SERVICE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-[14px] text-[#57534E] hover:text-[#161614] transition-colors break-keep"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 안내 및 정책 */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
              INFORMATION
            </h3>
            <ul className="space-y-2.5">
              {INFO_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-[14px] text-[#57534E] hover:text-[#161614] transition-colors break-keep"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 하단 저작권 라인 */}
        <div className="mt-12 pt-6 border-t border-[#E6E2D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] text-[#8C877E]">
          <p className="break-keep">
            &copy; {year} Bunker 목양 · 한국 교회를 위한 비영리 사역 연구실
          </p>
          <div className="flex items-center gap-5">
            <Link href="/terms" className="hover:text-[#161614] transition-colors">
              이용약관
            </Link>
            <Link href="/privacy" className="hover:text-[#161614] transition-colors">
              개인정보처리방침
            </Link>
            <Link href="/support" className="hover:text-[#161614] transition-colors">
              후원 안내
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
