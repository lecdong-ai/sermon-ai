'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  FileText,
  Layers3,
  Lightbulb,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react'

const QUICK_PASSAGES = [
  '시편 23:1-6',
  '에베소서 2:1-10',
  '누가복음 15:11-24',
  '마태복음 11:28-30',
]

const QUICK_TITLES = [
  '지친 영혼을 회복하시는 하나님',
  '은혜로 다시 시작하는 삶',
  '돌아오는 자를 기다리시는 아버지',
]

const PREP_STEPS = [
  {
    title: '주제와 본문 정리',
    desc: '설교 제목과 성경 본문만 입력하면 준비의 방향이 또렷해집니다.',
    icon: FileText,
  },
  {
    title: 'AI 추천으로 보완',
    desc: '입력이 막힐 때 제목과 본문을 서로 추천받아 흐름을 빠르게 잡을 수 있습니다.',
    icon: Wand2,
  },
  {
    title: '워크스페이스 시작',
    desc: '생성 직후 본문 관찰, 메시지 정리, 개요 작성 단계로 바로 이어집니다.',
    icon: Layers3,
  },
]

const BENEFITS = [
  '다음 주일 날짜가 기본값으로 자동 설정됩니다.',
  'AI가 제목과 본문을 서로 맥락에 맞게 추천합니다.',
  '입력 후 바로 설교 워크스페이스로 이동합니다.',
]

interface SuggestionItem {
  value: string
  reason: string
}

function SuggestionCard({ item, onPick }: { item: SuggestionItem; onPick: (value: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(item.value)}
      className="group w-full rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-4 py-3 text-left transition-colors hover:border-[#2F483B] hover:bg-white"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#2F483B]/30 bg-[#2F483B]/10 text-[#2F483B]">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <span className="font-editorial block text-[14.5px] font-semibold text-[#161614]">{item.value}</span>
          <span className="mt-1 block text-[12.5px] leading-relaxed text-[#57534E]">{item.reason}</span>
        </div>
      </div>
    </button>
  )
}

