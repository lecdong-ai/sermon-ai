'use client'

import { useState, useEffect, useCallback } from 'react'
import { Upload, AlertCircle, Presentation, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import WorkspaceStatsCard from './WorkspaceStatsCard'
import WorkspaceListCard, { type WorkspaceSermon } from './WorkspaceListCard'
import EmptyWorkspace from './EmptyWorkspace'

interface Props {
  onUpload: () => void
  refreshKey?: number
}

interface DashboardData {
  stats: {
    total: number
    completed: number
    inProgress: number
    notStarted: number
  }
  sermons: WorkspaceSermon[]
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-md border border-[#E6E2D9] p-5 animate-pulse">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="h-4 bg-[#F4F1EA] rounded w-2/3" />
        <div className="h-5 bg-[#F4F1EA] rounded w-16" />
      </div>
      <div className="h-3 bg-[#F4F1EA] rounded w-1/2 mb-3" />
      <div className="h-3 bg-[#F4F1EA] rounded w-full mb-1.5" />
      <div className="h-3 bg-[#F4F1EA] rounded w-4/5 mb-3" />
      <div className="h-1.5 bg-[#F4F1EA] rounded-full w-full mt-3" />
    </div>
  )
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-md p-5 border border-[#E6E2D9] animate-pulse">
          <div className="w-8 h-8 rounded-md bg-[#F4F1EA] mb-3" />
          <div className="h-7 bg-[#F4F1EA] rounded w-12 mb-1" />
          <div className="h-3 bg-[#F4F1EA] rounded w-16" />
        </div>
      ))}
    </div>
  )
}

export default function WorkspaceDashboard({ onUpload, refreshKey = 0 }: Props) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/school/api/workspace')
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || '데이터를 불러올 수 없습니다.')
      }
      const json = await res.json()
      setData(json.data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData, refreshKey])

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6 mb-8">
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              SERMON WORKSPACE
            </p>
            <h1 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
              설교 워크스페이스
            </h1>
            <p className="text-[14px] text-[#57534E]">
              설교 원고를 올리면 요약, 나눔 질문, 카드뉴스, 대본까지 한 흐름으로 정리합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onUpload}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2.5 text-[14px] font-medium transition-colors self-start sm:self-auto"
          >
            <Upload className="w-4 h-4" />
            <span>설교원고 업로드</span>
          </button>
        </div>

        {/* PPT Studio Banner (Editorial Stone Paper Card) */}
        <Link
          href="/school/ppt-studio"
          className="block mb-8 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] hover:border-[#161614]/40 p-5 sm:p-6 transition-colors group"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-11 h-11 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center shrink-0 text-[#2F483B]">
                <Presentation className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-editorial text-[1.05rem] font-semibold text-[#161614] leading-tight">
                  예배 PPT 스튜디오
                </p>
                <p className="text-[13px] text-[#57534E] mt-1">
                  설교 흐름에 맞춘 16:9 슬라이드 구조화와 예배 이미지 제작을 바로 시작합니다.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#161614] shrink-0">
              <span className="hidden sm:inline">스튜디오 열기</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </Link>

        {/* Error */}
        {error && !loading && (
          <div className="max-w-lg mx-auto py-16 text-center">
            <div className="bg-white border border-[#E6E2D9] p-8 rounded-md space-y-4">
              <div className="w-12 h-12 rounded-md bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto">
                <AlertCircle className="w-5 h-5 text-[#991B1B]" />
              </div>
              <h2 className="font-editorial text-[1.15rem] font-semibold text-[#161614]">
                불러오기 실패
              </h2>
              <p className="text-[14px] text-[#57534E]">{error}</p>
              <button
                type="button"
                onClick={fetchData}
                className="inline-flex items-center justify-center min-h-[44px] rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2.5 text-[14px] font-medium transition-colors"
              >
                다시 시도
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <>
            <StatsSkeleton />
            <div className="mt-8">
              <div className="h-5 bg-[#F4F1EA] rounded w-24 mb-4 animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Data */}
        {!loading && !error && data && data.sermons.length > 0 && (
          <>
            <WorkspaceStatsCard stats={data.stats} />

            <div className="mt-10">
              <div className="flex items-center justify-between mb-4 border-b border-[#E6E2D9] pb-3">
                <h2 className="font-editorial text-[1.15rem] font-semibold text-[#161614]">
                  최근 설교 ({data.sermons.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.sermons.map((sermon, i) => (
                  <WorkspaceListCard key={sermon.id} sermon={sermon} index={i} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Empty */}
        {!loading && !error && data && data.sermons.length === 0 && (
          <div className="bg-white rounded-md border border-[#E6E2D9]">
            <EmptyWorkspace onUpload={onUpload} />
          </div>
        )}
      </div>
    </div>
  )
}
