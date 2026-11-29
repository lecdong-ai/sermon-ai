'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  CheckSquare,
  ExternalLink,
  Package,
  Printer,
  Square,
} from 'lucide-react'

interface HeadcountTier {
  count: number
  label: string
  pieceRange: string
  boxSummary: string
  note: string
}

const HEADCOUNT_TIERS: HeadcountTier[] = [
  {
    count: 15,
    label: '15명',
    pieceRange: '50~60개',
    boxSummary: '1박스 (남음)',
    note: '100개입 1박스 구매 시 40~50개 여유분 남음',
  },
  {
    count: 25,
    label: '25명',
    pieceRange: '90~100개',
    boxSummary: '1박스',
    note: '100개입 1박스 기준 딱 맞는 분량',
  },
  {
    count: 40,
    label: '40명',
    pieceRange: '150~160개',
    boxSummary: '2박스',
    note: '100개입 2박스 기준 (여유분 40~50개)',
  },
  {
    count: 50,
    label: '50명',
    pieceRange: '180~200개',
    boxSummary: '2박스',
    note: '100개입 2박스 기준 딱 맞는 분량',
  },
]

const CHECKLIST_ITEMS = [
  {
    id: 'individual-pack',
    label: '개별포장 확인',
    detail: '분반별 소분 및 위생 배분을 위해 낱개 개별포장 여부 확인',
  },
  {
    id: 'expiry-photo',
    label: '유통기한 사진',
    detail: '박스 및 낱개 봉투 유통기한 촬영 후 교사 단톡방 공유',
  },
  {
    id: 'allergy-label',
    label: '알레르기 표시',
    detail: '견과류·우유·밀 등 알레르기 유발 성분 사전 확인 및 안내',
  },
  {
    id: 'ziplock-storage',
    label: '지퍼백 보관',
    detail: '남은 간식 습기 방지용 지퍼백·밀폐용기 별도 지참',
  },
] as const

const BLOG_REVIEW_URL = 'https://blog.naver.com/heebee'