export default function NewSermonPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [passage, setPassage] = useState('')
  const [sermonDate, setSermonDate] = useState(() => {
    const d = new Date()
    const day = d.getDay()
    const nextSunday = new Date(d)
    nextSunday.setDate(d.getDate() + (7 - day) % 7)
    return nextSunday.toISOString().split('T')[0]
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [recentTitles, setRecentTitles] = useState<string[]>([])
  const [recentPassages, setRecentPassages] = useState<string[]>([])
  const [loadingRecent, setLoadingRecent] = useState(true)

  useEffect(() => {
    fetch('/api/sermons')
      .then(r => r.json())
      .then(data => {
        const sermons = data.data || data.sermons || []
        const titles = Array.from(new Set(sermons.map((s: any) => s.title).filter(Boolean))).slice(0, 5) as string[]
        const passages = Array.from(new Set(sermons.map((s: any) => s.normalizedPassage || s.passage).filter(Boolean))).slice(0, 5) as string[]
        setRecentTitles(titles)
        setRecentPassages(passages)
      })
      .catch(() => {})
      .finally(() => setLoadingRecent(false))
  }, [])
  const [suggesting, setSuggesting] = useState<'title' | 'passage' | null>(null)
  const [suggestions, setSuggestions] = useState<{
    field: 'title' | 'passage'
    items: SuggestionItem[]
  } | null>(null)

  const handleSuggest = async (field: 'title' | 'passage') => {
    setSuggesting(field)
    setError('')

    const body = field === 'title' ? { passage: passage.trim() } : { title: title.trim() }

    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()

      if (json.success && json.suggestions?.length) {
        setSuggestions({ field, items: json.suggestions })
      } else {
        setError(json.error || '추천 실패')
      }
    } catch {
      setError('네트워크 오류')
    } finally {
      setSuggesting(null)
    }
  }

  const pickSuggestion = (value: string) => {
    if (!suggestions) return
    if (suggestions.field === 'title') setTitle(value)
    else setPassage(value)
    setSuggestions(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('제목을 입력해주세요.')
      return
    }
    if (!passage.trim()) {
      setError('성경본문을 입력해주세요.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const res = await fetch('/api/sermons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          passage: passage.trim(),
          sermon_date: sermonDate,
        }),
      })
      const json = await res.json()

      if (json.success) {
        router.push(`/sermon/${json.data.id}`)
      } else {
        setError(json.error || '생성 실패')
      }
    } catch {
      setError('네트워크 오류')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.06fr_0.94fr] lg:items-start">
          {/* Left Editorial Overview */}
          <div className="space-y-6">
            <section className="bg-white rounded-md p-6 sm:p-8 lg:p-10 border border-[#E6E2D9]">
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E] mb-3">
                NEW SERMON STUDIO
              </p>

              <div className="max-w-2xl">
                <h1 className="font-editorial text-[clamp(1.6rem,3.4vw,2.5rem)] font-medium leading-[1.25] tracking-[-0.02em] text-[#161614]">
                  목회자의 묵상과 말씀 준비를 돕는
                  <br />
                  <span className="text-[#2F483B]">단정한 설교 노트</span>
                </h1>
                <p className="mt-4 max-w-xl text-[15px] leading-[1.75] text-[#57534E]">
                  제목과 성경 본문, 설교 날짜만 정리하면 바로 설교 작성 워크스페이스로 이어집니다.
                  막막한 시작 대신, 말씀에 집중할 수 있는 출발점을 만들어 드립니다.
                </p>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3 pt-6 border-t border-[#E6E2D9]">
                <div>
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#2F483B]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="font-editorial text-[14.5px] font-semibold text-[#161614]">AI 추천</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#57534E]">
                    본문 기반 제목 추천, 제목 기반 본문 추천을 바로 사용할 수 있습니다.
                  </p>
                </div>
                <div>
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#2F483B]">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="font-editorial text-[14.5px] font-semibold text-[#161614]">주일 기본값</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#57534E]">
                    다가오는 주일 날짜가 자동으로 채워져 다음 설교 준비에 바로 들어갈 수 있습니다.
                  </p>
                </div>
                <div>
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#2F483B]">
                    <Layers3 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="font-editorial text-[14.5px] font-semibold text-[#161614]">즉시 워크스페이스</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#57534E]">
                    생성 후 곧바로 본문 관찰, 개요 작성, 원고 정리 단계로 이동합니다.
                  </p>
                </div>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-3">
              {PREP_STEPS.map((step, index) => {
                const Icon = step.icon
                return (
                  <div
                    key={step.title}
                    className="rounded-md border border-[#E6E2D9] bg-white p-5"
                  >
                    <div className="mb-3.5 flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-medium tracking-[0.14em] text-[#8C877E]">
                        STEP 0{index + 1}
                      </span>
                    </div>
                    <p className="font-editorial text-[15px] font-semibold text-[#161614]">{step.title}</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#57534E]">{step.desc}</p>
                  </div>
                )
              })}
            </section>

            <section className="rounded-md border border-[#E6E2D9] bg-[#F4F1EA] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white border border-[#E6E2D9] text-[#2F483B]">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-editorial text-[15.5px] font-semibold text-[#161614]">입력을 더 잘 시작하는 방법</p>
                  <div className="mt-2.5 space-y-2">
                    {BENEFITS.map((item) => (
                      <div key={item} className="flex items-start gap-2.5 text-[13.5px] text-[#57534E]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2F483B]" />
                        <span className="leading-relaxed">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Sticky Form Sheet */}
          <section className="lg:sticky lg:top-6">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-md border border-[#E6E2D9] p-6 shadow-[0_6px_24px_rgba(22,22,20,0.04)] sm:p-8"
            >
              <div className="mb-6 flex items-start justify-between gap-4 pb-5 border-b border-[#E6E2D9]">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#8C877E] mb-1.5">
                    SERMON BRIEF
                  </p>
                  <h2 className="font-editorial text-[22px] font-medium tracking-[-0.02em] text-[#161614]">
                    새 설교 준비
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#57534E]">
                    필수 정보만 입력하면 바로 설교 작성 스튜디오가 열립니다.
                  </p>
                </div>
                <div className="hidden h-10 w-10 items-center justify-center rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] sm:flex shrink-0">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label className="text-[13.5px] font-semibold text-[#161614]">설교 제목 *</label>
                    {passage.trim() && (
                      <button
                        type="button"
                        onClick={() => handleSuggest('title')}
                        disabled={suggesting !== null}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#2F483B]/10 px-2.5 py-1 text-[12px] font-medium text-[#2F483B] transition-colors hover:bg-[#2F483B]/15 disabled:opacity-50 border border-[#2F483B]/20"
                      >
                        {suggesting === 'title' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                        AI 제목 추천
                      </button>
                    )}
                  </div>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: 은혜는 무너진 마음을 다시 세웁니다"
                    autoFocus
                    className="w-full rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-3.5 py-2.5 text-[14.5px] text-[#161614] placeholder:text-[#8C877E] focus:border-[#161614] focus:bg-white focus:outline-none transition-colors"
                  />
                  {recentTitles.length > 0 && (
                    <div className="mt-2.5">
                      <p className="mb-1.5 text-[11px] font-medium text-[#8C877E]">최근 입력한 제목</p>
                      <div className="flex flex-wrap gap-1.5">
                        {recentTitles.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setTitle(item)}
                            className="rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-2.5 py-1 text-[12px] font-medium text-[#57534E] transition-colors hover:border-[#161614]/40 hover:bg-[#F4F1EA] hover:text-[#161614]"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {recentTitles.length === 0 && !loadingRecent && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {QUICK_TITLES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTitle(item)}
                          className="rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-2.5 py-1 text-[12px] font-medium text-[#57534E] transition-colors hover:border-[#161614]/40 hover:bg-[#F4F1EA] hover:text-[#161614]"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  )}
                  {suggestions?.field === 'title' && (
                    <div className="mt-3 space-y-2">
                      {suggestions.items.map((item, i) => (
                        <SuggestionCard key={i} item={item} onPick={pickSuggestion} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E6E2D9]">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label className="text-[13.5px] font-semibold text-[#161614]">성경 본문 *</label>
                    {title.trim() && (
                      <button
                        type="button"
                        onClick={() => handleSuggest('passage')}
                        disabled={suggesting !== null}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#2F483B]/10 px-2.5 py-1 text-[12px] font-medium text-[#2F483B] transition-colors hover:bg-[#2F483B]/15 disabled:opacity-50 border border-[#2F483B]/20"
                      >
                        {suggesting === 'passage' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                        AI 본문 추천
                      </button>
                    )}
                  </div>
                  <input
                    value={passage}
                    onChange={(e) => setPassage(e.target.value)}
                    placeholder="예: 마태복음 11:28-30"
                    className="w-full rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-3.5 py-2.5 text-[14.5px] text-[#161614] placeholder:text-[#8C877E] focus:border-[#161614] focus:bg-white focus:outline-none transition-colors"
                  />
                  {recentPassages.length > 0 && (
                    <div className="mt-2.5">
                      <p className="mb-1.5 text-[11px] font-medium text-[#8C877E]">최근 입력한 본문</p>
                      <div className="flex flex-wrap gap-1.5">
                        {recentPassages.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setPassage(item)}
                            className="rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-2.5 py-1 text-[12px] font-medium text-[#57534E] transition-colors hover:border-[#161614]/40 hover:bg-[#F4F1EA] hover:text-[#161614]"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {recentPassages.length === 0 && !loadingRecent && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {QUICK_PASSAGES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPassage(item)}
                          className="rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-2.5 py-1 text-[12px] font-medium text-[#57534E] transition-colors hover:border-[#161614]/40 hover:bg-[#F4F1EA] hover:text-[#161614]"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  )}
                  {suggestions?.field === 'passage' && (
                    <div className="mt-3 space-y-2">
                      {suggestions.items.map((item, i) => (
                        <SuggestionCard key={i} item={item} onPick={pickSuggestion} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E6E2D9]">
                  <label className="mb-2 flex items-center gap-2 text-[13.5px] font-semibold text-[#161614]">
                    <CalendarDays className="h-4 w-4 text-[#2F483B]" aria-hidden="true" />
                    설교 날짜
                  </label>
                  <input
                    type="date"
                    value={sermonDate}
                    onChange={(e) => setSermonDate(e.target.value)}
                    className="w-full rounded-md border border-[#E6E2D9] bg-[#FAF9F6] px-3.5 py-2.5 text-[14.5px] text-[#161614] focus:border-[#161614] focus:bg-white focus:outline-none transition-colors"
                  />
                  <p className="mt-1.5 text-[12px] text-[#8C877E]">기본값은 다음 주일로 자동 설정됩니다.</p>
                </div>

                {error && (
                  <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-800">
                    {error}
                  </div>
                )}

                <div className="rounded-md border border-[#E6E2D9] bg-[#F4F1EA] p-4">
                  <p className="text-[12.5px] font-semibold text-[#161614]">생성 후 바로 열리는 항목</p>
                  <div className="mt-2 grid gap-2 text-[12.5px] text-[#57534E] sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2F483B]" />
                      본문 관찰과 핵심 메시지 정리
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2F483B]" />
                      개요와 적용 포인트 작성
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    const params = new URLSearchParams()
                    if (title) params.set('title', title)
                    if (passage) params.set('passage', passage)
                    if (sermonDate) params.set('date', sermonDate)
                    router.push(`/dashboard/sermons/new?${params.toString()}`)
                  }}
                  className="group flex w-full items-center justify-center gap-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] px-5 py-3.5 text-[14.5px] font-medium text-white transition-colors disabled:opacity-50"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>새 설교 시작하기</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
