'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, BookMarked, BookOpen, Calendar, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react'

interface ExpositorySermon {
  id: string
  title: string
  passage: string
  date: string
  status: string
  expositoryPlan?: {
      book?: string
       order?: number
       total?: number
       modelLabel?: string
      bookTheme?: string
      canonicalFlow?: string
      focus?: string
      description?: string
      sectionTitles?: string[]
  }
}

const STATUS_LABELS: Record<string, string> = {
  draft: '연구 시작 전',
  in_progress: '진행 중',
  completed: '완료',
}

export default function ExpositorySeriesPage() {
  const params = useParams()
  const router = useRouter()
  const seriesId = params.seriesId as string
  const [sermons, setSermons] = useState<ExpositorySermon[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/sermons?seriesId=${encodeURIComponent(seriesId)}`)
      .then(async response => {
        const json = await response.json()
        if (!response.ok || !json.success) throw new Error(json.error || '강해 프로젝트를 불러오지 못했습니다.')
        setSermons(json.data || [])
      })
      .catch(err => setError(err.message || '강해 프로젝트를 불러오지 못했습니다.'))
      .finally(() => setLoading(false))
  }, [seriesId])

  const ordered = useMemo(() => [...sermons].sort((a, b) => (a.expositoryPlan?.order || 0) - (b.expositoryPlan?.order || 0)), [sermons])
  const firstPlan = ordered[0]?.expositoryPlan
  const completed = ordered.filter(sermon => sermon.status === 'completed').length
  const nextUpSermon = useMemo(() => {
    return ordered.find(s => s.status !== 'completed') || ordered[0]
  }, [ordered])

  if (loading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="w-7 h-7 text-indigo-400 animate-spin" /></div>
  }

  if (error || ordered.length === 0) {
    return (
      <div className="flex items-center justify-center h-full px-6 bg-[#FAF9F6]">
        <div className="text-center">
          <p className="text-sm text-rose-700 font-semibold mb-3">{error || '강해 프로젝트를 찾을 수 없습니다.'}</p>
          <button onClick={() => router.push('/advanced/projects')} className="text-xs px-4 py-2 rounded-lg bg-[#2F483B] text-white hover:bg-[#23382D] font-medium">프로젝트 목록으로 돌아가기</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full pb-20 bg-[#FAF9F6] text-[#161614]">
      <div className="max-w-[1100px] mx-auto px-6 py-8 space-y-6">
        <div className="border-b border-[#E6E2D9] pb-6">
          <button onClick={() => router.push('/advanced/projects')} className="flex items-center gap-1.5 text-xs text-[#57534E] hover:text-[#161614] font-medium mb-4 cursor-pointer">
            <ArrowLeft className="w-3.5 h-3.5" /> 프로젝트 목록
          </button>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5"><BookMarked className="w-4 h-4 text-[#2F483B]" /><span className="text-[11px] text-[#8C877E] uppercase tracking-[0.16em] font-medium">Expository Bible Project</span></div>
              <h1 className="font-editorial text-3xl font-semibold text-[#161614] tracking-tight">{firstPlan?.book || '성경 한 권'} 강해 프로젝트</h1>
              <p className="text-sm text-[#57534E] mt-1">처음부터 끝까지 본문 순서대로 진행하는 강해 로드맵{firstPlan?.modelLabel ? ` · ${firstPlan.modelLabel}` : ''}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-editorial text-2xl text-[#161614] font-semibold">{completed}<span className="text-sm text-[#8C877E]">/{ordered.length}</span></p>
              <p className="text-xs text-[#57534E] font-medium">진행률 {Math.round((completed / (ordered.length || 1)) * 100)}%</p>
            </div>
          </div>
        </div>

        {/* 이번 주에 바로 준비할 차례인 다음 설교 카드 */}
        {nextUpSermon && (
          <div className="rounded-xl border border-[#2F483B]/25 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/20 text-[11px] font-semibold">
                    다음 작성 차례 ({nextUpSermon.expositoryPlan?.order || 1}/{ordered.length}회차)
                  </span>
                  <span className="text-xs font-semibold text-[#57534E] font-mono">{nextUpSermon.passage}</span>
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#161614]">{nextUpSermon.title}</h3>
                <p className="text-xs text-[#57534E] leading-relaxed line-clamp-2">{nextUpSermon.expositoryPlan?.focus || nextUpSermon.expositoryPlan?.description}</p>
              </div>
              <button
                onClick={() => router.push(`/advanced/projects/${nextUpSermon.id}?tab=overview`)}
                className="px-5 py-2.5 rounded-lg bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium transition-all flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <span>이번 회차 설교 작성하기</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {firstPlan?.bookTheme && <div className="rounded-xl border border-[#E6E2D9] bg-white p-5 text-xs text-[#57534E] leading-relaxed">{firstPlan.bookTheme}</div>}
        {firstPlan?.canonicalFlow && <div className="rounded-xl border border-[#E6E2D9] bg-[#F4F1EA] p-5 text-xs text-[#57534E] leading-relaxed">{firstPlan.canonicalFlow}</div>}

        <div className="rounded-xl border border-[#E6E2D9] bg-white overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-[#E6E2D9] flex items-center justify-between bg-[#FAF9F6]"><div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#2F483B]" /><h2 className="text-sm text-[#161614] font-semibold">강해 설교 로드맵 전체 목록</h2></div><span className="text-xs text-[#8C877E] font-medium">{ordered.length}개 본문 단위</span></div>
          <div className="divide-y divide-[#E6E2D9]">
            {ordered.map(sermon => {
              const plan = sermon.expositoryPlan
              const isCompleted = sermon.status === 'completed'
              const isNext = nextUpSermon?.id === sermon.id
              return (
                <button key={sermon.id} onClick={() => router.push(`/advanced/projects/${sermon.id}?tab=overview`)} className={`w-full text-left px-5 py-4 flex items-start gap-4 hover:bg-[#FAF9F6] transition-colors group ${isNext ? 'bg-[#F4F1EA]/60' : ''}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 border ${isCompleted ? 'bg-[#2F483B]/10 border-[#2F483B]/25 text-[#2F483B]' : isNext ? 'bg-[#2F483B] border-[#2F483B] text-white' : 'bg-[#F4F1EA] border-[#E6E2D9] text-[#57534E]'}`}>{isCompleted ? <CheckCircle2 className="w-4 h-4" /> : plan?.order}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm text-[#161614] font-semibold group-hover:text-[#2F483B]">{sermon.title}</h3>
                      <span className="text-xs text-[#57534E] font-medium">{sermon.passage}</span>
                      {isNext && <span className="text-[10px] px-2 py-0.5 rounded bg-[#2F483B]/10 text-[#2F483B] font-semibold border border-[#2F483B]/20">작성 순서</span>}
                    </div>
                    <p className="text-xs text-[#57534E] mt-1 leading-relaxed line-clamp-2">{plan?.focus}</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-[#8C877E]">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{sermon.date || '날짜 미정'}</span>
                      <span>{STATUS_LABELS[sermon.status] || sermon.status}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8C877E] group-hover:text-[#2F483B] mt-2 shrink-0" />
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
