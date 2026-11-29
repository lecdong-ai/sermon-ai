'use client'

import { useState, useCallback, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, AlertCircle, X, Plus, ArrowLeft } from 'lucide-react'
import type { StudyGuideInput } from '@/types'

export default function NewStudyGuidePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="relative w-9 h-9">
          <div className="absolute inset-0 rounded-full border-2 border-[#E6E2D9]" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#161614] animate-spin" />
        </div>
      </div>
    }>
      <NewStudyGuideForm />
    </Suspense>
  )
}

const AGE_GROUPS = [
  { value: '', label: '선택 안 함' },
  { value: '청소년', label: '청소년' },
  { value: '청년', label: '청년' },
  { value: '30~40대', label: '30~40대' },
  { value: '장년', label: '장년' },
  { value: '통합', label: '통합' },
]

const ATMOSPHERES = [
  { value: '', label: '선택 안 함' },
  { value: '균형', label: '균형' },
  { value: '진지한 나눔 중심', label: '진지한 나눔 중심' },
  { value: '가벼운 교제 중심', label: '가벼운 교제 중심' },
]

function NewStudyGuideForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sermonId = searchParams?.get('sermonId')

  const [loading, setLoading] = useState(false)
  const [prefilling, setPrefilling] = useState(false)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [passage, setPassage] = useState('')
  const [sermonText, setSermonText] = useState('')
  const [ageGroup, setAgeGroup] = useState('')
  const [atmosphere, setAtmosphere] = useState('')
  const [emphasis, setEmphasis] = useState<string[]>([])
  const [avoid, setAvoid] = useState<string[]>([])
  const [emphasisInput, setEmphasisInput] = useState('')
  const [avoidInput, setAvoidInput] = useState('')

  useEffect(() => {
    if (!sermonId) return
    setPrefilling(true)
    fetch(`/api/sermons/${sermonId}`)
      .then(r => r.json())
      .then(response => {
        if (!response.success) return
        const sermon = response.data
        if (sermon?.id) {
          setTitle(sermon.title || '')
          setPassage(sermon.normalizedPassage || sermon.passage || '')
          const manuscript = sermon.manuscript || sermon.result?.manuscript || ''
          const rawText = sermon.raw_text || ''
          setSermonText(manuscript || rawText || '')
        }
      })
      .catch(() => {})
      .finally(() => setPrefilling(false))
  }, [sermonId])

  const canSubmit = title.trim() && passage.trim() && sermonText.trim().length >= 100 && !loading && !prefilling

  const addTag = (list: string[], setter: (v: string[]) => void, input: string, setInput: (v: string) => void, max: number) => {
    const val = input.trim()
    if (val && !list.includes(val) && list.length < max) {
      setter([...list, val])
    }
    setInput('')
  }

  const removeTag = (list: string[], setter: (v: string[]) => void, idx: number) => {
    setter(list.filter((_, i) => i !== idx))
  }

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return
    setLoading(true)
    setError('')

    const input: StudyGuideInput = {
      title: title.trim(),
      passage: passage.trim(),
      sermonText: sermonText.trim(),
      ageGroup: ageGroup || undefined,
      atmosphere: atmosphere || undefined,
      emphasis: emphasis.length ? emphasis : undefined,
      avoid: avoid.length ? avoid : undefined,
    }

    try {
      const res = await fetch('/api/study-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const json = await res.json()
      if (!json.success) {
        setError(json.error || '생성에 실패했습니다.')
        return
      }
      router.push(`/study-guide/${json.data.id}`)
    } catch {
      setError('네트워크 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }, [canSubmit, title, passage, sermonText, ageGroup, atmosphere, emphasis, avoid, router])

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="pb-6 mb-8 border-b border-[#E6E2D9]">
          <Link
            href="/study-guide"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#57534E] hover:text-[#161614] mb-3 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>리더가이드 목록으로</span>
          </Link>
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            CREATE LEADER GUIDE
          </p>
          <h1 className="font-editorial text-[1.6rem] sm:text-[1.9rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
            소그룹 리더가이드 생성
          </h1>
          <p className="text-[14px] text-[#57534E] mt-1">
            설교 원고를 입력하면 질문 의도와 예상 응답이 담긴 나눔 교재를 구성합니다.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2.5 p-4 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[14px]">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* 필수 입력 */}
          <section className="p-6 sm:p-8 rounded-md bg-white border border-[#E6E2D9]">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#8C877E] pb-3 mb-5 border-b border-[#E6E2D9]">
              필수 정보
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-[13.5px] font-semibold text-[#161614] mb-1.5">설교 제목</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="예: 은혜로 말미암은 구원"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] placeholder:text-[#8C877E] outline-none focus:bg-white focus:border-[#161614] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-semibold text-[#161614] mb-1.5">성경본문</label>
                <input
                  value={passage}
                  onChange={e => setPassage(e.target.value)}
                  placeholder="예: 에베소서 2:1-10"
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] placeholder:text-[#8C877E] outline-none focus:bg-white focus:border-[#161614] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-semibold text-[#161614] mb-1.5">설교원고</label>
                <textarea
                  value={sermonText}
                  onChange={e => setSermonText(e.target.value)}
                  placeholder="설교 원고 전문을 입력해주세요 (최소 100자 이상)"
                  rows={10}
                  className="w-full px-3.5 py-3 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] placeholder:text-[#8C877E] outline-none focus:bg-white focus:border-[#161614] transition-colors resize-y leading-[1.8]"
                />
                <p className="text-[12px] text-[#8C877E] mt-1.5 tabular-nums">
                  {prefilling ? (
                    <span className="text-[#2F483B] font-medium">설교 데이터를 불러오는 중...</span>
                  ) : (
                    <>
                      {sermonText.length.toLocaleString()}자
                      {sermonText.trim().length > 0 && sermonText.trim().length < 100 && (
                        <span className="text-rose-700 ml-2">최소 100자 이상 필요합니다</span>
                      )}
                    </>
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* 선택 입력 */}
          <section className="p-6 sm:p-8 rounded-md bg-white border border-[#E6E2D9]">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#8C877E] pb-3 mb-5 border-b border-[#E6E2D9]">
              선택 설정
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13.5px] font-semibold text-[#161614] mb-1.5">대상 연령층</label>
                <select
                  value={ageGroup}
                  onChange={e => setAgeGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] outline-none focus:bg-white focus:border-[#161614] transition-colors"
                >
                  {AGE_GROUPS.map(g => (
                    <option key={g.value} value={g.value}>{g.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[13.5px] font-semibold text-[#161614] mb-1.5">모임 분위기</label>
                <select
                  value={atmosphere}
                  onChange={e => setAtmosphere(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] outline-none focus:bg-white focus:border-[#161614] transition-colors"
                >
                  {ATMOSPHERES.map(a => (
                    <option key={a.value} value={a.value}>{a.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-[13.5px] font-semibold text-[#161614] mb-1.5">강조 포인트 (최대 3개)</label>
                <div className="flex gap-2">
                  <input
                    value={emphasisInput}
                    onChange={e => setEmphasisInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag(emphasis, setEmphasis, emphasisInput, setEmphasisInput, 3)
                      }
                    }}
                    placeholder="입력 후 Enter"
                    className="flex-1 px-3.5 py-2.5 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] placeholder:text-[#8C877E] outline-none focus:bg-white focus:border-[#161614] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => addTag(emphasis, setEmphasis, emphasisInput, setEmphasisInput, 3)}
                    disabled={emphasis.length >= 3 || !emphasisInput.trim()}
                    aria-label="강조 포인트 추가"
                    className="px-3 py-2.5 rounded-md bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] hover:bg-[#EAE5DA] transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {emphasis.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {emphasis.map((tag, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2F483B]/10 text-[#2F483B] text-[12px] font-medium border border-[#2F483B]/20">
                        {tag}
                        <button type="button" onClick={() => removeTag(emphasis, setEmphasis, i)} className="hover:text-[#161614]">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[13.5px] font-semibold text-[#161614] mb-1.5">피하고 싶은 방향 (최대 2개)</label>
                <div className="flex gap-2">
                  <input
                    value={avoidInput}
                    onChange={e => setAvoidInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag(avoid, setAvoid, avoidInput, setAvoidInput, 2)
                      }
                    }}
                    placeholder="입력 후 Enter"
                    className="flex-1 px-3.5 py-2.5 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] placeholder:text-[#8C877E] outline-none focus:bg-white focus:border-[#161614] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => addTag(avoid, setAvoid, avoidInput, setAvoidInput, 2)}
                    disabled={avoid.length >= 2 || !avoidInput.trim()}
                    aria-label="피하고 싶은 방향 추가"
                    className="px-3 py-2.5 rounded-md bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] hover:bg-[#EAE5DA] transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {avoid.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {avoid.map((tag, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-50 text-rose-800 text-[12px] font-medium border border-rose-200">
                        {tag}
                        <button type="button" onClick={() => removeTag(avoid, setAvoid, i)} className="hover:text-rose-950">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 생성 버튼 */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex items-center gap-2 px-7 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>생성 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>리더가이드 생성하기</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
