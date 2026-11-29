'use client'

import { useApp } from '@/lib/dashboard/store'
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'
import { Trash2, ArrowRight } from 'lucide-react'

export default function SeriesPage() {
  const { state, deleteSeries } = useApp()
  const router = useRouter()
  const { series, sermons } = state

  const seriesWithCounts = useMemo(
    () =>
      series.map((srs) => {
        const sList = sermons
          .filter((s) => s.seriesId === srs.id)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        return { ...srs, sermonCount: sList.length, sermons: sList }
      }),
    [series, sermons]
  )

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="pb-5 border-b border-[#E6E2D9]">
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
          SERMON SERIES
        </p>
        <h2 className="font-editorial text-[1.5rem] sm:text-[1.75rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
          설교 시리즈
        </h2>
        <p className="text-[13.5px] text-[#57534E] mt-1">
          강해와 주제별로 묶인 설교 시리즈 흐름을 확인합니다.
        </p>
      </div>

      {seriesWithCounts.length === 0 ? (
        <div className="bg-white border border-[#E6E2D9] rounded-md p-12 text-center">
          <p className="text-[#8C877E] text-sm">등록된 시리즈가 없습니다</p>
        </div>
      ) : (
        <div className="space-y-4">
          {seriesWithCounts.map((srs) => (
            <div
              key={srs.id}
              onClick={() => router.push(`/dashboard/series/${srs.id}`)}
              className="bg-white border border-[#E6E2D9] hover:border-[#161614]/35 rounded-md p-5 sm:p-6 transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="font-editorial text-[16.5px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors">
                      {srs.name}
                    </h3>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-md border font-medium ${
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
                    <p className="text-[13px] text-[#57534E] mt-1.5 leading-relaxed">{srs.description}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-2.5 text-[12px] text-[#8C877E] tabular-nums">
                    <span>설교 {srs.sermonCount}편</span>
                    {srs.startDate && <span>시작: {srs.startDate.replace(/-/g, '.')}</span>}
                    {srs.endDate && <span>종료: {srs.endDate.replace(/-/g, '.')}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation()
                      if (confirm(`'${srs.name}' 시리즈를 삭제하시겠습니까?\n시리즈에 속한 설교는 삭제되지 않습니다.`)) {
                        const ok = await deleteSeries(srs.id)
                        if (ok) {
                          alert('삭제되었습니다.')
                        } else {
                          alert('삭제 중 오류가 발생했습니다.')
                        }
                      }
                    }}
                    aria-label="시리즈 삭제"
                    className="p-1.5 rounded-md text-[#8C877E] hover:text-rose-700 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ArrowRight className="w-4 h-4 text-[#8C877E] group-hover:text-[#161614] transition-colors" aria-hidden="true" />
                </div>
              </div>

              {srs.sermons.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[#E6E2D9] flex items-center gap-1.5 flex-wrap">
                  {srs.sermons.map((s) => (
                    <span
                      key={s.id}
                      className="text-[11px] bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E] px-2.5 py-0.5 rounded-md truncate max-w-[160px]"
                    >
                      {s.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
