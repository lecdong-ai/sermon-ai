'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getSeriesById, STATUS_LABELS, STATUS_BADGE } from '@/lib/advanced/seriesData'
import { NOTES, NOTE_TYPE_LABELS, NOTE_TYPE_COLORS } from '@/lib/advanced/notesData'
import { X, ChevronLeft, Calendar, Eye, Sparkles, Plus, Loader2, TrendingUp, BookOpen, Link2, Lightbulb, FileText } from 'lucide-react'

interface InsightsData {
  theologicalBalance: {
    distribution: { topic: string; percentage: number }[]
    insight: string
    suggestion: string
  }
  bibleCoverage: {
    focusedPassages: string[]
    gaps: string[]
    insight: string
  }
  sermonFlow: {
    connections: { from: string; to: string; quality: string; reason: string }[]
    overallFlow: string
  }
  nextSermonSuggestion: {
    passage: string
    title: string
    reason: string
  }
  writingPattern: {
    averageWordCount: number
    trend: string
    insight: string
  }
}

export default function SeriesDetailPage() {
  const params = useParams()
  const router = useRouter()
  const series = getSeriesById(params.seriesId as string)
  const [showInsights, setShowInsights] = useState(false)
  const [showOverview, setShowOverview] = useState(false)
  const [selectedSermonId, setSelectedSermonId] = useState<string | null>(null)
  const [insights, setInsights] = useState<InsightsData | null>(null)
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [insightsError, setInsightsError] = useState<string | null>(null)

  const handleGenerateInsights = async () => {
    setShowInsights(true)
    setLoadingInsights(true)
    setInsightsError(null)
    try {
      const res = await fetch(`/api/advanced/series/${params.seriesId}/insights`)
      const data = await res.json()
      if (data.success) {
        setInsights(data.data)
      } else {
        setInsightsError(data.error || '분석 실패')
      }
    } catch (err: any) {
      setInsightsError(err.message || '알 수 없는 오류')
    } finally {
      setLoadingInsights(false)
    }
  }

  if (!series) {
    return (
      <div className="flex items-center justify-center h-full bg-[#FAF9F6] text-[#57534E] text-sm">
        시리즈를 찾을 수 없습니다
      </div>
    )
  }

  const progress = series.totalSermons > 0 ? Math.round((series.completedSermons / series.totalSermons) * 100) : 0
  const isCompleted = series.completedSermons >= series.totalSermons
  const lastCompletedIdx = series.sermons.reduce((max, s, i) => s.status === 'completed' ? i : max, -1)
  const nextPlannedIdx = series.sermons.findIndex(s => s.status === 'planned')
  const nextSermon = nextPlannedIdx >= 0 ? series.sermons[nextPlannedIdx] : null

  const relatedNotes = NOTES.filter(n => series.relatedNoteIds.includes(n.id))
  const selectedSermon = selectedSermonId ? series.sermons.find(s => s.id === selectedSermonId) : null

  return (
    <div className="min-h-full bg-[#FAF9F6] text-[#161614] pb-16">
      <div className="p-6 md:p-8 max-w-[1200px] mx-auto space-y-6">
        {/* ==================== HEADER ==================== */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#E6E2D9] pb-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <button onClick={() => router.push('/advanced/series')}
                className="text-xs text-[#57534E] hover:text-[#161614] transition-colors flex items-center gap-1 font-medium">
                <ChevronLeft className="w-3.5 h-3.5" />
                시리즈 목록
              </button>
            </div>
            <h1 className="font-editorial text-3xl font-semibold text-[#161614] tracking-tight mt-1">{series.title}</h1>
            <p className="text-sm text-[#57534E] mt-1.5 leading-relaxed">{series.description}</p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {series.themeNames.map(t => (
                <span key={t} className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/20 font-medium">{t}</span>
              ))}
              {series.season && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9] font-medium">{series.season}</span>
              )}
              <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9] font-medium">{series.audience}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => setShowOverview(true)}
              className="flex items-center gap-1.5 bg-white border border-[#E6E2D9] hover:border-[#D5CFC4] text-[#57534E] hover:text-[#161614] text-xs font-medium px-3.5 py-2 rounded-lg transition-colors">
              <Eye className="w-3.5 h-3.5" />
              시리즈 개요
            </button>
            <button onClick={() => handleGenerateInsights()}
              className="flex items-center gap-1.5 bg-[#F4F1EA] border border-[#E6E2D9] hover:bg-[#EAE5DA] text-[#161614] text-xs font-medium px-3.5 py-2 rounded-lg transition-colors">
              <BookOpen className="w-3.5 h-3.5 text-[#2F483B]" />
              시리즈 분석
            </button>
            <button
              className="flex items-center gap-1.5 bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors">
              <Plus className="w-3.5 h-3.5" />
              설교 추가
            </button>
          </div>
        </div>

        {/* ==================== PROGRESS SUMMARY ==================== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-[#E6E2D9] p-4 shadow-xs">
            <div className="text-xs text-[#8C877E] font-medium mb-1">진행률</div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-[#F4F1EA] rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${isCompleted ? 'bg-[#2F483B]' : 'bg-amber-600'}`}
                  style={{ width: `${progress}%` }} />
              </div>
              <span className="font-editorial text-xl font-semibold text-[#161614]">{progress}%</span>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#E6E2D9] p-4 shadow-xs">
            <div className="text-xs text-[#8C877E] font-medium mb-1">완료</div>
            <span className="font-editorial text-xl font-semibold text-[#161614]">{series.completedSermons}/{series.totalSermons}</span>
            <span className="ml-1.5 text-xs text-[#8C877E]">편</span>
          </div>
          <div className="bg-white rounded-xl border border-[#E6E2D9] p-4 shadow-xs">
            <div className="text-xs text-[#8C877E] font-medium mb-1">예정</div>
            <span className="font-editorial text-xl font-semibold text-[#161614]">{series.sermons.filter(s => s.status === 'planned').length}</span>
            <span className="ml-1.5 text-xs text-[#8C877E]">편</span>
          </div>
          <div className="bg-white rounded-xl border border-[#E6E2D9] p-4 shadow-xs">
            <div className="text-xs text-[#8C877E] font-medium mb-1">진행중</div>
            <span className="font-editorial text-xl font-semibold text-[#161614]">{series.sermons.filter(s => s.status === 'writing' || s.status === 'prepare' || s.status === 'research').length}</span>
            <span className="ml-1.5 text-xs text-[#8C877E]">편</span>
          </div>
        </div>

        {/* ==================== ROADMAP ==================== */}
        <div className="bg-white rounded-xl border border-[#E6E2D9] p-6 shadow-xs">
          <h2 className="font-editorial text-base font-semibold text-[#161614] mb-5">설교 로드맵</h2>
          <div className="relative">
            <div className="absolute top-2.5 left-8 right-8 h-0.5 bg-[#E6E2D9]" />
            {lastCompletedIdx >= 0 && (
              <div className="absolute top-2.5 left-8 h-0.5 bg-[#2F483B] transition-all"
                style={{ width: `${((lastCompletedIdx) / (series.sermons.length - 1 || 1)) * 100}%`, maxWidth: 'calc(100% - 64px)' }} />
            )}

            <div className="flex items-start justify-between relative">
              {series.sermons.map((sermon, idx) => {
                const isPast = idx <= lastCompletedIdx
                const isCurrent = idx === lastCompletedIdx + 1 && sermon.status !== 'planned'
                const isPlanned = sermon.status === 'planned'
                const isLastCompleted = idx === lastCompletedIdx

                return (
                  <button key={sermon.id} onClick={() => setSelectedSermonId(sermon.id)}
                    className="flex flex-col items-center gap-2 group relative z-10 flex-1 min-w-0 px-1">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 shrink-0 transition-all
                      ${isPast ? 'bg-[#2F483B] border-[#2F483B]' :
                        isCurrent ? 'bg-amber-600 border-amber-600 ring-2 ring-amber-600/20' :
                        isPlanned ? 'bg-white border-[#D5CFC4] group-hover:border-[#8C877E]' :
                        'bg-amber-100 border-amber-600'}`}>
                      {isPast && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div className="text-center min-w-0">
                      <div className={`text-[11px] font-medium truncate max-w-[90px]
                        ${isPast ? 'text-[#161614]' : isCurrent ? 'text-amber-800 font-semibold' : 'text-[#8C877E]'}`}>
                        {sermon.title}
                      </div>
                      <div className="text-[10px] text-[#8C877E] mt-0.5">{sermon.passage}</div>
                    </div>
                    {isLastCompleted && <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/20 font-medium">최신</span>}
                    {isPlanned && <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#F4F1EA] text-[#8C877E] border border-[#E6E2D9] font-medium">예정</span>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* ==================== SELECTED SERMON DETAIL ==================== */}
        {selectedSermon && (
          <div className="bg-white rounded-xl border border-[#E6E2D9] p-5 shadow-xs">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold
                  ${selectedSermon.status === 'completed' ? 'bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/25' :
                    selectedSermon.status === 'writing' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                    selectedSermon.status === 'planned' ? 'bg-[#F4F1EA] text-[#8C877E] border border-[#E6E2D9]' :
                    'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                  {selectedSermon.order}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#161614]">{selectedSermon.title}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-[#57534E] font-medium">{selectedSermon.passage}</span>
                    <span className="text-[10px] text-[#D5CFC4]">·</span>
                    <span className="text-xs text-[#8C877E]">{selectedSermon.sermonDate}</span>
                    <span className="text-[10px] text-[#D5CFC4]">·</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9] font-medium">
                      {STATUS_LABELS[selectedSermon.status] || selectedSermon.status}
                    </span>
                    {selectedSermon.wordCount > 0 && (
                      <>
                        <span className="text-[10px] text-[#D5CFC4]">·</span>
                        <span className="text-xs text-[#8C877E]">{selectedSermon.wordCount.toLocaleString()}자</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {selectedSermon.status !== 'planned' ? (
                  <button onClick={() => router.push(`/advanced/projects/${selectedSermon.id}`)}
                    className="text-xs text-[#2F483B] hover:underline font-medium px-3 py-1.5 rounded-md hover:bg-[#F4F1EA] transition-colors">
                    설교 열기 →
                  </button>
                ) : (
                  <button
                    className="text-xs text-[#57534E] hover:text-[#2F483B] font-medium px-3 py-1.5 rounded-md hover:bg-[#F4F1EA] transition-colors border border-dashed border-[#D5CFC4]">
                    + 새 프로젝트
                  </button>
                )}
                <button onClick={() => setSelectedSermonId(null)}
                  className="text-[#8C877E] hover:text-[#161614] p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            {selectedSermon.coreMessage && (
              <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg p-3.5 mt-2">
                <div className="text-[11px] font-semibold text-[#2F483B] mb-1">핵심 메시지</div>
                <p className="text-xs text-[#57534E] leading-relaxed">{selectedSermon.coreMessage}</p>
              </div>
            )}
          </div>
        )}

        {/* ==================== OVERVIEW MODAL ==================== */}
        {showOverview && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-8" onClick={() => setShowOverview(false)}>
            <div className="bg-white border border-[#E6E2D9] rounded-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
                <h3 className="font-editorial text-base font-semibold text-[#161614]">시리즈 개요</h3>
                <button onClick={() => setShowOverview(false)} className="text-[#8C877E] hover:text-[#161614] p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2F483B] shrink-0" />
                    <span className="text-xs font-semibold text-[#161614]">시리즈 목적</span>
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed pl-4">{series.purpose}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-600 shrink-0" />
                    <span className="text-xs font-semibold text-[#161614]">대상 청중</span>
                  </div>
                  <div className="pl-4">
                    <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9]">{series.audience}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                    <span className="text-xs font-semibold text-[#161614]">기대되는 열매</span>
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed pl-4">{series.expectedFruit}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 shrink-0" />
                    <span className="text-xs font-semibold text-[#161614]">목회적 노트</span>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 rounded-lg p-3.5 pl-4">
                    <p className="text-xs text-rose-800 leading-relaxed">{series.pastoralNote}</p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2F483B] shrink-0" />
                    <span className="text-xs font-semibold text-[#161614]">주요 주제 분포</span>
                  </div>
                  <div className="space-y-1.5 pl-4">
                    {series.keyTopics.map(kt => (
                      <div key={kt.topic} className="flex items-center gap-2">
                        <span className="text-xs text-[#57534E] w-16 shrink-0">{kt.topic}</span>
                        <div className="flex-1 h-1.5 bg-[#F4F1EA] rounded-full overflow-hidden">
                          <div className="h-full bg-[#2F483B] rounded-full"
                            style={{ width: `${(kt.count / Math.max(...series.keyTopics.map(x => x.count))) * 100}%` }} />
                        </div>
                        <span className="text-[11px] text-[#8C877E] w-4 text-right">{kt.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-[#8C877E] pt-3 border-t border-[#E6E2D9]">
                  <span>시작: {series.createdAt.slice(0, 10)}</span>
                  <span>최종 수정: {series.updatedAt.slice(0, 10)}</span>
                  <span>{series.totalSermons}편 · {series.season}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SERMON LIST ==================== */}
        <div>
          <h2 className="font-editorial text-lg font-semibold text-[#161614] mb-3">설교 목록</h2>
          <div className="space-y-2.5">
            {series.sermons.map((sermon, idx) => {
              const isLastCompleted = idx === lastCompletedIdx
              const isNext = idx === nextPlannedIdx

              return (
                <button key={sermon.id} onClick={() => setSelectedSermonId(sermon.id)}
                  className={`w-full text-left bg-white rounded-xl border overflow-hidden transition-all hover:border-[#2F483B]/40 ${
                    sermon.status === 'planned' ? 'border-dashed border-[#D5CFC4] opacity-80 hover:opacity-100' : 'border-[#E6E2D9]'
                  } ${selectedSermonId === sermon.id ? 'ring-2 ring-[#2F483B]/25 border-[#2F483B]/40' : ''}`}>
                  <div className="flex items-center p-4 gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                      sermon.status === 'completed' ? 'bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/25' :
                      sermon.status === 'writing' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                      sermon.status === 'planned' ? 'bg-[#F4F1EA] text-[#8C877E] border border-[#E6E2D9]' :
                      'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {sermon.order}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#161614]">{sermon.title}</h3>
                        {isLastCompleted && <span className="text-[10px] px-2 py-0.5 rounded bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/20 font-medium">마지막 설교</span>}
                        {isNext && <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">다음 설교</span>}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-[#57534E] font-medium">{sermon.passage}</span>
                        <span className="text-[10px] text-[#D5CFC4]">·</span>
                        <span className="text-xs text-[#8C877E]">{sermon.sermonDate}</span>
                        <span className="text-[10px] text-[#D5CFC4]">·</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9] font-medium">
                          {STATUS_LABELS[sermon.status] || sermon.status}
                        </span>
                      </div>
                      {sermon.status !== 'planned' && (
                        <p className="text-xs text-[#57534E] mt-1 line-clamp-1">{sermon.coreMessage}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {sermon.wordCount > 0 && (
                        <span className="text-xs text-[#8C877E]">{sermon.wordCount.toLocaleString()}자</span>
                      )}
                      {sermon.status !== 'planned' ? (
                        <span onClick={e => { e.stopPropagation(); router.push(`/advanced/projects/${sermon.id}`) }}
                          className="text-xs text-[#2F483B] hover:underline font-medium px-3 py-1.5 rounded-md hover:bg-[#F4F1EA] transition-colors">
                          열기 →
                        </span>
                      ) : (
                        <span className="text-xs text-[#57534E] hover:text-[#2F483B] font-medium px-3 py-1.5 rounded-md hover:bg-[#F4F1EA] transition-colors border border-dashed border-[#D5CFC4]">
                          + 새 프로젝트
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* ==================== RELATED NOTES ==================== */}
        {relatedNotes.length > 0 && (
          <div className="bg-white rounded-xl border border-[#E6E2D9] p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-editorial text-base font-semibold text-[#161614]">연결된 노트 · 인사이트</h2>
              <span className="text-xs text-[#8C877E]">{relatedNotes.length}개</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {relatedNotes.map(note => (
                <div key={note.id}
                  className="border border-[#E6E2D9] bg-[#FAF9F6] rounded-lg p-3.5 hover:border-[#2F483B]/40 transition-colors cursor-pointer"
                  onClick={() => router.push(`/advanced/notes`)}>
                  <div className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-[#2F483B]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#161614] line-clamp-1">{note.title}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded shrink-0 bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9]">
                          {NOTE_TYPE_LABELS[note.type] || note.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#57534E] mt-1 line-clamp-2 leading-relaxed">{note.summary}</p>
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#8C877E]">
                        <span>{note.referenceCount}회 참조</span>
                        {note.starred && <span className="text-amber-600">★</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== NEXT SERMON PLANNER ==================== */}
        {nextSermon && (
          <div className="bg-[#F4F1EA] border border-[#E6E2D9] rounded-xl p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 border border-[#E6E2D9]">
                <Calendar className="w-5 h-5 text-[#2F483B]" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-[#161614]">다음 설교 준비</h3>
                <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                  <strong>{nextSermon.title}</strong> ({nextSermon.passage})이{' '}
                  {nextSermon.sermonDate}로 예정되어 있습니다.
                </p>
                <div className="flex items-center gap-3 mt-3">
                  <button className="bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors">
                    새 프로젝트 시작
                  </button>
                  <button className="text-xs text-[#2F483B] hover:underline font-medium">
                    본문 연구하기 →
                  </button>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-xs text-[#2F483B] font-semibold">{nextSermon.passage}</div>
                <div className="text-[11px] text-[#8C877E] mt-1">{nextSermon.sermonDate}</div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== KEY TOPICS ==================== */}
        <div className="bg-white rounded-xl border border-[#E6E2D9] p-5 shadow-xs">
          <h2 className="font-editorial text-base font-semibold text-[#161614] mb-3">주요 주제 분포</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {series.keyTopics.map(kt => {
              const maxCount = Math.max(...series.keyTopics.map(x => x.count))
              const pct = Math.round((kt.count / maxCount) * 100)
              return (
                <div key={kt.topic} className="flex items-center gap-3">
                  <span className="text-xs text-[#57534E] w-16 shrink-0">{kt.topic}</span>
                  <div className="flex-1 h-2 bg-[#F4F1EA] rounded-full overflow-hidden">
                    <div className="h-full bg-[#2F483B] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-[#8C877E] w-4 text-right">{kt.count}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ==================== INSIGHTS MODAL ==================== */}
        {showInsights && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-8" onClick={() => setShowInsights(false)}>
            <div className="bg-white border border-[#E6E2D9] rounded-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#2F483B]" />
                  <h3 className="font-editorial text-base font-semibold text-[#161614]">시리즈 신학 · 흐름 분석</h3>
                </div>
                <button onClick={() => setShowInsights(false)} className="text-[#8C877E] hover:text-[#161614] p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {loadingInsights ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <Loader2 className="w-8 h-8 text-[#2F483B] animate-spin mb-3" />
                  <p className="text-xs text-[#57534E] font-medium">시리즈 흐름을 분석 중입니다...</p>
                  <p className="text-[11px] text-[#8C877E] mt-1">약 10-15초 소요됩니다</p>
                </div>
              ) : insightsError ? (
                <div className="p-6">
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                    <p className="text-xs text-rose-700 font-medium">{insightsError}</p>
                    <button onClick={handleGenerateInsights} className="mt-3 text-xs text-rose-700 hover:underline font-semibold">다시 시도</button>
                  </div>
                </div>
              ) : insights ? (
                <div className="p-6 space-y-5">
                  {/* Theological Balance */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-3.5 h-3.5 text-[#2F483B]" />
                      <span className="text-xs font-semibold text-[#161614]">신학적 균형</span>
                    </div>
                    <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg p-3.5 space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {insights.theologicalBalance.distribution.map(d => (
                          <span key={d.topic} className="text-[11px] px-2 py-0.5 rounded bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/20 font-medium">
                            {d.topic} {d.percentage}%
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-[#57534E]">{insights.theologicalBalance.insight}</p>
                      <p className="text-xs text-amber-800 inline-flex items-center gap-1">
                        <Lightbulb className="w-3.5 h-3.5" />{insights.theologicalBalance.suggestion}
                      </p>
                    </div>
                  </div>

                  {/* Bible Coverage */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="w-3.5 h-3.5 text-[#2F483B]" />
                      <span className="text-xs font-semibold text-[#161614]">성경 커버리지</span>
                    </div>
                    <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg p-3.5 space-y-2">
                      <div className="flex items-start gap-2">
                        <span className="text-[11px] text-[#8C877E] shrink-0 mt-0.5">집중:</span>
                        <div className="flex flex-wrap gap-1">
                          {insights.bibleCoverage.focusedPassages.map(p => (
                            <span key={p} className="text-[11px] px-2 py-0.5 rounded bg-[#2F483B]/10 text-[#2F483B]">{p}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-[11px] text-[#8C877E] shrink-0 mt-0.5">공백:</span>
                        <div className="flex flex-wrap gap-1">
                          {insights.bibleCoverage.gaps.map(g => (
                            <span key={g} className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">{g}</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#57534E]">{insights.bibleCoverage.insight}</p>
                    </div>
                  </div>

                  {/* Sermon Flow */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Link2 className="w-3.5 h-3.5 text-sky-700" />
                      <span className="text-xs font-semibold text-[#161614]">설교 간 연결</span>
                    </div>
                    <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg p-3.5 space-y-2">
                      {insights.sermonFlow.connections.map((c, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs">
                          <span className="text-[#161614] font-medium">{c.from}</span>
                          <span className="text-[#8C877E]">→</span>
                          <span className="text-[#161614] font-medium">{c.to}</span>
                          <span className={`ml-auto text-[10px] px-2 py-0.5 rounded ${
                            c.quality === 'strong' ? 'bg-[#2F483B]/10 text-[#2F483B]' :
                            c.quality === 'natural' ? 'bg-sky-50 text-sky-800' :
                            'bg-amber-50 text-amber-800'
                          }`}>{c.quality === 'strong' ? '강함' : c.quality === 'natural' ? '자연스러움' : '약함'}</span>
                        </div>
                      ))}
                      <p className="text-xs text-[#57534E] pt-2 border-t border-[#E6E2D9]">{insights.sermonFlow.overallFlow}</p>
                    </div>
                  </div>

                  {/* Next Sermon Suggestion */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
                      <span className="text-xs font-semibold text-[#161614]">다음 설교 제안</span>
                    </div>
                    <div className="bg-[#F4F1EA] border border-[#E6E2D9] rounded-lg p-3.5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-[#2F483B]">{insights.nextSermonSuggestion.passage}</span>
                        <span className="text-xs text-[#161614]">— {insights.nextSermonSuggestion.title}</span>
                      </div>
                      <p className="text-xs text-[#57534E]">{insights.nextSermonSuggestion.reason}</p>
                    </div>
                  </div>

                  {/* Writing Pattern */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-3.5 h-3.5 text-[#57534E]" />
                      <span className="text-xs font-semibold text-[#161614]">원고 패턴</span>
                    </div>
                    <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg p-3.5">
                      <div className="flex items-center gap-6 mb-2">
                        <div>
                          <div className="font-editorial text-xl font-semibold text-[#161614]">{insights.writingPattern.averageWordCount.toLocaleString()}</div>
                          <div className="text-[10px] text-[#8C877E]">평균 글자수</div>
                        </div>
                        <div>
                          <div className={`font-editorial text-xl font-semibold ${
                            insights.writingPattern.trend === 'increasing' ? 'text-[#2F483B]' :
                            insights.writingPattern.trend === 'decreasing' ? 'text-amber-700' : 'text-sky-700'
                          }`}>
                            {insights.writingPattern.trend === 'increasing' ? '↗ 증가' :
                             insights.writingPattern.trend === 'decreasing' ? '↘ 감소' : '→ 안정'}
                          </div>
                          <div className="text-[10px] text-[#8C877E]">추세</div>
                        </div>
                      </div>
                      <p className="text-xs text-[#57534E]">{insights.writingPattern.insight}</p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
