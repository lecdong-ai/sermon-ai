'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Minus,
  Plus,
} from 'lucide-react'

const FAQS = [
  {
    q: '큐티 아카이브 이용 중 쇼핑만 해도 후원이 되나요?',
    a: '네, 그렇습니다. 파트너 스토어(벙커 목양, 거창한벙커, 프레시 네이쳐)에서 상품을 구매하시면 판매 수익금의 일부가 큐티 아카이브 및 사역 솔루션 서버 인프라 유지비로 자동 환원됩니다. 별도의 기부 절차 없이 일상적인 쇼핑만으로도 묵상 사역에 동참하실 수 있습니다.',
  },
  {
    q: '교회 행사에 필요한 상품이 여기 없으면 어떡하나요?',
    a: '파트너 스토어 내에서 원하시는 상품이 없다면 언제든지 건의해 주세요. 또한 직접 계좌 후원을 통해 사역을 지지해 주실 수도 있습니다. 두 가지 방법 모두 사역을 이어가는 데 큰 힘이 됩니다.',
  },
  {
    q: '직접 계좌 후원도 가능한가요?',
    a: '네, 마음이 닿으시는 대로 1,000원부터 자유롭게 자발적 후원이 가능합니다. 보내주신 소중한 후원금은 서버 운용, 묵상 콘텐츠 개발, AI 솔루션 유지에 투명하게 사용됩니다.',
  },
  {
    q: '상품 구매 시 배송은 어떻게 되나요?',
    a: '각 파트너 스토어(네이버 스마트스토어)에서 직접 배송 및 관리합니다. 구매 및 배송 관련 문의는 해당 스토어의 고객센터를 통해 문의해 주세요.',
  },
] as const

const PARTNER_STORES = [
  {
    index: '01',
    name: '벙커 목양',
    subtitle: '굿노트 말씀 다이어리 & QT 플래너',
    image: '/main.jpg',
    imageAlt: '벙커 목양 굿노트 말씀 다이어리 & 디지털 플래너',
    description:
      '말씀과 일상을 하나로 잇는 17개월 올인원 하이퍼링크, 365 성경 통독, SOAP 묵상 서식 등 크리스천의 영적 루틴을 돕는 디지털 플래너 전문 숍입니다.',
    tags: ['굿노트 다이어리', '하이퍼링크 QT', '성경 통독 365', 'SOAP 묵상'],
    href: 'https://smartstore.naver.com/homeggmi',
  },
  {
    index: '02',
    name: '거창한벙커',
    subtitle: '레터링 수제 캔커피',
    image: '/can.jpg',
    imageAlt: '거창한벙커 수제 레터링 캔커피',
    description:
      '감사와 응원의 메시지를 레터링으로 담아 선물하는 수제 캔커피 스토어입니다. 하나하나 수작업으로 제작되어 교사와 성도에게 따뜻한 마음이 전해집니다.',
    tags: ['교사 감사', '수련회 기념', '행사 선물', '절기 선물'],
    href: 'https://smartstore.naver.com/geochangbunker/products/4551068056',
  },
  {
    index: '03',
    name: '프레시 네이쳐',
    subtitle: '신선한 제철·수입 과일 전문',
    image: '/fluit.png',
    imageAlt: '프레시 네이쳐 신선한 과일',
    description:
      '국내산 제철 과일부터 엄선된 수입 과일까지 합리적인 가격에 만나보실 수 있습니다. 교회 친교 모임과 수련회 다과를 신선한 과일로 준비해 보세요.',
    tags: ['친교 간식', '행사 다과', '선물용', '수련회'],
    href: 'https://smartstore.naver.com/roaster',
  },
] as const

