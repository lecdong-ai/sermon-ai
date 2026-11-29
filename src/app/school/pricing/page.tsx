'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Copy,
  Check,
  Plus,
  Minus,
  ExternalLink,
  Share2,
} from 'lucide-react'

const FEATURES = [
  '공지문 작성기 4가지 시안 무제한 생성 & 실시간 편집',
  '교회학교 행사 관리 및 모바일 참가 신청서 링크 생성',
  '참가 신청자 관리, QR 출석 체크인 및 CSV 데이터 내보내기',
  'PPT 스튜디오 무제한 사용 & 프레젠테이션 템플릿',
  '모든 사역 서식 & 디자인 템플릿 영구 무료 라이선스',
  '개인정보 수집 동의 & 사진/영상 촬영 동의 자동화',
  '생성 이력 보관함 저장 및 즐겨찾기 조건 조합 기능',
]

const PARTNER_STORES = [
  {
    name: '벙커 목양',
    subtitle: '굿노트 말씀 다이어리 & QT 플래너',
    desc: '말씀과 일상을 하나로 잇다. 17개월 올인원 하이퍼링크, 성경 통독 365, SOAP 묵상 서식 등 크리스천의 영적 루틴을 돕는 디지털 플래너 전문 숍.',
    image: '/main.jpg',
    alt: '벙커 목양 굿노트 말씀 다이어리 & 디지털 플래너',
    href: 'https://smartstore.naver.com/homeggmi',
    tags: ['굿노트 다이어리', '하이퍼링크 QT', '성경 통독 365', 'SOAP 묵상'],
  },
  {
    name: '거창한벙커',
    subtitle: '감사의 마음을 담는 수제 레터링 캔커피',
    desc: '선생님 위로회, 수련회 참가자 선물, 절기 및 교회 행사용으로 맞춤 문구를 캔에 새겨드립니다. 하나하나 정성스럽게 수작업 제작됩니다.',
    image: '/can.jpg',
    alt: '거창한벙커 수제 레터링 캔커피',
    href: 'https://smartstore.naver.com/geochangbunker/products/4551068056',
    tags: ['교사 감사선물', '수련회 기념', '행사 다과', '맞춤 레터링'],
  },
  {
    name: '프레시 네이쳐',
    subtitle: '엄선된 국내산 및 수입 제철 과일 스토어',
    desc: '국내산 제철 과일부터 수입 과일까지 산지 직송의 신선함으로 전달합니다. 교회 친교 모임, 부서 행사, 선생님 선물용 과일 다과를 준비해 보세요.',
    image: '/fluit.png',
    alt: '프레시 네이쳐 신선 과일',
    href: 'https://smartstore.naver.com/roaster',
    tags: ['부서 친교간식', '행사 다과', '제철 과일', '선물세트'],
  },
]

const FAQS = [
  {
    q: '정말 모든 기능이 100% 영구 무료인가요?',
    a: '네, 그렇습니다. 교회학교 솔루션의 모든 기능(공지문 작성, PPT 스튜디오, 행사 관리, 서식 다운로드 등)은 숨겨진 비용이나 유료 구독 결제 없이 영구 무료로 이용하실 수 있습니다.',
  },
  {
    q: '스토어에서 구매하면 어떻게 후원이 되나요?',
    a: '파트너 스토어(벙커 목양, 거창한벙커, 프레시 네이쳐)에서 교사 감사 선물이나 행사 다과를 구매하시면, 판매 수익금의 일부가 서버 인프라 유지비 및 AI 운영비로 자동 환원됩니다. 별도의 기부 절차 없이 일상적인 쇼핑으로 사역을 후원하실 수 있습니다.',
  },
  {
    q: '직접 계좌 후원도 가능한가요?',
    a: '네. 마음이 닿으시는 대로 1,000원부터 자유롭게 자발적 후원이 가능합니다. 보내주신 소중한 후원금은 서버 운용, AI API 비용, 신규 사역 콘텐츠 개발에 투명하게 사용됩니다.',
  },
  {
    q: '제공되는 서식과 문안을 수정해서 사용해도 저작권 문제가 없나요?',
    a: '네, 솔루션에서 제공하는 모든 공지문, PPT, 행사 안내는 교회 내부 인쇄 배포, 부서 카카오톡 전송, 주보 수록용 라이선스가 기본 포함되어 있습니다. 자유롭게 수정하여 사용하셔도 됩니다.',
  },
]

