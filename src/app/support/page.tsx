'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Heart,
  ArrowRight,
  Coffee,
  Apple,
  Sparkles,
  HandHeart,
  Store,
  Copy,
  Check,
  ClipboardList,
  ExternalLink,
  ShieldCheck,
  BookOpen,
} from 'lucide-react'

const SUPPORT_PREP_BLOG_URL = 'https://blog.naver.com/heebee'

const PARTNER_STORES = [
  {
    name: '벙커 목양',
    subtitle: '굿노트 말씀 다이어리 & QT 플래너',
    desc: '17개월 올인원 하이퍼링크, 365 성경 통독, SOAP 묵상 서식 등 영적 루틴을 돕는 디지털 플래너 전문 숍.',
    image: '/main.jpg',
    alt: '벙커 목양 굿노트 말씀 다이어리 & 디지털 플래너',
    href: 'https://smartstore.naver.com/homeggmi',
    tags: ['굿노트 다이어리', '하이퍼링크 QT', '성경 통독 365'],
    icon: Sparkles,
  },
  {
    name: '거창한벙커',
    subtitle: '레터링 수제 캔커피',
    desc: '감사와 응원의 메시지를 레터링으로 담아 선물하는 수제 캔커피 스토어. 교사 감사 및 수련회 선물로 좋습니다.',
    image: '/can.jpg',
    alt: '거창한벙커 수제 레터링 캔커피',
    href: 'https://smartstore.naver.com/geochangbunker/products/4551068056',
    tags: ['교사 감사', '수련회 기념', '절기 선물'],
    icon: Coffee,
  },
  {
    name: '프레시 네이쳐',
    subtitle: '신선한 제철 과일 전문',
    desc: '국내산 제철 과일부터 엄선된 수입 과일까지 합리적인 가격으로 교회 친교 간식과 행사 다과를 준비하세요.',
    image: '/fluit.png',
    alt: '프레시 네이쳐 신선한 과일',
    href: 'https://smartstore.naver.com/roaster',
    tags: ['친교 간식', '행사 다과', '수련회'],
    icon: Apple,
  },
]

