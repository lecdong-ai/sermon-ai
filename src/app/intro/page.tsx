'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, BookOpen, FileText, Layers, Network, Archive, Check, ChevronDown } from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: '성경 본문 연구',
    desc: '원어 단어 풀이, 번역 비교(개역·NIV·ESV), 주석과 평행본문을 한 화면에 나란히 펼쳐놓고 본문을 깊이 살핍니다.',
    icon: BookOpen,
  },
  {
    step: '02',
    title: '대지와 핵심 메시지 구성',
    desc: '묵상한 본문의 흐름을 따라 설교의 중심 명제와 대지(Outline)를 차분히 세웁니다.',
    icon: Layers,
  },
  {
    step: '03',
    title: '설교 원고 집필',
    desc: '방해 요소 없는 깨끗한 집필 화면에서 도입, 본론, 적용과 결론을 한 편의 원고로 완성합니다.',
    icon: FileText,
  },
  {
    step: '04',
    title: '아카이브 & 지식 연결',
    desc: '완성된 설교와 묵상 노트를 성경 권별·주제별·시리즈별로 보관하고 흐름을 이어갑니다.',
    icon: Archive,
  },
]

const FEATURES = [
  {
    title: '원문·번역 대조 연구',
    desc: '개역개정과 헬라어·히브리어 원문, NIV, ESV를 한 절씩 대조하며 단어의 문맥적 의미를 바로 확인합니다.',
  },
  {
    title: '강해 설교 시리즈 설계',
    desc: '성경 한 권을 목회적·교리적·본문 중심 모델로 나누어 장기 강해 설교 계획을 세울 수 있습니다.',
  },
  {
    title: '설교 자료 5종 정리',
    desc: '완성한 원고를 바탕으로 성도용 요약, 소그룹 나눔 질문, 카드뉴스, 영상 대본을 손쉽게 정돈합니다.',
  },
  {
    title: '연구 노트 & 주제 색인',
    desc: '설교를 준비하며 떠오른 통찰과 예화 메모를 태그로 묶어 다음 설교 때 바로 찾아볼 수 있습니다.',
  },
]

const FAQS = [
  {
    q: '말씀 연구실은 누구나 무료로 사용할 수 있나요?',
    a: '네. Bunker 목양의 모든 사역 도구와 동일하게 구독료나 유료 플랜 없이 누구나 무료로 이용하실 수 있습니다.',
  },
  {
    q: '기존에 작성한 설교 원고도 불러올 수 있나요?',
    a: '네. PDF, DOCX, TXT 형식의 원고를 업로드하면 본문과 핵심 내용을 정리해 서재에 보관할 수 있습니다.',
  },
  {
    q: '작성한 원고와 노트는 안전하게 보관되나요?',
    a: '모든 설교 원고와 개인 묵상 노트는 본인 계정에서만 열람할 수 있으며 외부로 공개되지 않습니다.',
  },
]

