'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Plus,
  Minus,
  QrCode,
} from 'lucide-react'
import PrepCorner from '@/components/PrepCorner'

type PracticeTabId = 'notice' | 'event'

interface DirectoryItem {
  index: string
  title: string
  description: string
  accessLabel: string
  href: string
  ctaLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}

const DIRECTORY_ITEMS: DirectoryItem[] = [
  {
    index: '01',
    title: '부서별 공지문 작성기',
    description:
      '유치부·초등부·중고등부 학부모와 교사 등 상황과 대상에 맞춰 학부모 카카오톡 공지문, 짧은 문자(SMS/LMS), 가정통신문, 리마인드까지 4가지 문안을 정리합니다.',
    accessLabel: '비로그인 즉시 이용',
    href: '/school/notice-writer',
    ctaLabel: '공지문 작성하기',
  },
  {
    index: '02',
    title: '설교 워크스페이스',
    description:
      '교회학교 설교 원고를 올리면 요약문, 부서별 분반 나눔 질문, 카드뉴스, 대본 초안을 정리하고 분반 나눔지를 A4로 바로 인쇄합니다.',
    accessLabel: '무료 가입 · 평생 무료',
    href: '/school/workspace',
    ctaLabel: '워크스페이스 열기',
    secondaryHref: '/school/workspace?tab=groupDiscussion',
    secondaryLabel: '분반 나눔지 인쇄하기',
  },
  {
    index: '03',
    title: '수련회 행사 접수와 QR 체크인',
    description:
      '여름성경학교와 수련회 모바일 참가 신청 링크를 만들고, 형제자매 보호자 정보 자동완성, 현장 QR 출석 체크인, CSV 명단 내보내기를 지원합니다.',
    accessLabel: '무료 가입 · 평생 무료',
    href: '/school/events/manage',
    ctaLabel: '행사 관리 열기',
    secondaryHref: '/school/events/manage/new',
    secondaryLabel: '새 행사 만들기',
  },
  {
    index: '04',
    title: '설교 프로젝트 연구실',
    description:
      '성경 본문 연구부터 대지 구조 설계, 설교 원고 작성, 버전 기록과 점검까지 차분한 6단계 흐름으로 다음 세대 말씀을 준비합니다.',
    accessLabel: '무료 가입 · 평생 무료',
    href: '/school/projects',
    ctaLabel: '프로젝트 열기',
    secondaryHref: '/school/projects/new',
    secondaryLabel: '새 프로젝트',
  },
  {
    index: '05',
    title: '분반 운영팩',
    description:
      '주일 출석부 명단은 저장해두고 매주 꺼내 쓰고, 예배 준비 체크리스트와 분반 예배 순서지는 A4 한 장으로 바로 인쇄합니다.',
    accessLabel: '비로그인 즉시 이용',
    href: '/school/class-pack',
    ctaLabel: '운영팩 열기',
  },
]

const NOTICE_EXAMPLE = `사랑하는 학부모님께,

주일 아침이 더욱 풍성해지는 교회학교 절기 예배가 이번 주에 준비되어 있습니다. 귀한 자녀들의 걸음이 은혜의 자리로 향할 수 있도록 기도와 격려로 동행해 주시기 바랍니다.

일시 · 이번 주 주일 오전 11시
장소 · 본당 2층 교육관

예배 후 다과 교제도 있으니 늦지 않게 모이도록 챙겨주세요.`

const FREE_SAMPLES = [
  {
    num: '01',
    title: '학부모 공지문 샘플 10종',
    desc: '절기 안내, 개학, 수련회 등 매주 가장 자주 쓰이는 공지문 문안',
    format: 'PDF / HWP',
  },
  {
    num: '02',
    title: '신입교사 체크리스트 & 가이드',
    desc: '신임 교사가 부서에 합류했을 때 챙겨야 할 10가지 실무 지침',
    format: 'PDF / DOCX',
  },
  {
    num: '03',
    title: '운영문서 필수 샘플 3종',
    desc: '예배 순서지, 연간계획 양식, 부서 기본 지출 결의서',
    format: 'XLSX / PPTX',
  },
]

