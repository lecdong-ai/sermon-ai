import Link from 'next/link'
import { Noto_Serif_KR } from 'next/font/google'
import './../globals-qt.css'
import { QtSubNav } from '@/components/qt/QtSubNav'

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

const QT_FOOTER_LINKS = [
  { id: 'footer-home', label: 'Bunker 목양 홈', href: '/' },
  { id: 'footer-all', label: '전체 큐티', href: '/qt' },
  { id: 'footer-published', label: '발행 큐티', href: '/qt/published' },
  { id: 'footer-templates', label: '노션 템플릿', href: '/qt/templates' },
  { id: 'footer-shop', label: '스토어', href: '/qt/shop' },
  { id: 'footer-support', label: '자발적 후원', href: '/support' },
  { id: 'footer-admin', label: '관리자', href: '/qt/admin' },
] as const

export default function QtLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`qt-archive min-h-screen flex flex-col bg-[#FAF9F6] text-[#161614] break-keep ${notoSerif.variable}`}
    >
      <QtSubNav />

      <main className="flex-1">{children}</main>

      <footer
        aria-label="큐티 아카이브 하단 안내"
        className="border-t border-[#E6E2D9] bg-[#F4F1EA] text-[#57534E] mt-16 print:hidden"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="font-editorial text-[16.5px] font-semibold text-[#161614] tracking-[-0.015em] break-keep">
                매일의 묵상을 위한 작은 서재 · 큐티 아카이브
              </p>
              <p className="text-[13px] text-[#57534E] break-keep">
                모든 큐티 자료와 노션 템플릿은 한국 교회를 위해 100% 무료로 제공됩니다.
              </p>
            </div>

            <nav
              aria-label="큐티 아카이브 하단 링크"
              className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] font-medium text-[#57534E]"
            >
              {QT_FOOTER_LINKS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`inline-flex items-center min-h-[40px] transition-colors whitespace-nowrap ${
                    item.id === 'footer-admin'
                      ? 'text-[#8C877E] hover:text-[#161614]'
                      : 'hover:text-[#161614]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </div>
  )
}
