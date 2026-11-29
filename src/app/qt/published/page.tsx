import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { BookOpen } from 'lucide-react'
import { GenerationTabs } from '@/components/qt/GenerationTabs'
import { GenerationCard } from '@/components/qt/GenerationCard'
import {
  getGenerationalQts,
  type Generation,
  getGenerationLabel,
} from '@/lib/data/generational-qt'

export const metadata: Metadata = {
  title: '세대별 큐티 자료',
  description: '초등부부터 장년부까지, 각 세대에 맞춘 큐티 자료를 만나보세요.',
}

const PUBLISHED_FEATURES = [
  {
    index: '01',
    title: '세대별 맞춤 구성',
    desc: '유아·청소년부터 청년, 장년까지 각 세대의 눈높이에 맞춘 묵상 자료를 제공합니다.',
  },
  {
    index: '02',
    title: '비로그인 무료 내려받기',
    desc: '모든 발행 큐티 모음집은 별도 가입이나 결제 없이 자유롭게 열람·다운로드할 수 있습니다.',
  },
  {
    index: '03',
    title: '인쇄 및 공유 최적화',
    desc: 'PDF와 이미지 형식으로 제공되어 주일학교 인쇄물이나 부서 나눔방에 바로 활용할 수 있습니다.',
  },
] as const

export default async function GenerationalQtListPage({
  searchParams,
}: {
  searchParams: { generation?: string }
}) {
  const activeGen = searchParams.generation as Generation | undefined
  const items = await getGenerationalQts(activeGen)
  const genLabel = activeGen ? getGenerationLabel(activeGen) : null

  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* Editorial Header */}
      <section className="pt-10 pb-9 sm:pt-14 sm:pb-11 border-b border-[#E6E2D9] bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                GENERATIONAL QT · 발행 큐티 모음집
              </p>
              <h1 className="font-editorial text-[1.9rem] sm:text-[2.45rem] font-medium text-[#161614] tracking-[-0.025em] leading-[1.26]">
                {genLabel ? `${genLabel} 큐티 자료` : '세대별 큐티 자료'}
              </h1>
              <p className="text-[15px] text-[#57534E] leading-[1.75]">
                {genLabel
                  ? `${genLabel}을 위한 큐티 자료입니다. 말씀과 함께 자라는 은혜의 시간이 되세요.`
                  : '각 세대에 맞춘 큐티 자료를 제공합니다. 중고등부, 청년부, 장년부 중 선택하여 자료를 내려받으세요.'}
              </p>
            </div>

            <Link
              href="/qt/admin"
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-[13.5px] font-medium transition-colors shrink-0 self-start md:self-auto"
            >
              관리자 업로드 →
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8">
        {/* Underlined Tabs */}
        <Suspense fallback={<div className="h-11 border-b border-[#E6E2D9]" />}>
          <GenerationTabs />
        </Suspense>

        {/* Sub-info bar */}
        <div className="flex items-center justify-between text-[13px] text-[#8C877E]">
          <p>
            총 <span className="font-medium text-[#161614]">{items.length}</span>개의 발행 자료
            {genLabel && ` · ${genLabel}`}
          </p>
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className="bg-white border border-[#E6E2D9] rounded-md py-16 px-6 text-center space-y-3">
            <div className="w-11 h-11 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] mx-auto flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#57534E]" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="font-editorial text-[1.15rem] font-medium text-[#161614]">
                {activeGen
                  ? `아직 ${getGenerationLabel(activeGen)} 큐티 자료가 없습니다`
                  : '아직 업로드된 큐티 자료가 없습니다'}
              </p>
              <p className="text-[13.5px] text-[#57534E]">
                큐티 자료는 관리자 페이지에서 업로드할 수 있습니다.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <GenerationCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Editorial Feature Strip */}
        <section className="pt-10 border-t border-[#E6E2D9]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {PUBLISHED_FEATURES.map((feat) => (
              <div
                key={feat.index}
                className="bg-white rounded-md border border-[#E6E2D9] p-6 space-y-2"
              >
                <span className="font-editorial text-[13px] text-[#8C877E]">
                  {feat.index}
                </span>
                <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614]">
                  {feat.title}
                </h2>
                <p className="text-[13.5px] text-[#57534E] leading-[1.7]">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
