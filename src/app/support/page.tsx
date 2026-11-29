'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Copy, Check, ExternalLink } from 'lucide-react'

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
  },
  {
    name: '거창한벙커',
    subtitle: '레터링 수제 캔커피',
    desc: '감사와 응원의 메시지를 레터링으로 담아 선물하는 수제 캔커피 스토어. 교사 감사 및 수련회 선물로 좋습니다.',
    image: '/can.jpg',
    alt: '거창한벙커 수제 레터링 캔커피',
    href: 'https://smartstore.naver.com/geochangbunker/products/4551068056',
    tags: ['교사 감사', '수련회 기념', '절기 선물'],
  },
  {
    name: '프레시 네이쳐',
    subtitle: '신선한 제철 과일 전문',
    desc: '국내산 제철 과일부터 엄선된 수입 과일까지 합리적인 가격으로 교회 친교 간식과 행사 다과를 준비하세요.',
    image: '/fluit.png',
    alt: '프레시 네이쳐 신선한 과일',
    href: 'https://smartstore.naver.com/roaster',
    tags: ['친교 간식', '행사 다과', '수련회'],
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
    <div id="main-content" className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      {/* ════════════════════════════════════════════
          1. EDITORIAL SUPPORT HERO
         ════════════════════════════════════════════ */}
      <section className="pt-16 pb-14 sm:pt-24 sm:pb-20 border-b border-[#E6E2D9]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6">
          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            NON-PROFIT MINISTRY · 100% 영구 무료
          </p>

          <h1 className="font-editorial text-[2rem] sm:text-[2.75rem] lg:text-[3.1rem] font-medium tracking-[-0.025em] leading-[1.28] text-[#161614]">
            후원 여부와 관계없이
            <br />
            모든 사역 도구는 늘 열려 있습니다
          </h1>

          <p className="text-[15.5px] sm:text-[17px] text-[#57534E] max-w-2xl mx-auto leading-[1.8]">
            Bunker 목양은 작은 교회와 교육 부서도 비용 부담 없이 말씀 연구와 사역에 집중할 수 있도록
            만들어졌습니다. 마음이 향할 때만 자발적 후원이나 파트너 스토어로 함께해 주세요.
          </p>

          <div className="pt-2 flex flex-wrap justify-center items-center gap-5">
            <a
              href="#donate"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-[14.5px] transition-colors"
            >
              <span>후원 계좌 안내 보기</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/shop"
              className="inline-flex items-center min-h-[44px] text-[14.5px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors"
            >
              사역 스토어 둘러보기 →
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          2. ARCHITECTURAL 3 PILLARS
         ════════════════════════════════════════════ */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-y border-[#E6E2D9] py-10">
            {[
              {
                badge: '01',
                title: '영구 무료 원칙',
                desc: '설교 연구, 공지문 작성, PPT 제작, 행사 관리, 매일 큐티까지 유료 결제 벽 없이 누구나 사용합니다.',
              },
              {
                badge: '02',
                title: '자발적 동역',
                desc: '정해진 금액이나 정기 결제는 없습니다. 1,000원부터 마음이 감동하시는 대로 자유롭게 함께하실 수 있습니다.',
              },
              {
                badge: '03',
                title: '투명한 운영 사용',
                desc: '전달해 주신 후원금은 서버 인프라 유지, AI 운영비, 무료 QT·템플릿 콘텐츠 제작에만 사용됩니다.',
              },
            ].map((pillar) => (
              <div key={pillar.title} className="space-y-2.5">
                <span className="font-editorial text-[13.5px] text-[#8C877E]">{pillar.badge}</span>
                <h2 className="font-editorial text-[1.25rem] font-semibold text-[#161614]">
                  {pillar.title}
                </h2>
                <p className="text-[14.5px] text-[#57534E] leading-[1.75]">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          3. DIRECT VOLUNTARY DONATION
         ════════════════════════════════════════════ */}
      <section id="donate" className="py-16 sm:py-20 bg-[#F4F1EA] border-y border-[#E6E2D9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="text-center space-y-2.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              VOLUNTARY SUPPORT
            </p>
            <h2 className="font-editorial text-[1.65rem] sm:text-[2.1rem] font-medium text-[#161614]">
              직접 마음을 전하고 싶으실 때
            </h2>
            <p className="text-[15px] text-[#57534E]">
              부담 없는 작은 정성 하나가 한국 교회 목회자와 교사들의 사역을 지탱합니다.
            </p>
          </div>

          <div className="bg-white rounded-md p-7 sm:p-10 border border-[#E6E2D9] shadow-[0_6px_24px_rgba(22,22,20,0.04)] text-center space-y-6">
            <div className="space-y-1.5">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#8C877E]">
                후원 계좌 · 카카오뱅크
              </p>
              <p className="text-3xl sm:text-4xl font-semibold tracking-wider text-[#161614] font-mono select-all">
                3333-07-0197297
              </p>
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => copyAccount(setCopied)}
                className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-md font-medium text-[14.5px] transition-colors ${
                  copied
                    ? 'bg-[#2F483B] text-white'
                    : 'bg-[#161614] hover:bg-[#2C2C28] text-white'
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
                <p role="status" className="text-xs font-medium text-[#2F483B]">
                  클립보드에 복사되었습니다. 사용하시는 은행 앱에서 바로 붙여넣기 하실 수 있습니다.
                </p>
              )}
            </div>

            <div className="pt-6 border-t border-[#E6E2D9] grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              {[
                { label: '부담 없는 금액', desc: '1,000원부터 자유롭게' },
                { label: '투명한 사용', desc: '서버 · AI · 콘텐츠 운영' },
                { label: '정기 후원 문의', desc: 'support@churchschool.kr' },
              ].map((item) => (
                <div key={item.label} className="rounded-md bg-[#FAF9F6] border border-[#E6E2D9] p-4">
                  <p className="text-xs font-semibold text-[#161614]">{item.label}</p>
                  <p className="text-xs text-[#57534E] mt-0.5 break-all">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          4. ZERO-COST SUPPORT & PARTNER STORES
         ════════════════════════════════════════════ */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="bg-[#FAF9F6] rounded-md p-7 sm:p-10 border border-[#E6E2D9] space-y-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                ZERO-COST SUPPORT
              </p>
              <h2 className="font-editorial text-[1.45rem] sm:text-[1.75rem] font-medium text-[#161614]">
                후원금 0원으로도 Bunker 목양을 지킬 수 있습니다
              </h2>
              <p className="text-[14.5px] text-[#57534E] leading-relaxed">
                평소 교회에서 쓰시는 간식과 비품을 아래 가이드 글을 통해 장보시면, 추가 비용 없이
                판매 수수료 일부가 AI·서버 유지비로 자동 환원됩니다.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/ready"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-sm transition-colors"
              >
                <span>행사 준비물 체크리스트 (/ready)</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>

              {SUPPORT_PREP_BLOG_URL.trim() ? (
                <a
                  href={SUPPORT_PREP_BLOG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] font-medium text-sm border border-[#E6E2D9] transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#57534E]" />
                  <span>사역 준비물 블로그 보기</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-white text-[#8C877E] font-medium text-sm border border-[#E6E2D9] opacity-50 cursor-not-allowed"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>사역 준비물 블로그 보기</span>
                </button>
              )}
            </div>

            {/* 삭제 금지: 파트너스 고지 */}
            <p className="text-xs text-[#8C877E] leading-relaxed pt-4 border-t border-[#E6E2D9]">
              쿠팡 상품 링크가 포함된 블로그 글로 연결됩니다. 해당 글에는 파트너스 고지가 표시되어 있으며, 수수료가 발생할 수 있습니다.
            </p>
          </div>

          <div id="stores" className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-5">
              <div className="space-y-1.5">
                <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                  PARTNER STORES
                </p>
                <h2 className="font-editorial text-[1.6rem] sm:text-[2rem] font-medium text-[#161614]">
                  일상의 소비로 함께하는 파트너 스토어
                </h2>
                <p className="text-[14.5px] text-[#57534E]">
                  일반 소비자가와 동일한 가격으로 구매하시면 수익금 일부가 운영비로 환원됩니다.
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] min-h-[40px] shrink-0"
              >
                <span>전체 스토어 · 가이드 보기</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {PARTNER_STORES.map((store) => (
                <article
                  key={store.name}
                  className="bg-white rounded-md overflow-hidden border border-[#E6E2D9] flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F4F1EA]">
                    <img
                      src={store.image}
                      alt={store.alt}
                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="mb-3">
                      <h3 className="font-editorial text-[1.15rem] font-semibold text-[#161614] truncate">
                        {store.name}
                      </h3>
                      <p className="text-xs text-[#8C877E] truncate mt-0.5">{store.subtitle}</p>
                    </div>
                    <p className="text-[14px] text-[#57534E] leading-[1.7] mb-5 flex-1">
                      {store.desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {store.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-medium text-[#57534E] bg-[#FAF9F6] border border-[#E6E2D9] px-2.5 py-0.5 rounded-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      href={store.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-md bg-[#FAF9F6] hover:bg-[#161614] text-[#161614] hover:text-white border border-[#E6E2D9] hover:border-[#161614] font-medium text-sm transition-colors mt-auto"
                    >
                      <span>스토어 바로가기</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          5. CLOSING BANNER (Quiet Editorial Stone)
         ════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-[#F4F1EA] border-t border-[#E6E2D9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            FREE FOR EVERY CHURCH
          </p>
          <h2 className="font-editorial text-[1.6rem] sm:text-[2.1rem] font-medium tracking-[-0.02em] leading-snug text-[#161614]">
            당신의 따뜻한 관심이
            <br />
            모든 사역 도구를 계속 무료로 지켜냅니다
          </h2>
          <p className="text-[15px] text-[#57534E] max-w-lg mx-auto leading-relaxed">
            설교 준비 · 공지문 작성 · PPT 제작 · 행사 관리 · 매일 큐티까지 언제든 편안하게 이용해 주세요.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-sm transition-colors"
            >
              <span>대시보드로 가기</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => copyAccount(setCopiedCta)}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-white hover:bg-[#FAF9F6] text-[#161614] font-medium text-sm border border-[#E6E2D9] transition-colors"
            >
              {copiedCta ? (
                <>
                  <Check className="w-4 h-4 text-[#2F483B]" />
                  <span>계좌번호 복사 완료</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#57534E]" />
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