export default function IntroPage() {
  const router = useRouter()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      {/* ─── Editorial Hero ─── */}
      <section className="border-b border-[#E6E2D9] py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl space-y-6">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#57534E]">
              MINISTRY STUDIO · 말씀 연구실 소개
            </p>
            <h1 className="font-editorial text-[2rem] sm:text-[2.8rem] font-medium tracking-[-0.025em] leading-[1.24] text-[#161614]">
              설교를 쓰는 도구를 넘어,
              <br />
              말씀을 준비하는 차분한 서재.
            </h1>
            <p className="text-[16px] text-[#57534E] leading-relaxed max-w-2xl">
              본문 연구부터 대지 구성, 원고 집필, 시리즈 아카이브와 묵상 노트까지.
              설교 사역의 전체 과정을 한눈에 정리된 공간 안에서 이어갑니다.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => router.push('/advanced')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
              >
                <span>말씀 연구실 열기</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                href="/preview"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] text-[14.5px] font-medium transition-colors"
              >
                화면 둘러보기
              </Link>
            </div>
          </div>

          {/* Editorial Workspace Preview Card */}
          <div className="mt-14 bg-white rounded-md border border-[#E6E2D9] shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E6E2D9] bg-[#F4F1EA]">
              <span className="text-[12px] font-medium text-[#57534E]">말씀 연구실 — 서재 미리보기</span>
              <span className="text-[11px] text-[#8C877E]">요한복음 1:1–5 · 강해 설교</span>
            </div>
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 bg-[#FAF9F6]">
              <div className="md:col-span-8 bg-white rounded-md border border-[#E6E2D9] p-6 space-y-4">
                <div className="flex items-center justify-between text-[11.5px] text-[#8C877E]">
                  <span className="font-semibold text-[#2F483B]">집필 중</span>
                  <span className="tabular-nums">3,240자</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#161614]">
                  은혜 위에 은혜를 더하여
                </h3>
                <p className="text-[13.5px] text-[#57534E] leading-relaxed bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-4 italic">
                  &ldquo;말씀이 육신이 되어 우리 가운데 거하시매 우리가 그의 영광을 보니 아버지의 독생자의 영광이요 은혜와 진리가 충만하더라.&rdquo;
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-[11.5px] px-2.5 py-1 rounded bg-[#F2F6F4] border border-[#CFE0D6] text-[#2F483B] font-medium">성경 본문 연구</span>
                  <span className="text-[11.5px] px-2.5 py-1 rounded bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E]">원고 집필</span>
                  <span className="text-[11.5px] px-2.5 py-1 rounded bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E]">소그룹 나눔</span>
                </div>
              </div>
              <div className="md:col-span-4 space-y-4">
                <div className="bg-white rounded-md border border-[#E6E2D9] p-5 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8C877E]">서재 현황</p>
                  <div className="flex justify-between text-[13.5px]">
                    <span className="text-[#57534E]">전체 설교</span>
                    <span className="font-semibold text-[#161614] tabular-nums">12편</span>
                  </div>
                  <div className="flex justify-between text-[13.5px]">
                    <span className="text-[#57534E]">준비 중</span>
                    <span className="font-semibold text-[#2F483B] tabular-nums">4편</span>
                  </div>
                  <div className="flex justify-between text-[13.5px]">
                    <span className="text-[#57534E]">완료</span>
                    <span className="font-semibold text-[#161614] tabular-nums">8편</span>
                  </div>
                </div>
                <div className="bg-white rounded-md border border-[#E6E2D9] p-5 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8C877E]">연결된 주제</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['은혜', '성육신', '말씀', '생명'].map((tag) => (
                      <span key={tag} className="text-[11.5px] px-2.5 py-0.5 rounded bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Workflow ─── */}
      <section id="workflow" className="border-b border-[#E6E2D9] py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">WORKFLOW · 설교 준비 흐름</p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#161614] mt-1.5">
              연구에서 집필까지, 끊김 없는 네 단계
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.12em] text-[#8C877E]">{item.step}</span>
                  <item.icon className="w-4 h-4 text-[#2F483B]" />
                </div>
                <h3 className="font-editorial text-[17px] font-semibold text-[#161614]">{item.title}</h3>
                <p className="text-[13.5px] text-[#57534E] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="border-b border-[#E6E2D9] py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">FEATURES · 주요 기능</p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#161614] mt-1.5">
              목회자의 책상 위에 필요한 도구만 담았습니다
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white border border-[#E6E2D9] rounded-md p-6 flex items-start gap-3.5">
                <div className="w-6 h-6 rounded-full bg-[#F2F6F4] border border-[#CFE0D6] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-[#2F483B]" />
                </div>
                <div>
                  <h3 className="font-editorial text-[16.5px] font-semibold text-[#161614]">{f.title}</h3>
                  <p className="text-[13.5px] text-[#57534E] mt-1 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="border-b border-[#E6E2D9] py-16 sm:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">FAQ · 자주 묻는 질문</p>
            <h2 className="font-editorial text-2xl font-medium text-[#161614] mt-1.5">궁금한 점이 있으신가요?</h2>
          </div>
          <div className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
            {FAQS.map((item, idx) => (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left gap-4"
                >
                  <span className="font-editorial text-[16px] font-medium text-[#161614]">{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#8C877E] shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <p className="text-[14px] text-[#57534E] leading-relaxed mt-2.5 pr-6">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-16 sm:py-20 bg-[#F4F1EA]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#161614]">
            지금 바로 말씀 연구실을 열어보세요
          </h2>
          <p className="text-[14.5px] text-[#57534E]">
            Bunker 목양의 모든 사역 도구는 한국 교회와 목회자를 위해 무료로 제공됩니다.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => router.push('/advanced')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
            >
              <span>말씀 연구실 시작하기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[#161614] text-[14.5px] font-medium transition-colors"
            >
              Bunker 목양 홈으로
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