export default function QtShopPage() {
  const [copiedAccount, setCopiedAccount] = useState(false)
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

  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* 1. Editorial Hero */}
      <section className="border-b border-[#E6E2D9] py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-6">
          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            MINISTRY STORE &amp; SUPPORT · 매일의 묵상을 지키는 동역
          </p>

          <h1 className="font-editorial text-[2rem] sm:text-[2.75rem] font-medium tracking-[-0.025em] leading-[1.24] text-[#161614]">
            일상의 소비가 자연스럽게
            <br />
            따뜻한 묵상 후원으로 이어집니다
          </h1>

          <p className="text-[15.5px] sm:text-[16.5px] text-[#57534E] max-w-2xl mx-auto leading-[1.78]">
            별도의 기부 절차 없이 파트너 스토어를 이용하시거나 자발적 후원으로 함께하실 수 있습니다.
            보내주신 응원은 한국 교회를 위한 무료 묵상 아카이브를 지키는 힘이 됩니다.
          </p>

          <div className="pt-2 flex flex-wrap justify-center items-center gap-3">
            <a
              href="#stores"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
            >
              <span>파트너 스토어 보기</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyAccount}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-[14.5px] font-medium transition-colors"
            >
              {copiedAccount ? (
                <>
                  <Check className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                  <span>계좌번호가 복사되었습니다</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>자발적 후원 계좌 복사</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 2. Two Ways to Support — Hairline Grid */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#E6E2D9]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="space-y-2 max-w-xl">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              HOW IT WORKS
            </p>
            <h2 className="font-editorial text-[1.6rem] sm:text-[2rem] font-medium tracking-[-0.02em] text-[#161614]">
              묵상 사역과 함께하는 두 가지 방법
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article className="bg-[#FAF9F6] rounded-md border border-[#E6E2D9] p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E6E2D9] pb-3 text-[12px]">
                <span className="font-editorial text-[#8C877E]">01</span>
                <span className="font-medium text-[#2F483B]">PARTNER SHOPPING</span>
              </div>
              <h3 className="font-editorial text-[1.25rem] font-semibold text-[#161614]">
                파트너 스토어 이용
              </h3>
              <p className="text-[14.5px] text-[#57534E] leading-[1.75]">
                교회 행사, 수련회, 선생님 감사 선물과 다과를 파트너 스토어에서 구매하시면
                구매 금액의 일부가 큐티 아카이브 서비스 운영비로 자동 환원됩니다.
              </p>
              <p className="text-[13px] text-[#57534E] pt-2 border-t border-[#E6E2D9]">
                <strong className="font-medium text-[#161614]">추가 비용 없음</strong> · 일반 소비자가와
                동일한 가격이며 별도의 기부금이 추가되지 않습니다.
              </p>
            </article>

            <article className="bg-[#FAF9F6] rounded-md border border-[#E6E2D9] p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E6E2D9] pb-3 text-[12px]">
                <span className="font-editorial text-[#8C877E]">02</span>
                <span className="font-medium text-[#2F483B]">DIRECT DONATION</span>
              </div>
              <h3 className="font-editorial text-[1.25rem] font-semibold text-[#161614]">
                자발적 계좌 후원
              </h3>
              <p className="text-[14.5px] text-[#57534E] leading-[1.75]">
                마음이 감동하시는 대로 1,000원부터 자유롭게 후원하실 수 있습니다.
                정해진 금액이나 부담스러운 정기 결제는 없습니다.
              </p>
              <p className="text-[13px] text-[#57534E] pt-2 border-t border-[#E6E2D9]">
                <strong className="font-medium text-[#161614]">100% 투명 사용</strong> · 서버 인프라와
                매일 묵상 아카이브 콘텐츠 제작에만 사용됩니다.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 3. Partner Stores */}
      <section id="stores" className="bg-[#F4F1EA] py-16 sm:py-24 border-b border-[#E6E2D9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                PARTNER STORES
              </p>
              <h2 className="font-editorial text-[1.75rem] sm:text-[2.15rem] font-medium tracking-[-0.02em] text-[#161614]">
                쇼핑이 곧 사역 후원입니다
              </h2>
            </div>
            <p className="text-[14px] text-[#57534E] max-w-md">
              파트너 스토어 구매 건은 별도의 수수료 없이 큐티 아카이브 운영비로 안전하게 환원됩니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PARTNER_STORES.map((store) => (
              <article
                key={store.index}
                className="bg-white rounded-md border border-[#E6E2D9] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#FAF9F6] border-b border-[#E6E2D9] overflow-hidden">
                  <img
                    src={store.image}
                    alt={store.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[12px] text-[#8C877E]">
                      <span className="font-editorial">{store.index}</span>
                      <span>PARTNER STORE</span>
                    </div>

                    <div>
                      <h3 className="font-editorial text-[1.2rem] font-semibold text-[#161614]">
                        {store.name}
                      </h3>
                      <p className="text-[13px] font-medium text-[#2F483B] mt-0.5">
                        {store.subtitle}
                      </p>
                    </div>

                    <p className="text-[14px] text-[#57534E] leading-[1.72]">
                      {store.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {store.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11.5px] font-medium text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-2.5 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <a
                    href={store.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
                  >
                    <span>스토어 바로가기</span>
                    <ArrowUpRight className="w-4 h-4 opacity-80" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Direct Donation */}
      <section id="donate" className="bg-white py-16 sm:py-24 border-b border-[#E6E2D9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8 text-center">
          <div className="space-y-2.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              DIRECT DONATION
            </p>
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.15rem] font-medium tracking-[-0.02em] text-[#161614]">
              직접 따뜻한 마음을 전하기
            </h2>
            <p className="text-[15px] text-[#57534E] leading-relaxed">
              정해진 후원 금액이나 정기 결제는 없습니다. 마음이 닿으시는 대로 자유롭게 응원해 주세요.
            </p>
          </div>

          <div className="bg-[#F4F1EA] rounded-md border border-[#E6E2D9] p-6 sm:p-10">
            <div className="bg-white rounded-md border border-[#E6E2D9] p-6 sm:p-8 space-y-5">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                후원 계좌 · 카카오뱅크
              </p>

              <p className="font-mono text-[1.75rem] sm:text-[2.5rem] font-semibold text-[#161614] tracking-wider">
                3333-07-0197297
              </p>

              <div>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                >
                  {copiedAccount ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>계좌번호가 복사되었습니다</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>계좌번호 1초 복사하기</span>
                    </>
                  )}
                </button>
              </div>

              {copiedAccount && (
                <p className="text-[13px] text-[#2F483B] font-medium">
                  클립보드에 복사되었습니다. 카카오뱅크 또는 사용하시는 은행 앱에서 송금하실 수 있습니다.
                </p>
              )}

              <p className="pt-5 border-t border-[#E6E2D9] text-[13px] text-[#57534E] leading-relaxed max-w-md mx-auto">
                소중한 후원금은 <strong className="font-medium text-[#161614]">서버 유지 인프라 비용</strong>,{' '}
                <strong className="font-medium text-[#161614]">AI 연동비</strong>,{' '}
                <strong className="font-medium text-[#161614]">신규 묵상 콘텐츠 제작</strong>을 위해 100% 투명하게 사용됩니다.
              </p>
            </div>
          </div>

          <p className="text-[13px] text-[#8C877E]">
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

      {/* 5. FAQ */}
      <section className="bg-[#FAF9F6] py-16 sm:py-20 border-b border-[#E6E2D9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-2">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h2 className="font-editorial text-[1.6rem] sm:text-[1.95rem] font-medium tracking-[-0.02em] text-[#161614]">
              자주 묻는 질문
            </h2>
          </div>

          <div className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i
              return (
                <div key={faq.q} className="py-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full min-h-[52px] py-3 flex items-center justify-between gap-4 text-left font-medium text-[15.5px] text-[#161614] hover:text-[#2F483B] transition-colors"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />
                    ) : (
                      <Plus className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-[14.5px] text-[#57534E] leading-[1.78]">
                      {faq.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Quiet Closing CTA */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            CONTINUOUS MINISTRY
          </p>
          <h2 className="font-editorial text-[1.65rem] sm:text-[2.1rem] font-medium tracking-[-0.02em] text-[#161614]">
            당신의 관심과 동역이 매일의 묵상을 이어갑니다
          </h2>
          <p className="text-[14.5px] text-[#57534E] leading-relaxed">
            모든 큐티 아카이브 자료는 앞으로도 한국 교회를 위해 무료로 제공됩니다.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <a
              href="#stores"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
            >
              <span>파트너 스토어 가기</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <Link
              href="/qt"
              className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-[14.5px] font-medium transition-colors"
            >
              큐티 아카이브로 돌아가기
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