const FAQ_ITEMS = [
  {
    question: '교회학교의 모든 기능은 정말 무료로 사용할 수 있나요?',
    answer:
      '네. 공지문 작성기, 설교 워크스페이스, 행사 신청 및 QR 체크인까지 모든 기능을 숨겨진 비용이나 유료 구독 없이 평생 무료로 제공합니다.',
  },
  {
    question: '공지문 작성기는 로그인 없이도 바로 쓸 수 있나요?',
    answer:
      '네. 공지문 작성기는 회원가입이나 로그인 없이 바로 4가지 문안을 작성하고 복사할 수 있습니다. 작성한 공지문을 보관함에 저장할 때만 로그인을 안내합니다.',
  },
  {
    question: '수련회나 성경학교 모바일 신청 폼은 학부모가 어떻게 사용하나요?',
    answer:
      '행사 관리에서 행사를 만들면 전용 신청 링크가 생성됩니다. 이 링크를 학부모 단톡방에 공유하면 별도 앱 설치 없이 스마트폰에서 바로 신청하고 입장 QR 코드를 받을 수 있습니다.',
  },
  {
    question: '교역자 외에 부서 선생님들도 함께 사용할 수 있나요?',
    answer:
      '물론입니다. 목회자, 전도사님, 부장 선생님, 분반 교사와 봉사자 모두 각자의 자리에서 필요한 공지문 작성과 체크리스트 인쇄 도구를 자유롭게 활용하실 수 있습니다.',
  },
]

