'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const CORE_VALUES = [
  {
    index: '01',
    title: '세대별 맞춤 해설',
    desc: '어린아이 눈높이에 맞춘 유치·초등 큐티부터 청소년, 장년과 교사를 위한 깊이 있는 본문 해설까지 세대별 묵상을 제공합니다.',
  },
  {
    index: '02',
    title: '매일의 나눔과 적용',
    desc: '가정 예배, 부서 카카오톡 나눔방, 소그룹 모임에서 바로 함께 나눌 수 있도록 정돈된 질문과 적용 포인트를 담았습니다.',
  },
  {
    index: '03',
    title: '체계적인 아카이빙',
    desc: '날짜별, 성경 본문별, 절기별(대림·성탄·사순·부활·연중) 지나간 묵상 자료를 언제든 다시 검색해 읽고 보관할 수 있습니다.',
  },
  {
    index: '04',
    title: '100% 무료 나눔',
    desc: '모든 성도와 목회자, 주일학교 교사가 비용의 부담 없이 매일의 말씀을 누리도록 비영리 사역으로 영구 무료 운영합니다.',
  },
] as const

const GENERATION_QTS = [
  {
    index: '01',
    badge: '어린이',
    title: '유치부 큐티',
    subtitle: '쉬운 언어와 그림으로 여는 첫 묵상',
    desc: '하나님의 사랑을 느끼며 자라는 유아·유치부 어린이를 위한 쉬운 본문 이야기와 가정에서 함께 나누는 한 문장 기도입니다.',
  },
  {
    index: '02',
    badge: '초등학생',
    title: '초등부 큐티',
    subtitle: '스스로 묵상하고 적용하는 매일의 습관',
    desc: '학교와 가정의 일상 속에서 말씀대로 살아갈 수 있도록 돕는 구체적인 묵상 질문과 오늘의 실천 과제입니다.',
  },
  {
    index: '03',
    badge: '청소년',
    title: '청소년부 큐티',
    subtitle: '삶의 고민에 답하는 성경적 시선',
    desc: '학업, 친구 관계, 진로와 신앙의 질문 앞에서 말씀의 관점으로 하루를 해석하고 방향을 세우도록 돕습니다.',
  },
  {
    index: '04',
    badge: '장년 · 교사',
    title: '장년 & 교인 큐티',
    subtitle: '하루를 깨우는 깊이 있는 본문 연구',
    desc: '일터와 가정에서 믿음의 중심을 지키도록 본문의 맥락을 차분히 풀어내고 삶의 순종을 이끄는 묵상 해설입니다.',
  },
] as const

const EXPLORE_LINKS = [
  {
    index: '01',
    title: '전체 큐티 아카이브',
    desc: '절기별 · 성경 본문별로 정리된 매일의 무료 묵상 자료',
    href: '/qt',
    cta: '목록 보기',
  },
  {
    index: '02',
    title: '발행 큐티 모음집',
    desc: '중고등부 · 청년부 · 장년부 세대별 PDF/이미지 자료실',
    href: '/qt/published',
    cta: '자료실 열기',
  },
  {
    index: '03',
    title: '노션 사역 템플릿',
    desc: '묵상 일지와 사역 관리를 돕는 무료 노션 템플릿',
    href: '/qt/templates',
    cta: '템플릿 보기',
  },
  {
    index: '04',
    title: '사역 후원 스토어',
    desc: '일상의 소비와 자발적 후원으로 묵상 사역에 동참하기',
    href: '/qt/shop',
    cta: '스토어 가기',
  },
] as const