export default function PricingPage() {
  const [copiedAccount, setCopiedAccount] = useState(false)
  const [copiedShare, setCopiedShare] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText('3333-07-0197297')
      setCopiedAccount(true)
      setTimeout(() => setCopiedAccount(false), 2500)
    } catch {
      alert('계좌번호: 카카오뱅크 3333-07-0197297')
    }
  }

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedShare(true)
      setTimeout(() => setCopiedShare(false), 2500)
    } catch {}
  }

  return (
    <div id="main-content" className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      {/* ════════════════════════════════════════════
          1. HERO SECTION
         ════════════════════════════════════════════ */}
      <section className="pt-16 pb-14 sm:pt-24 sm:pb-20 border-b border-[#E6E2D9]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6">
          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            CHURCH SCHOOL SUPPORT · 100% 영구 무료
          </p>

          <h1 className="font-editorial text-[2rem] sm:text-[2.75rem] lg:text-[3.1rem] font-medium tracking-[-0.025em] leading-[1.28] text-[#161614]">
            모든 기능 100% 영구 무료,
            <br />
            사역을 이어가는 따뜻한 동행
          </h1>

          <p className="text-[15.5px] sm:text-[17px] text-[#57534E] max-w-2xl mx-auto leading-[1.8]">
            교회학교 목회자와 선생님들의 사역 부담을 덜어드리기 위해 모든 기능을 무료로 제공합니다.
            여러분의 파트너 스토어 이용과 자발적 후원이 이 사역을 지속시킵니다.
          </p>

          <div className="pt-2 flex flex-wrap justify-center items-center gap-4">
            <a
              href="#stores"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-[14.5px] transition-colors"
            >
              <span>파트너 스토어 보기</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyAccount}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[#161614] font-medium text-[14.5px] transition-colors"
            >
              {copiedAccount ? (
                <>
                  <Check className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                  <span>계좌번호가 복사되었습니다</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>후원 계좌번호 복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          2. FREE PLAN SUMMARY
         ════════════════════════════════════════════ */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-2.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              ALWAYS FREE PLAN
            </p>
            <h2 className="font-editorial text-[1.65rem] sm:text-[2.1rem] font-medium text-[#161614]">
              구독료 걱정 없이 마음껏 사용하세요
            </h2>
            <p className="text-[14.5px] text-[#57534E]">
              현장 사역에 꼭 필요한 7가지 핵심 기능을 제한 없이 영구 무료로 제공합니다.
            </p>
          </div>

          <div className="bg-[#FAF9F6] rounded-md p-7 sm:p-10 border border-[#E6E2D9]">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-5 border-b md:border-b-0 md:border-r border-[#E6E2D9] pb-6 md:pb-0 md:pr-8">
                <p className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#2F483B]">
                  목회자 &amp; 교사 전용
                </p>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-editorial text-[3rem] font-semibold text-[#161614] tracking-tight leading-none">
                      ₩0
                    </span>
                    <span className="text-[14px] text-[#57534E]">/ 평생 무료</span>
                  </div>
                  <p className="text-[13px] text-[#2F483B] mt-2">
                    별도의 카드 등록이나 기간 제한 없음
                  </p>
                </div>

                <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                  다음 세대 신앙 교육을 위해 헌신하시는 사역자분들의 재정 부담을 덜어드리기 위해
                  동역자분들의 자발적 후원으로 운영됩니다.
                </p>

                <Link
                  href="/school"
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-5 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                >
                  <span>교회학교 시작하기</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="md:col-span-7 space-y-3">
                <p className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E] mb-3">
                  포함된 전체 기능
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                  {FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="py-3 flex items-start gap-3 text-[14px] text-[#161614] leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#2F483B] shrink-0 mt-1" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          3. PARTNER STORES
         ════════════════════════════════════════════ */}
      <section id="stores" className="py-16 sm:py-20 bg-[#F4F1EA] border-y border-[#E6E2D9]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              PARTNER STORES
            </p>
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
              일상의 준비물이 사역의 후원이 됩니다
            </h2>
            <p className="text-[15px] text-[#57534E] leading-relaxed">
              교회 행사, 수련회, 선생님 감사 선물, 다과 구매 시 파트너 스토어를 이용해 보세요.
              판매 수익금의 일부가 서비스 운영비로 환원됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PARTNER_STORES.map((store) => (
              <article
                key={store.name}
                className="bg-white rounded-md border border-[#E6E2D9] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#F4F1EA] border-b border-[#E6E2D9]">
                    <img
                      src={store.image}
                      alt={store.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div>
                      <h3 className="font-editorial text-[1.25rem] font-semibold text-[#161614]">
                        {store.name}
                      </h3>
                      <p className="text-[12.5px] text-[#8C877E] mt-0.5">{store.subtitle}</p>
                    </div>
                    <p className="text-[14px] text-[#57534E] leading-relaxed">{store.desc}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {store.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11.5px] text-[#57534E] bg-[#FAF9F6] border border-[#E6E2D9] px-2.5 py-0.5 rounded-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <a
                    href={store.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
                  >
                    <span>스토어에서 보기</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          4. DIRECT DONATION
         ════════════════════════════════════════════ */}
      <section id="donate" className="py-16 sm:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="text-center space-y-2.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              VOLUNTARY SUPPORT
            </p>
            <h2 className="font-editorial text-[1.65rem] sm:text-[2.1rem] font-medium text-[#161614]">
              직접 따뜻한 마음을 전하고 싶으실 때
            </h2>
            <p className="text-[15px] text-[#57534E]">
              정해진 금액이나 정기 결제는 없습니다. 마음이 감동하시는 대로 자유롭게 함께해 주세요.
            </p>
          </div>

          <div className="bg-[#FAF9F6] rounded-md p-7 sm:p-10 border border-[#E6E2D9] text-center space-y-6">
            <div className="space-y-1.5">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#8C877E]">
                후원 계좌 · 카카오뱅크
              </p>
              <p className="text-3xl sm:text-4xl font-semibold tracking-wider text-[#161614] font-mono select-all">
                3333-07-0197297
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyAccount}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
            >
              {copiedAccount ? (
                <>
                  <Check className="w-4 h-4 text-[#A7F3D0]" aria-hidden="true" />
                  <span>계좌번호가 복사되었습니다</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>계좌번호 복사하기</span>
                </>
              )}
            </button>

            <p className="pt-4 border-t border-[#E6E2D9] text-[13px] text-[#57534E] leading-relaxed max-w-md mx-auto">
              소중한 후원금은 서버 유지 인프라 비용, AI 운영비, 신규 사역 서식 제작을 위해 100% 투명하게 사용됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            {[
              { title: '부담 없는 후원', desc: '1,000원부터 얼마든지 자유롭게 마음을 전하실 수 있습니다.' },
              { title: '투명한 사용', desc: '오직 서버 및 AI 연동 비용 등 운영 목적으로만 쓰입니다.' },
              { title: '사역자 무료 지원', desc: '전국 모든 교회학교 사역자가 계속 무료로 사용할 수 있습니다.' },
            ].map((item) => (
              <div key={item.title} className="border-t border-[#E6E2D9] pt-4 space-y-1.5">
                <h3 className="font-editorial text-[15.5px] font-semibold text-[#161614]">{item.title}</h3>
                <p className="text-[13.5px] text-[#57534E] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-[13px] text-[#8C877E]">
            정기 후원 및 제휴 문의:{' '}
            <a
              href="mailto:support@churchschool.kr"
              className="text-[#161614] underline underline-offset-4 decoration-[#E6E2D9] hover:decoration-[#161614]"
            >
              support@churchschool.kr
            </a>
          </p>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          5. FAQ ACCORDION
         ════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-[#FAF9F6] border-t border-[#E6E2D9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-2">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              QUESTIONS
            </p>
            <h2 className="font-editorial text-[1.65rem] sm:text-[2rem] font-medium text-[#161614]">
              자주 묻는 질문
            </h2>
          </div>

          <div className="border-t border-[#E6E2D9]">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i
              return (
                <div key={faq.q} className="border-b border-[#E6E2D9]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-editorial text-[15.5px] sm:text-[16.5px] font-medium text-[#161614]">
                      {faq.q}
                    </span>
                    <span className="text-[#57534E] shrink-0">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-6 text-[14.5px] text-[#57534E] leading-[1.8]">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          6. CALM FOOTER CALLOUT
         ════════════════════════════════════════════ */}
      <section className="py-16 bg-[#F4F1EA] border-t border-[#E6E2D9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <h2 className="font-editorial text-[1.65rem] sm:text-[2.1rem] font-medium text-[#161614] leading-snug">
            주변 목회자와 선생님에게도
            <br />이 무료 사역 도구를 나눠주세요
          </h2>
          <p className="text-[14.5px] text-[#57534E] max-w-lg mx-auto leading-relaxed">
            공지문 작성기, PPT 스튜디오, 행사 관리 시스템을 지금 바로 시작하실 수 있습니다.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              href="/school"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
            >
              <span>교회학교 메인으로</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#FAF9F6] text-[#161614] text-[14px] font-medium transition-colors"
            >
              {copiedShare ? (
                <Check className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
              ) : (
                <Share2 className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
              )}
              <span>{copiedShare ? '링크 복사됨' : '페이지 링크 공유'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