export default function SchoolHomePage() {
  const [activeTab, setActiveTab] = useState<PracticeTabId>('notice')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch {}
  }

  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* ════════════════════════════════════════════════════════════
          1. EDITORIAL SPLIT HERO
         ════════════════════════════════════════════════════════════ */}
      <section className="border-b border-[#E6E2D9] py-14 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#57534E]">
                CHURCH SCHOOL MINISTRY · 다음 세대를 위한 사역 도구
              </p>

              <h1 className="font-editorial text-[2rem] sm:text-[2.65rem] lg:text-[3.05rem] font-medium tracking-[-0.025em] leading-[1.24] text-[#161614]">
                함께 섬기고,
                <br />
                함께 자라는
                <br />
                교회학교를 위하여.
              </h1>

              <p className="text-[15.5px] sm:text-[16.5px] text-[#57534E] leading-[1.78] max-w-lg">
                매주 반복되는 학부모 공지문, 수련회 모바일 접수와 현장 QR 체크인,
                분반 나눔지 인쇄까지. 실무의 짐은 덜어내고 아이들의 이름을
                한 번 더 부르는 일에 집중하세요.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                <Link
                  href="/school/notice-writer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                >
                  <span>공지문 만들어보기</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  href="/school/workspace"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-[14.5px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors"
                >
                  <span>워크스페이스 둘러보기</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <p className="pt-2 text-[13px] text-[#8C877E]">
                목회자 · 사역자 · 교사 · 봉사자 모두 무료 이용 · 공지문 작성기 비로그인 지원
              </p>
            </div>

            <div className="lg:col-span-6">
              <figure className="space-y-2.5">
                <div className="rounded-md border border-[#E6E2D9] bg-[#F4F1EA] p-6 sm:p-8">
                  <div className="space-y-4">
                    <div className="bg-white border border-[#E6E2D9] rounded-md p-5 shadow-[0_6px_24px_rgba(22,22,20,0.05)]">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2D9] text-[12px] text-[#8C877E]">
                        <span className="font-medium text-[#161614]">주일 공지 초안</span>
                        <span>카카오톡 발송용</span>
                      </div>
                      <p className="pt-3 text-[13.5px] leading-[1.8] text-[#57534E]">
                        사랑하는 학부모님께, 이번 주 주일 오전 11시
                        교회학교 절기 예배가 준비되어 있습니다.
                        귀한 자녀의 걸음이 은혜의 자리로 향하도록
                        기도와 격려로 동행해 주세요.
                      </p>
                    </div>
                    <div className="bg-white border border-[#E6E2D9] rounded-md p-5 shadow-[0_6px_24px_rgba(22,22,20,0.05)]">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2D9] text-[12px] text-[#8C877E]">
                        <span className="font-medium text-[#161614]">여름성경학교 접수증</span>
                        <span>QR CHECK-IN</span>
                      </div>
                      <div className="pt-3 flex items-center gap-4">
                        <div className="p-2.5 bg-[#FAF9F6] border border-[#E6E2D9] rounded-md shrink-0">
                          <QrCode className="w-14 h-14 text-[#161614]" strokeWidth={1.5} aria-hidden="true" />
                        </div>
                        <div className="space-y-1.5 text-[13px] min-w-0">
                          <p className="font-medium text-[#161614]">김하은 · 초등부 3학년</p>
                          <p className="text-[#57534E]">보호자 김은혜 집사</p>
                          <p className="text-[#2F483B] font-medium">체크인 준비 완료</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <figcaption className="flex items-center justify-between text-[12px] text-[#8C877E]">
                  <span>공지문과 접수증이 정리되는 교회학교 준비 책상</span>
                  <span>01 / NEXT GENERATION</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          2. 2-COLUMN HAIRLINE DIRECTORY (01..04)
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-12 lg:mb-14">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                SCHOOL DIRECTORY
              </p>
              <h2 className="font-editorial text-[1.75rem] sm:text-[2.25rem] font-medium tracking-[-0.02em] leading-[1.3] text-[#161614]">
                한 팀으로 쓰는 다섯 가지 교회학교 도구
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] text-[#57534E] leading-relaxed">
                역할이 달라도 같은 작업 공간에서 시작하면, 준비부터 소통과 현장 운영까지 자연스럽게 이어집니다.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-b border-[#E6E2D9]">
            {DIRECTORY_ITEMS.map((item) => (
              <article
                key={item.index}
                className="border-t border-[#E6E2D9] py-8 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-editorial text-[14px] text-[#8C877E]">
                      {item.index}
                    </span>
                    <span className="text-[12px] text-[#57534E]">{item.accessLabel}</span>
                  </div>

                  <h3 className="font-editorial text-[1.25rem] font-semibold tracking-[-0.015em] text-[#161614]">
                    {item.title}
                  </h3>

                  <p className="text-[14.5px] text-[#57534E] leading-[1.75]">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-[14px] font-medium text-[#161614] hover:text-[#2F483B] transition-colors"
                  >
                    <span>{item.ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  {item.secondaryHref && item.secondaryLabel && (
                    <Link
                      href={item.secondaryHref}
                      className="inline-flex items-center min-h-[44px] text-[13.5px] text-[#57534E] hover:text-[#161614] underline underline-offset-4 decoration-[#E6E2D9] hover:decoration-[#8C877E] transition-colors"
                    >
                      {item.secondaryLabel}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          3. PRINTED-PAPER KAKAO NOTICE & QR CHECK-IN SHOWCASE
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-[#F4F1EA] border-y border-[#E6E2D9] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6E2D9] pb-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                IN PRACTICE
              </p>
              <h2 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
                주일학교 현장에서 바로 쓰이는 서식
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="교회학교 서식 미리보기"
              className="flex items-center gap-6 overflow-x-auto pb-1 -mb-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'notice'}
                onClick={() => setActiveTab('notice')}
                className={`min-h-[44px] py-2 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  activeTab === 'notice'
                    ? 'border-[#161614] text-[#161614] font-medium'
                    : 'border-transparent text-[#57534E] hover:text-[#161614]'
                }`}
              >
                카카오톡 · 가정통신문 공지
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'event'}
                onClick={() => setActiveTab('event')}
                className={`min-h-[44px] py-2 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  activeTab === 'event'
                    ? 'border-[#161614] text-[#161614] font-medium'
                    : 'border-transparent text-[#57534E] hover:text-[#161614]'
                }`}
              >
                모바일 신청 · 현장 QR 체크인
              </button>
            </div>
          </div>

          {activeTab === 'notice' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-editorial text-[1.5rem] font-medium leading-[1.38] text-[#161614]">
                  상황과 대상만 고르면
                  <br />
                  정중하게 정돈되는 4가지 공지문
                </h3>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  환영, 결석 안부, 절기 행사, 교사 공지까지. 짧은 문자(SMS), 카카오톡 단톡방용,
                  가정통신문형, D-1 리마인드 시안을 한 번에 받아보실 수 있습니다.
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] text-[14px] text-[#161614]">
                  <li className="py-3">유치부·초등부·청소년부 부서별 맞춤 어조</li>
                  <li className="py-3">자주 쓰는 조건 조합 즐겨찾기 저장</li>
                  <li className="py-3">사역자 세컨드 브레인(Notion) 1초 리치 복사</li>
                </ul>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/school/notice-writer"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <span>공지문 작성기 열기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-7 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6E2D9] text-[12.5px] text-[#8C877E]">
                  <span className="font-medium text-[#161614]">카카오톡 발송용 공지 초안</span>
                  <span>행사 안내 · 학부모 대상 · 따뜻한 어조</span>
                </div>

                <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-5 sm:p-6 space-y-3 text-[14.5px] leading-[1.8] text-[#161614] whitespace-pre-line">
                  {NOTICE_EXAMPLE}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[12.5px] text-[#8C877E]">
                    복사해 단톡방에 바로 붙여넣을 수 있습니다
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(NOTICE_EXAMPLE, 'notice')}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13.5px] font-medium text-[#161614] transition-colors"
                  >
                    {copiedKey === 'notice' ? (
                      <Check className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'notice' ? '복사되었습니다' : '예시 문안 복사'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'event' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-editorial text-[1.5rem] font-medium leading-[1.38] text-[#161614]">
                  수기 명단 없이 한 곳으로 모이는
                  <br />
                  행사 신청과 현장 QR 출석
                </h3>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  행사 정보를 등록해 신청 링크를 공유하면 학부모님이 스마트폰으로 직접 신청합니다.
                  신청 완료 화면에 발급되는 QR 코드로 행사 당일 현장에서 빠르게 출석을 확인하세요.
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] text-[14px] text-[#161614]">
                  <li className="py-3">형제자매 연속 신청 시 보호자·비상연락처 자동완성</li>
                  <li className="py-3">개인정보 및 사진·영상 촬영 동의 내역 체계적 보관</li>
                  <li className="py-3">학년별 분포 차트 및 신청자 명단 CSV 다운로드</li>
                </ul>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/school/events/manage"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <span>행사 관리 시작하기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/school/events/manage/new"
                    className="text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614]"
                  >
                    새 행사 만들기
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-7 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6E2D9] text-[12.5px] text-[#8C877E]">
                  <span className="font-medium text-[#161614]">여름성경학교 신청 접수증</span>
                  <span>QR CHECK-IN TICKET</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-7 space-y-3 text-[14px]">
                    <div className="flex justify-between py-2 border-b border-[#E6E2D9]">
                      <span className="text-[#8C877E]">학생 이름</span>
                      <span className="font-medium text-[#161614]">김하은 (초등부 3학년)</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#E6E2D9]">
                      <span className="text-[#8C877E]">보호자</span>
                      <span className="font-medium text-[#161614]">김은혜 집사</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#E6E2D9]">
                      <span className="text-[#8C877E]">특이사항</span>
                      <span className="text-[#2F483B] font-medium">견과류 알레르기 주의</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-[#8C877E]">출석 상태</span>
                      <span className="text-[#2F483B] font-medium">체크인 준비 완료</span>
                    </div>
                  </div>

                  <div className="sm:col-span-5 flex flex-col items-center justify-center p-5 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] text-center space-y-2.5">
                    <div className="p-3 bg-white border border-[#E6E2D9] rounded-md">
                      <QrCode className="w-20 h-20 text-[#161614]" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <p className="text-[12px] text-[#57534E]">
                      현장 스캔 시 즉시 출석 체크
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          4. PREP CORNER & FREE STARTER RESOURCES
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 lg:py-24">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              FREE RESOURCES
            </p>
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.1rem] font-medium tracking-[-0.02em] text-[#161614]">
              현장에서 바로 뽑아 쓰는 무료 자료
            </h2>
            <p className="text-[15px] text-[#57534E] leading-relaxed">
              분반 간식 수량표와 신입 교사 안내, 행사 준비물 체크리스트를 별도 절차 없이 활용하세요.
            </p>
          </div>

          <PrepCorner
            blogReviewUrl="https://blog.naver.com/heebee"
            noticeToolUrl="/school/notice-writer"
            pdfUrl="/ready"
          />

          <div className="border-t border-[#E6E2D9]">
            {FREE_SAMPLES.map((item) => (
              <div
                key={item.num}
                className="border-b border-[#E6E2D9] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-editorial text-[13.5px] text-[#8C877E] shrink-0">
                    {item.num}
                  </span>
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-[15.5px] font-medium text-[#161614]">{item.title}</h3>
                    <p className="text-[13.5px] text-[#57534E]">{item.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 pl-8 sm:pl-0">
                  <span className="text-[12px] font-mono text-[#8C877E]">{item.format}</span>
                  <span className="text-[12px] font-medium text-[#2F483B]">무료 제공</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          5. EDITORIAL PULL-QUOTE MANIFESTO
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-[#FAF9F6] border-t border-[#E6E2D9] py-20 lg:py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <div className="border-y border-[#E6E2D9] py-14 sm:py-16 space-y-6">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              OUR PROMISE
            </p>
            <blockquote className="font-editorial text-[1.45rem] sm:text-[1.95rem] font-medium leading-[1.48] tracking-[-0.02em] text-[#161614]">
              &ldquo;도구가 덜어주는 시간만큼,
              <br className="hidden sm:inline" /> 선생님의 시선이 아이들에게 더 오래 머뭅니다.&rdquo;
            </blockquote>
            <p className="text-[15px] text-[#57534E] leading-[1.8] max-w-xl mx-auto">
              교회학교 솔루션은 작은 개척교회와 교육 부서도 재정적 부담 없이 사용할 수 있도록
              모든 기능을 무료로 운영합니다.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-6">
              <Link
                href="/school/pricing"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors"
              >
                <span>무료 운영 철학과 스토어 안내</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          6. MINIMAL 2-COLUMN ACCORDION FAQ
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-t border-[#E6E2D9] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                QUESTIONS
              </p>
              <h2 className="font-editorial text-[1.65rem] sm:text-[2rem] font-medium tracking-[-0.02em] text-[#161614]">
                자주 묻는 질문
              </h2>
              <p className="text-[14.5px] text-[#57534E] leading-relaxed">
                교회학교 사역자분들이 가장 자주 물어보시는 내용을 정리했습니다.
              </p>
            </div>

            <div className="lg:col-span-8 border-t border-[#E6E2D9]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx
                return (
                  <div key={item.question} className="border-b border-[#E6E2D9]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full min-h-[60px] py-5 flex items-center justify-between gap-6 text-left group"
                    >
                      <span className="font-editorial text-[16px] sm:text-[17px] font-medium text-[#161614] group-hover:text-[#2F483B] transition-colors">
                        {item.question}
                      </span>
                      <span className="text-[#57534E] shrink-0">
                        {isOpen ? (
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="pb-6 pr-8 text-[14.5px] text-[#57534E] leading-[1.8]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