export default function QtAboutPage() {
  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* 1. Editorial Split Hero */}
      <section className="border-b border-[#E6E2D9] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                ABOUT QT ARCHIVE · 매일의 묵상을 위한 작은 서재
              </p>

              <h1 className="font-editorial text-[2rem] sm:text-[2.6rem] font-medium tracking-[-0.025em] leading-[1.24] text-[#161614]">
                온 세대가 같은 말씀으로
                <br />
                하루를 여는 고요한 서재
              </h1>

              <p className="text-[15.5px] sm:text-[16.5px] text-[#57534E] leading-[1.8]">
                유치부 어린아이부터 청소년, 청년과 장년 성도에 이르기까지.
                모든 이가 회원가입이나 비용의 문턱 없이 매일 하나님의 말씀을 읽고
                가정과 교회에서 나눌 수 있도록 정성껏 엮은 무료 묵상 아카이브입니다.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/qt"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                >
                  <span>오늘의 큐티 묵상하기</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/qt/published"
                  className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-[14.5px] font-medium transition-colors"
                >
                  발행 큐티 둘러보기
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="space-y-2.5">
                <div className="overflow-hidden rounded-md border border-[#E6E2D9] bg-[#F4F1EA]">
                  <img
                    src="/images/editorial/family-qt.jpg"
                    alt="따뜻한 아침 식탁 위 펼쳐진 묵상집과 찻잔"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <figcaption className="flex items-center justify-between text-[12px] text-[#8C877E]">
                  <span>가정의 식탁에서 소그룹 나눔으로 이어지는 매일의 말씀</span>
                  <span>QT ARCHIVE</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four Core Values — Hairline 2x2 Directory */}
      <section className="bg-white py-16 sm:py-24 border-b border-[#E6E2D9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              CORE VALUES
            </p>
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.15rem] font-medium tracking-[-0.02em] text-[#161614]">
              큐티 아카이브가 지키는 네 가지 약속
            </h2>
            <p className="text-[15px] text-[#57534E] leading-relaxed">
              말씀 앞에 머무는 시간을 방해하지 않도록 담백하고 정갈한 서재를 지향합니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-b border-[#E6E2D9]">
            {CORE_VALUES.map((val) => (
              <article
                key={val.index}
                className="border-t border-[#E6E2D9] py-8 space-y-3"
              >
                <span className="font-editorial text-[14px] text-[#8C877E] block">
                  {val.index}
                </span>
                <h3 className="font-editorial text-[1.25rem] font-semibold text-[#161614]">
                  {val.title}
                </h3>
                <p className="text-[14.5px] text-[#57534E] leading-[1.78]">
                  {val.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Generational QT Guide */}
      <section className="bg-[#F4F1EA] py-16 sm:py-24 border-b border-[#E6E2D9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              GENERATIONS
            </p>
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.15rem] font-medium tracking-[-0.02em] text-[#161614]">
              온 세대가 함께 묵상하는 큐티
            </h2>
            <p className="text-[15px] text-[#57534E] leading-relaxed">
              가정과 교회가 같은 말씀 본문으로 세대 간 신앙 대화를 이어갈 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {GENERATION_QTS.map((item) => (
              <article
                key={item.index}
                className="bg-white rounded-md border border-[#E6E2D9] p-6 sm:p-8 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E6E2D9] text-[12px]">
                    <span className="font-editorial text-[#8C877E]">{item.index}</span>
                    <span className="font-medium text-[#2F483B]">{item.badge}</span>
                  </div>
                  <div>
                    <h3 className="font-editorial text-[1.25rem] font-semibold text-[#161614]">
                      {item.title}
                    </h3>
                    <p className="text-[13.5px] font-medium text-[#2F483B] mt-1">
                      {item.subtitle}
                    </p>
                  </div>
                  <p className="text-[14.5px] text-[#57534E] leading-[1.75]">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E6E2D9]">
                  <Link
                    href="/qt"
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#161614] hover:text-[#2F483B] transition-colors"
                  >
                    <span>오늘의 {item.title} 읽기</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Explore Links */}
      <section className="bg-white py-16 sm:py-24 border-b border-[#E6E2D9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-xl space-y-2">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              DIRECTORY
            </p>
            <h2 className="font-editorial text-[1.65rem] sm:text-[2rem] font-medium tracking-[-0.02em] text-[#161614]">
              큐티 아카이브 둘러보기
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXPLORE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group bg-[#FAF9F6] hover:bg-white rounded-md border border-[#E6E2D9] hover:border-[#161614]/40 p-6 flex flex-col justify-between space-y-5 transition-colors"
              >
                <div className="space-y-2.5">
                  <span className="font-editorial text-[13px] text-[#8C877E] block">
                    {item.index}
                  </span>
                  <h3 className="font-editorial text-[1.1rem] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-[13.5px] text-[#57534E] leading-[1.68]">
                    {item.desc}
                  </p>
                </div>

                <span className="text-[13px] font-medium text-[#161614] group-hover:text-[#2F483B] transition-colors">
                  {item.cta} →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Editorial Closing Quote & CTA */}
      <section className="bg-[#FAF9F6] py-16 sm:py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-6">
          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            DAILY WORD
          </p>
          <blockquote className="font-editorial text-[1.5rem] sm:text-[2rem] font-medium leading-[1.45] text-[#161614]">
            &ldquo;주의 말씀은 내 발에 등이요 내 길에 빛이니이다.&rdquo;
          </blockquote>
          <p className="text-[14.5px] text-[#57534E] leading-[1.75]">
            오늘도 사랑하는 가족, 성도, 주일학교 아이들과 매일의 묵상 말씀을 함께 나누세요.
          </p>
          <div className="pt-2">
            <Link
              href="/qt"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
            >
              <span>오늘의 큐티 바로가기</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
