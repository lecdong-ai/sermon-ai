import Link from 'next/link'
import { Noto_Serif_KR } from 'next/font/google'
import { ArrowLeft, BookOpen } from 'lucide-react'
import './../globals-qt.css'
import { Container } from '@/components/layout/Container'

const notoSerif = Noto_Serif_KR({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-noto-serif-kr',
  display: 'swap',
})

export const metadata = {
  title: {
    default: '큐티 아카이브 | 매일의 묵상을 위한 작은 서재',
    template: '%s | 큐티 아카이브',
  },
  description: '무료 큐티 자료와 콘텐츠를 모은 아카이브.',
}

const QT_SUB_NAV = [
  { id: 'qt-list', label: '큐티 자료', href: '/qt' },
  { id: 'qt-published', label: 'QT 모음집', href: '/qt/published' },
  { id: 'qt-templates', label: '노션 템플릿', href: '/qt/templates' },
  { id: 'qt-shop', label: '사역 스토어', href: '/shop' },
  { id: 'qt-about', label: '소개', href: '/qt/about' },
] as const

export default function QtLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`qt-archive min-h-screen flex flex-col bg-[#FAF8F4] text-[#1A1D24] ${notoSerif.variable}`}
    >
      {/* Clean QT Archive Sub-Navigation Bar (non-overlapping with global SiteHeader) */}
      <div className="bg-[#FAF8F4]/95 border-b border-[#E6E0D6]">
        <Container className="py-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4">
            {/* Left: Clear return to Bunker 목양 main hub + QT Archive breadcrumb */}
            <div className="flex items-center gap-2 text-sm min-w-0">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 rounded-lg text-[#525866] hover:text-[#1A1D24] hover:bg-[#F3EFE8] font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Bunker 목양 홈</span>
              </Link>
              <span className="text-[#CFC6B8] select-none" aria-hidden="true">
                /
              </span>
              <Link
                href="/qt"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 rounded-lg font-serif font-semibold text-[#1A1D24] hover:text-[#B45309] transition-colors whitespace-nowrap truncate"
              >
                <BookOpen className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>큐티 아카이브</span>
              </Link>
            </div>

            {/* Right: Horizontally scrollable QT section links on mobile */}
            <nav
              aria-label="큐티 아카이브 섹션 메뉴"
              className="flex items-center gap-1 overflow-x-auto scrollbar-hide -mx-2 px-2 sm:mx-0 sm:px-0"
            >
              {QT_SUB_NAV.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="inline-flex items-center min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium text-[#525866] hover:text-[#1A1D24] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </Container>
      </div>

      <main className="flex-1">{children}</main>

      {/* Compact, non-redundant QT Archive utility footer */}
      <footer className="border-t border-[#E6E0D6] bg-[#F3EFE8]/60 mt-12">
        <Container className="py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div className="space-y-1">
              <p className="font-serif text-base font-semibold text-[#1A1D24] break-keep">
                매일의 묵상을 위한 작은 서재 · 큐티 아카이브
              </p>
              <p className="text-xs text-[#525866] break-keep">
                모든 큐티 자료와 노션 템플릿은 한국 교회를 위해 100% 무료로 제공됩니다.
              </p>
            </div>

            <nav
              aria-label="큐티 아카이브 하단 링크"
              className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 text-xs font-medium text-[#525866]"
            >
              <Link
                href="/"
                className="inline-flex items-center min-h-[44px] px-3 hover:text-[#1A1D24] transition-colors"
              >
                Bunker 목양 홈
              </Link>
              <Link
                href="/qt/published"
                className="inline-flex items-center min-h-[44px] px-3 hover:text-[#1A1D24] transition-colors"
              >
                QT 모음집
              </Link>
              <Link
                href="/qt/templates"
                className="inline-flex items-center min-h-[44px] px-3 hover:text-[#1A1D24] transition-colors"
              >
                노션 템플릿
              </Link>
              <Link
                href="/support"
                className="inline-flex items-center min-h-[44px] px-3 hover:text-[#1A1D24] transition-colors"
              >
                자발적 후원
              </Link>
              <Link
                href="/qt/admin"
                className="inline-flex items-center min-h-[44px] px-3 text-[#7A8190] hover:text-[#1A1D24] transition-colors"
              >
                관리자
              </Link>
            </nav>
          </div>
        </Container>
      </footer>
    </div>
  )
}