export default function SupportPage() {
  const [copied, setCopied] = useState(false)
  const [copiedCta, setCopiedCta] = useState(false)

  const copyAccount = async (set: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText('3333-07-0197297')
      set(true)
      setTimeout(() => set(false), 2500)
    } catch {}
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1A1D24] font-sans">
      {/* ════════════════════════════════════════════
          1. SINCERE MINISTRY HERO
         ════════════════════════════════════════════ */}
      <section className="pt-14 pb-12 sm:pt-20 sm:pb-16 border-b border-[#E6E0D6]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-xs sm:text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
            <span>비영리 사역 · 모든 기능 100% 영구 무료</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-[1.25] text-[#1A1D24] break-keep">
            후원 여부와 관계없이
            <br />
            <span className="text-[#B45309]">모든 사역 도구는 늘 열려 있습니다</span>
          </h1>

          <p className="text-base sm:text-[17px] text-[#525866] max-w-2xl mx-auto leading-relaxed break-keep">
            Bunker 목양은 작은 교회와 교육 부서도 비용 부담 없이 말씀 연구와 사역에 집중할 수 있도록
            만들어졌습니다. 마음이 향할 때만 자발적 후원이나 파트너 스토어로 함께해 주세요.
          </p>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <a
              href="#donate"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm sm:text-[15px] shadow-xs transition-colors break-keep"
            >
              <HandHeart className="w-4 h-4" />
              <span>후원 계좌 안내 보기</span>
            </a>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#FFFFFF] hover:bg-[#F3EFE8] text-[#1A1D24] font-semibold text-sm sm:text-[15px] border border-[#E6E0D6] transition-colors break-keep"
            >
              <Store className="w-4 h-4 text-[#525866]" />
              <span>사역 스토어 둘러보기</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          2. TRANSPARENT FREE-FOREVER MISSION
         ════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: '영구 무료 원칙',
                desc: '설교 연구, 공지문 작성, PPT 제작, 행사 관리, 매일 큐티까지 유료 결제 벽 없이 누구나 사용합니다.',
                badge: '01',
              },
              {
                title: '자발적 동역',
                desc: '정해진 금액이나 정기 결제는 없습니다. 1,000원부터 마음이 감동하시는 대로 자유롭게 함께하실 수 있습니다.',
                badge: '02',
              },
              {
                title: '투명한 운영 사용',
                desc: '전달해 주신 후원금은 서버 인프라 유지, AI 운영비, 무료 QT·템플릿 콘텐츠 제작에만 사용됩니다.',
                badge: '03',
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="bg-[#FFFFFF] rounded-2xl p-6 border border-[#E6E0D6] shadow-xs space-y-2.5"
              >
                <span className="inline-block text-xs font-bold tracking-wider text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-0.5 rounded-md">
                  원칙 {pillar.badge}
                </span>
                <h2 className="text-lg font-bold text-[#1A1D24] break-keep">{pillar.title}</h2>
                <p className="text-sm text-[#525866] leading-relaxed break-keep">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          3. DIRECT VOLUNTARY DONATION
         ════════════════════════════════════════════ */}
      <section id="donate" className="py-12 sm:py-16 bg-[#F3EFE8]/60 border-y border-[#E6E0D6]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#B45309]">
              <Heart className="w-3.5 h-3.5" />
              <span>VOLUNTARY SUPPORT</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1D24] break-keep">
              직접 마음을 전하고 싶으실 때
            </h2>
            <p className="text-sm sm:text-[15px] text-[#525866] break-keep">
              부담 없는 작은 정성 하나가 한국 교회 목회자와 교사들의 사역을 지탱합니다.
            </p>
          </div>

          <div className="bg-[#FFFFFF] rounded-3xl p-7 sm:p-10 border border-[#E6E0D6] shadow-card text-center space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#7A8190]">
                후원 계좌 · 카카오뱅크
              </p>
              <p className="text-3xl sm:text-4xl font-bold tracking-wider text-[#1A1D24] font-mono select-all">
                3333-07-0197297
              </p>
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => copyAccount(setCopied)}
                className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl font-semibold text-sm sm:text-[15px] transition-all shadow-xs ${
                  copied
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-[#D97706] hover:bg-[#B45309] text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>계좌번호가 복사되었습니다</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>계좌번호 복사하기</span>
                  </>
                )}
              </button>

              {copied && (
                <p role="status" className="text-xs font-medium text-[#15803D] break-keep">
                  클립보드에 복사되었습니다. 사용하시는 은행 앱에서 바로 붙여넣기 하실 수 있습니다.
                </p>
              )}
            </div>

            <div className="pt-6 border-t border-[#F3EFE8] grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              {[
                { label: '부담 없는 금액', desc: '1,000원부터 자유롭게' },
                { label: '투명한 사용', desc: '서버 · AI · 콘텐츠 운영' },
                { label: '정기 후원 문의', desc: 'support@churchschool.kr' },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] p-3.5">
                  <p className="text-xs font-bold text-[#1A1D24]">{item.label}</p>
                  <p className="text-xs text-[#525866] mt-0.5 break-all">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          4. ZERO-COST SUPPORT (사역 준비물 장보기)
         ════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Zero-cost prep guide card */}
          <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-8 border border-[#E6E0D6] shadow-xs space-y-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] text-xs font-semibold">
                <ClipboardList className="w-3.5 h-3.5" />
                <span>부담 없는 사역 동참</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A1D24] break-keep">
                후원금 0원으로도 Bunker 목양을 지킬 수 있습니다
              </h2>
              <p className="text-sm sm:text-[15px] text-[#525866] leading-relaxed break-keep">
                평소 교회에서 쓰시는 간식과 비품을 아래 가이드 글을 통해 장보시면, 추가 비용 없이
                판매 수수료 일부가 AI·서버 유지비로 자동 환원됩니다.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/ready"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white font-semibold text-sm transition-colors break-keep"
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>행사 준비물 체크리스트 (/ready)</span>
              </Link>
              {SUPPORT_PREP_BLOG_URL.trim() ? (
                <a
                  href={SUPPORT_PREP_BLOG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] text-[#1A1D24] font-semibold text-sm border border-[#E6E0D6] transition-colors break-keep"
                >
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#525866]" />
                  <span>사역 준비물 블로그 보기</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FAF8F4] text-[#7A8190] font-semibold text-sm border border-[#E6E0D6] opacity-50 cursor-not-allowed"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>사역 준비물 블로그 보기</span>
                </button>
              )}
            </div>

            {/* 삭제 금지: 파트너스 고지 */}
            <p className="text-xs text-[#7A8190] leading-relaxed pt-3 border-t border-[#F3EFE8] break-keep">
              쿠팡 상품 링크가 포함된 블로그 글로 연결됩니다. 해당 글에는 파트너스 고지가 표시되어 있으며, 수수료가 발생할 수 있습니다.
            </p>
          </div>

          {/* Partner Stores Compact Preview */}
          <div id="stores" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">PARTNER STORES</p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1D24] break-keep">
                  일상의 소비로 함께하는 파트너 스토어
                </h2>
                <p className="text-sm text-[#525866] break-keep">
                  일반 소비자가와 동일한 가격으로 구매하시면 수익금 일부가 운영비로 환원됩니다.
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B5BDB] hover:underline min-h-[44px] shrink-0"
              >
                <span>전체 스토어 · 가이드 보기</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PARTNER_STORES.map((store) => {
                const Icon = store.icon
                return (
                  <div
                    key={store.name}
                    className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E6E0D6] shadow-xs hover:shadow-card-hover transition-shadow flex flex-col"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#F3EFE8]">
                      <img
                        src={store.image}
                        alt={store.alt}
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] text-[#B45309] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#1A1D24] truncate">{store.name}</h3>
                          <p className="text-xs text-[#7A8190] truncate">{store.subtitle}</p>
                        </div>
                      </div>
                      <p className="text-sm text-[#525866] leading-relaxed mb-4 flex-1 break-keep">
                        {store.desc}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {store.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-medium text-[#525866] bg-[#F3EFE8] px-2.5 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <a
                        href={store.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FAF8F4] hover:bg-[#0F1629] text-[#1A1D24] hover:text-[#F8F6F1] border border-[#E6E0D6] hover:border-[#0F1629] font-semibold text-sm transition-colors mt-auto"
                      >
                        <Store className="w-4 h-4" />
                        <span>스토어 바로가기</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          5. CLOSING BANNER (Deep Ink Navy)
         ════════════════════════════════════════════ */}
      <section className="py-14 sm:py-16 bg-[#0F1629] text-[#F8F6F1]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#FDE68A] text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>한국 교회를 섬기는 무료 사역 플랫폼</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight leading-snug break-keep">
            당신의 따뜻한 관심이
            <br />
            모든 사역 도구를 계속 무료로 지켜냅니다
          </h2>
          <p className="text-sm sm:text-[15px] text-[#CBD5E1] max-w-lg mx-auto leading-relaxed break-keep">
            설교 준비 · 공지문 작성 · PPT 제작 · 행사 관리 · 매일 큐티까지 언제든 편안하게 이용해 주세요.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm transition-colors"
            >
              <span>대시보드로 가기</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => copyAccount(setCopiedCta)}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-[#F8F6F1] font-semibold text-sm border border-white/15 transition-colors"
            >
              {copiedCta ? (
                <>
                  <Check className="w-4 h-4 text-[#4ADE80]" />
                  <span>계좌번호 복사 완료</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#FDE68A]" />
                  <span>후원 계좌번호 복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