export default function ReadyPage() {
  const [selectedCount, setSelectedCount] = useState<number>(25)
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({})

  const activeTier =
    HEADCOUNT_TIERS.find((tier) => tier.count === selectedCount) ??
    HEADCOUNT_TIERS[1]

  const hasBlogUrl = Boolean(BLOG_REVIEW_URL && BLOG_REVIEW_URL.trim().length > 0)

  const toggleCheck = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div
      id="main-content"
      className="min-h-screen bg-[#FAF9F6] text-[#161614] py-10 sm:py-14 px-4 sm:px-6 break-keep print:bg-white print:py-0 print:px-0"
    >
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
        }
        @media print {
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          header,
          nav,
          footer,
          .no-print,
          .fixed {
            display: none !important;
          }
          main {
            padding-top: 0 !important;
            min-height: auto !important;
          }
          .print-sheet {
            box-shadow: none !important;
            border: 1px solid #d6d3cb !important;
            border-radius: 6px !important;
            padding: 14px 16px !important;
            max-width: 100% !important;
            width: 100% !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .print-compact-gap {
            gap: 10px !important;
          }
          .print-compact-section {
            margin-top: 10px !important;
            padding-top: 10px !important;
          }
        }
      `}</style>

      <div className="max-w-3xl mx-auto space-y-6 print:space-y-0">
        {/* 상단 네비게이션 (인쇄 시 숨김) */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <Link
            href="/school"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>교회학교 솔루션으로 돌아가기</span>
          </Link>
          <span className="text-xs font-medium text-[#2F483B]">
            Bunker 100% 무료 사역 도구
          </span>
        </div>

        {/* A4 1장 인쇄 대상 시트 */}
        <div className="print-sheet bg-white rounded-md p-6 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] border border-[#E6E2D9] space-y-7 print:space-y-3">
          {/* 제목 영역 */}
          <header className="border-b border-[#E6E2D9] pb-5 print:pb-2.5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="space-y-2">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E] print:text-[10px]">
                EVENT PREPARATION · 행사 준비물 체크리스트
              </p>
              <h1 className="font-editorial text-[1.65rem] sm:text-[2.1rem] font-medium text-[#161614] tracking-[-0.02em] leading-[1.28] print:text-xl">
                분반 간식 분량표 &amp; 준비물 체크리스트
              </h1>
              <p className="text-[14px] text-[#57534E] leading-relaxed print:text-xs">
                수련회, 성경학교, 분반 간식 때마다 다시 묻는 것을 모아놨어요. 표만 뽑아서 바로 씁니다.
              </p>
            </div>
            <div className="text-xs text-[#8C877E] font-medium shrink-0">
              기준: 100개입 1박스
            </div>
          </header>

          {/* 기능 A: 인원 선택 및 100개입 기준 박스 수 표시 */}
          <section className="space-y-4 print:space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614] print:text-sm">
                01. 인원 선택 (100개입 기준 박스 수)
              </h2>
            </div>

            {/* 인원 선택 버튼 */}
            <div className="no-print grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {HEADCOUNT_TIERS.map((tier) => {
                const isSelected = tier.count === selectedCount
                return (
                  <button
                    key={tier.count}
                    type="button"
                    onClick={() => setSelectedCount(tier.count)}
                    className={`min-h-[44px] px-4 py-2.5 rounded-md text-sm font-medium border transition-colors ${
                      isSelected
                        ? 'bg-[#161614] text-white border-[#161614]'
                        : 'bg-[#FAF9F6] text-[#57534E] border-[#E6E2D9] hover:bg-[#F4F1EA] hover:text-[#161614]'
                    }`}
                  >
                    {tier.label}
                  </button>
                )
              })}
            </div>

            {/* 선택된 인원 요약 */}
            <div className="rounded-md bg-[#F4F1EA] border border-[#E6E2D9] p-4 sm:p-5 print:p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#2F483B]">
                  선택 인원: {activeTier.label}
                </div>
                <div className="font-editorial text-[1.15rem] sm:text-[1.35rem] font-medium text-[#161614] print:text-base">
                  필요 수량 {activeTier.pieceRange} ·{' '}
                  <span className="text-[#2F483B] font-semibold">{activeTier.boxSummary}</span>
                </div>
                <p className="text-xs text-[#57534E]">{activeTier.note}</p>
              </div>
              <div className="inline-flex items-center gap-2 self-start sm:self-center px-3.5 py-2 rounded-md bg-white border border-[#E6E2D9] text-xs font-medium text-[#161614] shrink-0">
                <Package className="w-4 h-4 text-[#2F483B]" />
                <span>100개입 기준 {activeTier.boxSummary}</span>
              </div>
            </div>

            {/* 전체 분량표 */}
            <div className="overflow-x-auto rounded-md border border-[#E6E2D9]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#FAF9F6] text-[#57534E] border-b border-[#E6E2D9]">
                    <th className="py-3 px-3.5 font-medium">인원</th>
                    <th className="py-3 px-3.5 font-medium">필요 수량</th>
                    <th className="py-3 px-3.5 font-medium">100개입 기준</th>
                    <th className="py-3 px-3.5 font-medium">비고</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2D9]">
                  {HEADCOUNT_TIERS.map((tier) => {
                    const isSelected = tier.count === selectedCount
                    return (
                      <tr
                        key={tier.count}
                        onClick={() => setSelectedCount(tier.count)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#F4F1EA]/80 font-medium'
                            : 'bg-white hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <td className="py-3 px-3.5 text-[#161614] font-semibold whitespace-nowrap">
                          {tier.label}
                          {isSelected && (
                            <span className="ml-2 text-[10.5px] px-1.5 py-0.5 rounded bg-[#2F483B] text-white font-medium">
                              선택
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3.5 text-[#161614]">{tier.pieceRange}</td>
                        <td className="py-3 px-3.5 text-[#2F483B] font-semibold">
                          {tier.boxSummary}
                        </td>
                        <td className="py-3 px-3.5 text-[#57534E]">{tier.note}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 기능 B: 체크박스 4개 */}
          <section className="print-compact-section pt-6 border-t border-[#E6E2D9] space-y-4 print:space-y-2">
            <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614] print:text-sm">
              02. 현장 배분 필수 체크리스트
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:gap-2">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(checkedMap[item.id])
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-4 print:p-2.5 rounded-md border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#F4F1EA] border-[#2F483B]'
                        : 'bg-white border-[#E6E2D9] hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(item.id)}
                      className="sr-only"
                    />
                    <span className="mt-0.5 shrink-0">
                      {checked ? (
                        <CheckSquare className="w-5 h-5 text-[#2F483B]" />
                      ) : (
                        <Square className="w-5 h-5 text-[#8C877E]" />
                      )}
                    </span>
                    <div className="space-y-1">
                      <div className="text-[14px] font-semibold text-[#161614] print:text-xs">
                        {item.label}
                      </div>
                      <p className="text-xs text-[#57534E] leading-relaxed print:text-[11px]">
                        {item.detail}
                      </p>
                    </div>
                  </label>
                )
              })}
            </div>
          </section>

          {/* 기능 C: 인쇄 & 연결 버튼 (인쇄 시 숨김) */}
          <div className="no-print pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-sm font-medium transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>A4 1장으로 인쇄하기</span>
            </button>

            {hasBlogUrl ? (
              <a
                href={BLOG_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-sm font-medium transition-colors"
              >
                <ExternalLink className="w-4 h-4 shrink-0 text-[#57534E]" />
                <span>분반 간식 분량표 블로그 보기</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-white text-[#8C877E] border border-[#E6E2D9] text-sm font-medium opacity-50 cursor-not-allowed"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>분반 간식 분량표 블로그 보기</span>
              </button>
            )}

            <Link
              href="/school/notice-writer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-sm font-medium transition-colors"
            >
              <span>공지문 작성기로 이동</span>
            </Link>
          </div>

          {/* 기능 D: 하단 고지 */}
          {/* 삭제 금지: 파트너스 고지 */}
          <div className="print-compact-section pt-5 border-t border-[#E6E2D9] text-xs text-[#8C877E] leading-relaxed print:text-[10px]">
            이 페이지의 구매 링크는 쿠팡 파트너스 글로 연결되며 수수료가 발생할 수 있습니다. 가격은 쿠팡 표시 기준입니다.
          </div>
        </div>
      </div>
    </div>
  )
}
