'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft } from 'lucide-react'

interface SermonDetail {
  id: string
  title: string
  passage: string
  file_name: string
  sermon_date: string
  created_at: string
  book: string | null
  series: string | null
  season: string | null
  result: {
    summary?: {
      title?: string
      passage?: string
      central_topic?: string
      intro?: string
      body?: string
      conclusion?: string
      application?: string
      passage_text?: string
    } | null
    groupDiscussion?: {
      questions?: Array<{ question: string; guide?: string }>
      icebreaker?: string
    } | null
    cardNews?: {
      slides?: Array<{ title: string; content: string }>
    } | null
    sermonScript?: string | null
    shortsScript?: string | null
    pptData?: {
      slides?: Array<{ title: string; content: string }>
    } | null
    hymn_title?: string
    hymn_number?: string
    sermon_title?: string
    sermon_passage?: string
  } | null
}

const SECTIONS = [
  { key: 'summary', label: '설교 요약', has: (r: any) => r?.summary },
  { key: 'groupDiscussion', label: '소그룹 나눔', has: (r: any) => r?.groupDiscussion },
  { key: 'cardNews', label: '카드뉴스', has: (r: any) => r?.cardNews },
  { key: 'sermonScript', label: '설교 대본', has: (r: any) => r?.sermonScript },
  { key: 'shortsScript', label: '쇼츠 대본', has: (r: any) => r?.shortsScript },
  { key: 'pptData', label: 'PPT 개요', has: (r: any) => r?.pptData },
]

