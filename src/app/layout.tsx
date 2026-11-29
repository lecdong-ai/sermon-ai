import type { Metadata, Viewport } from 'next'
import { Noto_Sans_KR, Outfit } from 'next/font/google'
import Script from 'next/script'
import { Suspense } from 'react'
import './globals.css'
import SiteHeader from '@/components/SiteHeader'
import MainWrapper from '@/components/MainWrapper'
import Footer from '@/components/Footer'
import MessageButton from '@/components/MessageButton'
import VisitorTracker from '@/components/VisitorTracker'
import { AuthProvider } from '@/components/AuthProvider'
import HydrationGuard from '@/components/HydrationGuard'

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  display: 'swap',
  variable: '--font-noto-sans-kr',
  preload: true,
  fallback: ['system-ui', '-apple-system', 'sans-serif'],
})

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  display: 'swap',
  variable: '--font-outfit',
  preload: true,
  fallback: ['system-ui', '-apple-system', 'sans-serif'],
})

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF8F4' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1020' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL('https://bunker.ai.kr'),
  title: {
    default: 'Bunker 목양 - 목회의 모든 순간을 잇다',
    template: '%s | Bunker 목양',
  },
  description: '설교 준비, 공지문 작성, 행사 운영까지 — 목회의 모든 순간을 함께합니다.',
  keywords: ['설교', '목회', '교회학교', '공지문', '카드뉴스', 'PPT', '행사 관리'],
  openGraph: {
    title: 'Bunker 목양 - 목회의 모든 순간을 잇다',
    description: '설교 준비, 공지문 작성, 행사 운영까지 — 목회의 모든 순간을 함께합니다.',
    url: 'https://bunker.ai.kr',
    siteName: 'Bunker 목양',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bunker 목양 - AI 기반 설교 도우미',
    description: '설교 원고를 업로드하면 AI가 요약, 소그룹 나눔, 카드뉴스 등을 자동 생성합니다.',
    images: '/og-image.png',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1A1D24] antialiased">
        <HydrationGuard>
          <AuthProvider>
            <Suspense fallback={null}>
              <SiteHeader />
              <MainWrapper>{children}</MainWrapper>
              <Footer />
              <MessageButton />
              <VisitorTracker />
            </Suspense>
            {process.env.NEXT_PUBLIC_KAKAO_KEY ? (
              <Script
                src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js"
                strategy="afterInteractive"
                crossOrigin="anonymous"
                onLoad={() => {
                  if (typeof window !== 'undefined' && typeof (window as any).Kakao !== 'undefined' && !(window as any).Kakao.isInitialized()) {
                    (window as any).Kakao.init(process.env.NEXT_PUBLIC_KAKAO_KEY!)
                  }
                }}
              />
            ) : null}
          </AuthProvider>
        </HydrationGuard>
      </body>
    </html>
  )
}
