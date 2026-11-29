'use client'

import { useApp } from '@/lib/dashboard/store'
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export default function SeriesDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const { id } = params
  const { state } = useApp()
  const router = useRouter()
  const srs = state.series.find((s) => s.id === id)

  const sermonList = useMemo(
    () =>
      srs
        ? state.sermons
            .filter((s) => s.seriesId === srs.id)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        : [],
    [state.sermons, srs]
  )

  if (!srs) {
    return (
      <div className="py-16 text-center max-w-md mx-auto">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8">
          <p className="text-[#57534E] text-sm mb-4">시리즈를 찾을 수 없습니다</p>
          <button
            type="button"
            onClick={() => router.push('/dashboard/series')}
            className="text-sm bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2 rounded-md font-medium transition-colors"
          >
            ← 목록으로
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>뒤로</span>
      </button>

      <header className="bg-white border border-[#E6E2D9] rounded-md p-6 sm:p-8 shadow-[0_1px_3px_rgba(22,22,20,0.03)]">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="font-editorial text-[1.5rem] sm:text-[1.85rem] font-medium tracking-[-0.02em] text-[#161614]">
            {srs.name}
          </h1>
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-md border font-medium ${
              srs.status === 'active'
                ? 'bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/20'
                : srs.status === 'completed'
                ? 'bg-[#161614] text-white border-[#161614]'
                : 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]'
            }`}
          >
            {srs.status === 'active' ? '진행 중' : srs.status === 'completed' ? '완료' : '예정'}
          </span>
        </div>
        {srs.description && (
          <p className="text-[14px] text-[#57534E] mt-2.5 leading-relaxed">{srs.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-[#E6E2D9] text-[13px] text-[#8C877E] tabular-nums">
          <span>시작: {srs.startDate ? srs.startDate.replace(/-/g, '.') : '-'}</span>
          <span>종료: {srs.endDate ? srs.endDate.replace(/-/g, '.') : '-'}</span>
          <span className="font-medium text-[#161614]">총 {sermonList.length}편</span>
        </div>
      </header>

      {sermonList.length > 0 ? (
        <section className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-6">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] pb-3 mb-2 border-b border-[#E6E2D9]">
            시리즈 설교 목록 ({sermonList.length}편)
          </h3>
          <div className="divide-y divide-[#E6E2D9]">
            {sermonList.map((sermon, i) => (
              <button
                key={sermon.id}
                type="button"
                onClick={() => router.push(`/dashboard/sermons/${sermon.id}`)}
                className="w-full text-left flex items-center gap-4 py-3.5 px-2 -mx-2 rounded-md hover:bg-[#FAF9F6] transition-colors group"
              >
                <span className="font-editorial text-[13px] text-[#8C877E] w-7 shrink-0 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-editorial text-[15px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors truncate">
                    {sermon.title}
                  </p>
                  <p className="text-[12.5px] text-[#57534E] mt-0.5 tabular-nums">
                    {sermon.date.replace(/-/g, '.')} · {sermon.normalizedPassage} · {sermon.sermonType}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8C877E] group-hover:text-[#161614] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="bg-white border border-[#E6E2D9] rounded-md p-12 text-center">
          <p className="text-[#8C877E] text-sm">이 시리즈에 포함된 설교가 없습니다</p>
        </div>
      )}
    </div>
  )
}