export default function UploadedSermonDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const router = useRouter()
  const [sermon, setSermon] = useState<SermonDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState('summary')

  useEffect(() => {
    const sb = createClient()
    sb.auth.getUser().then(({ data }) => {
      if (!data?.user) {
        router.push('/login?redirect=/dashboard/sermons/uploaded/' + id)
        return
      }
      sb
        .from('sermons')
        .select('id, title, passage, file_name, sermon_date, created_at, book, series, season, result')
        .eq('id', id)
        .eq('user_id', data.user.id)
        .single()
        .then(({ data: d, error }) => {
          if (!error && d) setSermon(d as SermonDetail)
          setLoading(false)
        })
    })
  }, [id, router])

  if (loading) {
    return (
      <div className="py-16 text-center">
        <p className="text-[#8C877E] text-sm">설교 자료를 불러오는 중...</p>
      </div>
    )
  }

  if (!sermon) {
    return (
      <div className="py-16 text-center max-w-md mx-auto">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8">
          <p className="text-[#57534E] text-sm mb-4">설교를 찾을 수 없습니다</p>
          <button
            type="button"
            onClick={() => router.push('/dashboard/sermons/uploaded')}
            className="text-sm bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2 rounded-md font-medium transition-colors"
          >
            ← 목록으로
          </button>
        </div>
      </div>
    )
  }

  const result = sermon.result || {}
  const displayTitle = result.sermon_title || sermon.title || sermon.file_name?.replace(/\.[^.]+$/, '') || '제목 없음'
  const displayPassage = result.sermon_passage || sermon.passage || ''

  const availableSections = SECTIONS.filter(s => s.has(result))
  const currentSection = availableSections.find(s => s.key === activeSection)
    ? activeSection
    : (availableSections[0]?.key || 'summary')

  return (
    <div className="space-y-6 max-w-4xl">
      <button
        type="button"
        onClick={() => router.push('/dashboard/sermons/uploaded')}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>업로드된 설교 목록</span>
      </button>

      <header className="bg-white border border-[#E6E2D9] rounded-md p-6 sm:p-8 shadow-[0_1px_3px_rgba(22,22,20,0.03)]">
        <h1 className="font-editorial text-[1.5rem] sm:text-[1.85rem] font-medium tracking-[-0.02em] text-[#161614]">
          {displayTitle}
        </h1>
        {displayPassage && (
          <p className="font-editorial text-[16px] text-[#2F483B] mt-2">{displayPassage}</p>
        )}
        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-[#E6E2D9] text-[13px] text-[#8C877E] tabular-nums">
          <span>{new Date(sermon.created_at).toLocaleDateString('ko-KR')}</span>
          {sermon.season && <span>· {sermon.season}</span>}
          {sermon.series && <span>· {sermon.series}</span>}
        </div>
      </header>

      {availableSections.length === 0 ? (
        <div className="bg-white border border-[#E6E2D9] rounded-md p-12 text-center">
          <p className="text-[#8C877E] text-sm">아직 분석 결과가 없습니다</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-1 border-b border-[#E6E2D9] overflow-x-auto">
            {availableSections.map(s => {
              const isActive = currentSection === s.key
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setActiveSection(s.key)}
                  className={`px-4 py-2.5 text-[13.5px] whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#161614] text-[#161614] font-semibold'
                      : 'border-transparent text-[#57534E] hover:text-[#161614]'
                  }`}
                >
                  {s.label}
                </button>
              )
            })}
          </div>

          <div className="bg-white border border-[#E6E2D9] rounded-md p-6 sm:p-8 shadow-[0_1px_3px_rgba(22,22,20,0.03)]">
            {currentSection === 'summary' && result.summary && (
              <div className="space-y-6">
                {result.summary.central_topic && (
                  <div className="pb-5 border-b border-[#E6E2D9]">
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-2">중심 주제</h3>
                    <p className="font-editorial text-[17px] text-[#161614] leading-relaxed">{result.summary.central_topic}</p>
                  </div>
                )}
                {result.summary.intro && (
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-2">서론</h3>
                    <p className="text-[14.5px] leading-[1.8] text-[#161614] whitespace-pre-wrap">{result.summary.intro}</p>
                  </div>
                )}
                {result.summary.body && (
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-2">본론</h3>
                    <p className="text-[14.5px] leading-[1.8] text-[#161614] whitespace-pre-wrap">{result.summary.body}</p>
                  </div>
                )}
                {result.summary.conclusion && (
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-2">결론</h3>
                    <p className="text-[14.5px] leading-[1.8] text-[#161614] whitespace-pre-wrap">{result.summary.conclusion}</p>
                  </div>
                )}
                {result.summary.application && (
                  <div className="p-4 rounded-md bg-[#F4F1EA] border border-[#E6E2D9]">
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#2F483B] mb-2">적용</h3>
                    <p className="text-[14.5px] leading-[1.8] text-[#161614] whitespace-pre-wrap">{result.summary.application}</p>
                  </div>
                )}
                {result.summary.passage_text && (
                  <blockquote className="pl-4 border-l-2 border-[#2F483B]">
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-2">성경 본문</h3>
                    <p className="font-editorial text-[15px] leading-[1.8] text-[#57534E] whitespace-pre-wrap">{result.summary.passage_text}</p>
                  </blockquote>
                )}
              </div>
            )}

            {currentSection === 'groupDiscussion' && result.groupDiscussion && (
              <div className="space-y-6">
                {result.groupDiscussion.icebreaker && (
                  <div className="p-4 rounded-md bg-[#F4F1EA] border border-[#E6E2D9]">
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-2">아이스브레이커</h3>
                    <p className="text-[14.5px] leading-relaxed text-[#161614]">{result.groupDiscussion.icebreaker}</p>
                  </div>
                )}
                {result.groupDiscussion.questions && result.groupDiscussion.questions.length > 0 && (
                  <div>
                    <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-3">나눔 질문</h3>
                    <div className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                      {result.groupDiscussion.questions.map((q, i) => (
                        <div key={i} className="py-4">
                          <p className="font-editorial text-[15px] font-medium text-[#161614]">Q{i + 1}. {q.question}</p>
                          {q.guide && (
                            <p className="text-[13px] text-[#57534E] mt-1.5 leading-relaxed">{q.guide}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentSection === 'cardNews' && result.cardNews && (
              <div className="space-y-4">
                {result.cardNews.slides && result.cardNews.slides.map((slide, i) => (
                  <div key={i} className="bg-[#FAF9F6] rounded-md p-5 border border-[#E6E2D9]">
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="text-[11px] bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/20 px-2 py-0.5 rounded font-medium tabular-nums">
                        Slide {i + 1}
                      </span>
                      <h4 className="font-editorial text-[15px] font-semibold text-[#161614]">{slide.title}</h4>
                    </div>
                    <p className="text-[14px] text-[#57534E] leading-[1.75] whitespace-pre-wrap">{slide.content}</p>
                  </div>
                ))}
              </div>
            )}

            {currentSection === 'sermonScript' && result.sermonScript && (
              <div className="text-[14.5px] leading-[1.85] text-[#161614] whitespace-pre-wrap">
                {result.sermonScript}
              </div>
            )}

            {currentSection === 'shortsScript' && result.shortsScript && (
              <div className="text-[14.5px] leading-[1.85] text-[#161614] whitespace-pre-wrap">
                {result.shortsScript}
              </div>
            )}

            {currentSection === 'pptData' && result.pptData && (
              <div className="space-y-4">
                {result.pptData.slides && result.pptData.slides.map((slide, i) => (
                  <div key={i} className="bg-[#FAF9F6] rounded-md p-5 border border-[#E6E2D9]">
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="text-[11px] bg-white text-[#57534E] border border-[#E6E2D9] px-2 py-0.5 rounded font-medium tabular-nums">
                        Slide {i + 1}
                      </span>
                      <h4 className="font-editorial text-[15px] font-semibold text-[#161614]">{slide.title}</h4>
                    </div>
                    <p className="text-[14px] text-[#57534E] leading-[1.75] whitespace-pre-wrap">{slide.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
