'use client'

import { Suspense, useState, useMemo, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Plus,
  X,
  BookOpen,
  Calendar,
  User,
  ChevronRight,
  Sparkles,
  MessageSquare,
  BrainCircuit,
  Check,
  ArrowLeft,
  HelpCircle,
  Zap,
  Clock,
  Hash,
  Layers,
  Loader2,
  Lightbulb,
  MessageCircle,
  Image,
  ArrowRightLeft,
  Megaphone,
} from 'lucide-react'
import { BIBLE_BOOKS, getBooksByTestament, type BibleBook } from '@/lib/school/project/bibleBooks'
import { getCustomProjects } from '@/lib/school/project/customProjects'
import { setStorageItem } from '@/lib/school/storage'
import type { AdvancedProject, BiblePassage } from '@/lib/school/project/types'

const SERMON_TYPES = ['주일예배', '수요예배', '금요기도회', '새벽기도회', '특별집회', '부흥회', '수련회', '장례예배', '혼인예배']
const AUDIENCE_OPTIONS = ['장년', '청년', '학생', '유년', '전체', '남선교회', '여선교회']
const SEASONS = ['일반주일', '사순절', '부활절', '성령강림절', '추수감사절', '대림절', '성탄절', '종려주일', '고난주일']

const STYLE_META: Record<string, { label: string; icon: any; color: string }> = {
  declarative: { label: '진술형', icon: MessageCircle, color: 'text-[#2F483B]' },
  question: { label: '질문형', icon: HelpCircle, color: 'text-[#57534E]' },
  image: { label: '이미지형', icon: Image, color: 'text-[#854D0E]' },
  contrast: { label: '대조형', icon: ArrowRightLeft, color: 'text-[#991B1B]' },
  imperative: { label: '명령형', icon: Megaphone, color: 'text-[#161614]' },
}

function getStyleMeta(style: string) {
  return STYLE_META[style] || STYLE_META.declarative
}

const inputClass =
  'w-full min-h-[44px] text-[13.5px] bg-white border border-[#E6E2D9] rounded-md px-3.5 py-2.5 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] focus:ring-1 focus:ring-[#2F483B] transition-colors'
const labelClass = 'text-[12px] font-medium text-[#57534E] flex items-center gap-1.5'
const selectClass = `${inputClass} appearance-none cursor-pointer`
const selectArrow = `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2357534E' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`

export default function NewProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-7 h-7 text-[#161614] animate-spin" />
            <p className="text-[13px] text-[#57534E] font-medium">로딩 중...</p>
          </div>
        </div>
      }
    >
      <NewProjectPageContent />
    </Suspense>
  )
}

function NewProjectPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [testament, setTestament] = useState<'OT' | 'NT'>('NT')
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null)
  const [chapter, setChapter] = useState(searchParams?.get('chapter') || '')
  const [verseStart, setVerseStart] = useState(searchParams?.get('vs') || '')
  const [verseEnd, setVerseEnd] = useState(searchParams?.get('ve') || '')

  const [selectedPassages, setSelectedPassages] = useState<BiblePassage[]>([])

  const [title, setTitle] = useState('')
  const [sermonDate, setSermonDate] = useState('')
  const [preacher, setPreacher] = useState('김바울')
  const [sermonType, setSermonType] = useState('주일예배')
  const [audience, setAudience] = useState('장년')
  const [season, setSeason] = useState('일반주일')

  const [aiEnabled, setAiEnabled] = useState(true)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggesting, setSuggesting] = useState(false)
  const [suggestions, setSuggestions] = useState<
    Array<{ title: string; reason: string; style: string; passages_used: string[] }>
  >([])
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [recentPassages, setRecentPassages] = useState<
    Array<{ id: string; display: string; book: string; chapter: number; verseStart: number; verseEnd: number | null }>
  >([])

  const books = useMemo(() => getBooksByTestament(testament), [testament])

  useEffect(() => {
    const today = new Date()
    const daysUntilSunday = (7 - today.getDay()) % 7 || 7
    const nextSunday = new Date(today)
    nextSunday.setDate(today.getDate() + daysUntilSunday)
    setSermonDate(nextSunday.toISOString().slice(0, 10))

    try {
      const projects = getCustomProjects()
      const seen = new Set<string>()
      const recent = projects
        .filter((p) => p.book && p.chapter)
        .sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt).getTime() -
            new Date(a.updatedAt || a.createdAt).getTime()
        )
        .filter((p) => {
          const key = `${p.book}_${p.chapter}_${p.verseStart}`
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
        .slice(0, 5)
        .map((p) => ({
          id: p.id,
          display: p.passage,
          book: p.book,
          chapter: p.chapter,
          verseStart: p.verseStart,
          verseEnd: p.verseEnd,
        }))
      setRecentPassages(recent)
    } catch {}
  }, [])

  useEffect(() => {
    const bookParam = searchParams?.get('book')
    if (bookParam) {
      const b = BIBLE_BOOKS.find((bb) => bb.name === bookParam)
      if (b) {
        setTestament(b.testament as 'OT' | 'NT')
        setSelectedBook(b)
      }
    }
  }, [searchParams])

  const passageDisplay = useMemo(() => {
    if (!selectedBook) return ''
    const abbr = selectedBook.abbr
    const ch = chapter ? `${chapter}` : ''
    const vs = verseStart ? `${verseStart}` : ''
    const ve = verseEnd ? `-${verseEnd}` : ''
    if (!ch && !vs) return abbr
    if (!vs) return `${abbr} ${ch}장`
    return `${abbr} ${ch}:${vs}${ve}`
  }, [selectedBook, chapter, verseStart, verseEnd])

  const isFormValid =
    (selectedPassages.length > 0 || (selectedBook && chapter && verseStart)) && title.trim()

  const handleAddPassage = () => {
    if (!selectedBook || !chapter || !verseStart) return
    const newPassage: BiblePassage = {
      book: selectedBook.name,
      chapter: parseInt(chapter),
      verseStart: parseInt(verseStart),
      verseEnd: verseEnd ? parseInt(verseEnd) : null,
      passage: passageDisplay,
      role: 'primary',
    }
    setSelectedPassages([...selectedPassages, newPassage])
    setSelectedBook(null)
    setChapter('')
    setVerseStart('')
    setVerseEnd('')
  }

  const handleRemovePassage = (idx: number) => {
    setSelectedPassages(selectedPassages.filter((_, i) => i !== idx))
  }

  const handleQuickPassage = (
    book: string,
    ch: number,
    vs: number,
    ve: number | null
  ) => {
    const b = BIBLE_BOOKS.find((bb) => bb.name === book)
    if (!b) return
    setTestament(b.testament as 'OT' | 'NT')
    setSelectedBook(b)
    setChapter(String(ch))
    setVerseStart(String(vs))
    setVerseEnd(ve ? String(ve) : '')
  }

  const handleSuggest = async () => {
    if (!selectedBook && selectedPassages.length === 0) return
    setSuggesting(true)
    setShowSuggestions(true)
    try {
      const passages: Array<{
        book: string
        chapter: string | number
        verseStart: string | number
        verseEnd?: string | number | null
        text?: string
      }> = []

      if (selectedPassages.length > 0) {
        for (const p of selectedPassages) {
          passages.push({
            book: p.book,
            chapter: p.chapter,
            verseStart: p.verseStart,
            verseEnd: p.verseEnd || null,
            text: p.passage,
          })
        }
      } else {
        passages.push({
          book: selectedBook?.name || '',
          chapter,
          verseStart,
          verseEnd: verseEnd || null,
          text: passageDisplay,
        })
      }

      const res = await fetch('/school/api/sermons/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'suggest-titles',
          data: {
            passages,
            book: selectedBook?.name,
            passage: passageDisplay,
            chapter,
            verseStart,
            verseEnd,
          },
        }),
      })
      const json = await res.json()
      if (json.success) {
        let output = (json.data?.output || '').trim()
        if (output.startsWith('```')) {
          output = output.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
        }
        const startIdx = output.indexOf('[')
        const endIdx = output.lastIndexOf(']')
        if (startIdx !== -1 && endIdx > startIdx) {
          const jsonStr = output.slice(startIdx, endIdx + 1)
          const parsed = JSON.parse(jsonStr)
          const normalized = (Array.isArray(parsed) ? parsed : []).map((s: any) => ({
            title: s.title || '',
            reason: s.reason || '',
            style: s.style || 'declarative',
            passages_used: Array.isArray(s.passages_used) ? s.passages_used : [],
          }))
          setSuggestions(normalized)
          if (normalized.length > 0) {
            const isMulti = passages.length > 1
            setToast({
              kind: 'success',
              text: `추천 제목 ${normalized.length}개${isMulti ? ' (다중 본문 통합)' : ''}`,
            })
          } else {
            setToast({ kind: 'error', text: '추천된 제목이 없습니다. 직접 입력해주세요.' })
          }
        } else {
          setSuggestions([])
          setToast({ kind: 'error', text: '응답을 파싱할 수 없습니다. 다시 시도해주세요.' })
        }
      } else {
        setToast({ kind: 'error', text: json.error || '제목 추천에 실패했습니다.' })
      }
    } catch (e: any) {
      console.error('[AI suggest] error:', e)
      setToast({ kind: 'error', text: `제목 추천 실패: ${e?.message || '네트워크 오류'}` })
    } finally {
      setSuggesting(false)
    }
  }

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500)
      return () => clearTimeout(t)
    }
  }, [toast])

  const handleCreate = async () => {
    if (!isFormValid) return
    const newId = `proj-${Date.now().toString(36)}`
    const now = new Date().toISOString()

    const passages = selectedPassages.length > 0 ? selectedPassages : []
    const primaryPassage = passages.length > 0 ? passages[0] : null
    const ch = primaryPassage ? String(primaryPassage.chapter) : chapter
    const vs = primaryPassage ? String(primaryPassage.verseStart) : verseStart
    const ve = primaryPassage
      ? primaryPassage.verseEnd
        ? String(primaryPassage.verseEnd)
        : undefined
      : verseEnd
    const passageStr = primaryPassage
      ? primaryPassage.passage
      : ve
      ? `${selectedBook?.abbr} ${ch}:${vs}-${ve}`
      : `${selectedBook?.abbr} ${ch}:${vs}`
    const bookName = primaryPassage ? primaryPassage.book : selectedBook?.name || ''

    const newProject: AdvancedProject = {
      id: newId,
      title: title.trim(),
      passage: passageStr,
      book: bookName,
      chapter: parseInt(ch),
      verseStart: parseInt(vs),
      verseEnd: ve ? parseInt(ve) : null,
      passages: passages.length > 0 ? passages : undefined,
      status: 'research',
      sermonDate,
      preacher,
      sermonType,
      audience: [audience],
      season,
      coreMessage: '',
      wordCount: 0,
      version: 1,
      themeIds: [],
      themeNames: [],
      tagNames: [],
      studyCount: 0,
      createdAt: now,
      updatedAt: now,
    }

    const existing = getCustomProjects()
    existing.push(newProject)
    setStorageItem('custom_projects', existing)

    let apiId: string | null = null
    try {
      const res = await fetch('/school/api/sermons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newProject.title,
          normalizedPassage: newProject.passage,
          bibleBook: bookName,
          chapterStart: ch ? parseInt(ch) : null,
          chapterEnd: null,
          verseStart: vs ? parseInt(vs) : null,
          verseEnd: ve ? parseInt(ve) : null,
          date: sermonDate,
          preacher,
          sermonType,
          audience,
          season,
          status: 'draft',
          passages: newProject.passages || [],
        }),
      })
      if (res.ok) {
        const json = await res.json()
        apiId = json?.data?.id || null
        if (apiId && apiId !== newId) {
          const refreshed = getCustomProjects()
          const idx2 = refreshed.findIndex((p) => p.id === newId)
          if (idx2 !== -1) {
            refreshed[idx2] = { ...refreshed[idx2], id: apiId }
            setStorageItem('custom_projects', refreshed)
            window.dispatchEvent(new StorageEvent('storage', { key: 'custom_projects' }))
          }
          router.push(`/school/projects/${apiId}?tab=overview&new=true`)
          return
        }
      } else {
        const json = await res.json().catch(() => ({}))
        console.error('DB 저장 실패:', json.error || res.status)
        setToast({ kind: 'error', text: `DB 저장 실패: ${json.error || res.status} (로컬에는 저장됨)` })
      }
    } catch (e: any) {
      console.error('DB 저장 실패:', e)
      setToast({ kind: 'error', text: `DB 저장 실패: ${e?.message || '네트워크 오류'} (로컬에는 저장됨)` })
    }

    router.push(`/school/projects/${newId}?tab=overview&new=true`)
  }

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] pb-20 break-keep">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6">
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              NEW SERMON PROJECT
            </p>
            <h1 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
              새 설교 프로젝트
            </h1>
            <p className="text-[14px] text-[#57534E]">
              성경 본문을 선택하고 새로운 설교 프로젝트를 시작하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push('/school/projects')}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md text-[13.5px] font-medium text-[#161614] bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] transition-colors self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>목록으로</span>
          </button>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto pb-1">
          <StepIndicator step={1} current={1} label="본문 선택" />
          <div className="flex-1 h-px bg-[#E6E2D9] min-w-[20px]" />
          <StepIndicator step={2} current={1} label="기본 정보" />
          <div className="flex-1 h-px bg-[#E6E2D9] min-w-[20px]" />
          <StepIndicator step={3} current={1} label="AI & 생성" />
        </div>

        {/* STEP 1: 성경 본문 선택 */}
        <section className="rounded-md border border-[#E6E2D9] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-[#E6E2D9] pb-4">
            <div className="w-8 h-8 rounded-md bg-[#161614] text-white flex items-center justify-center text-[13px] font-medium shrink-0">
              1
            </div>
            <div>
              <h2 className="font-editorial text-[1.15rem] font-semibold text-[#161614]">
                성경 본문 선택
              </h2>
              <p className="text-[12.5px] text-[#57534E]">
                설교할 말씀의 권과 장, 절을 선택하세요
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 bg-[#FAF9F6] rounded-md p-1 border border-[#E6E2D9] w-fit">
            <button
              type="button"
              onClick={() => {
                setTestament('OT')
                setSelectedBook(null)
              }}
              className={`min-h-[40px] px-4 py-1.5 rounded-sm text-[13px] font-medium transition-colors ${
                testament === 'OT'
                  ? 'bg-[#161614] text-white'
                  : 'text-[#57534E] hover:text-[#161614]'
              }`}
            >
              구약 (39권)
            </button>
            <button
              type="button"
              onClick={() => {
                setTestament('NT')
                setSelectedBook(null)
              }}
              className={`min-h-[40px] px-4 py-1.5 rounded-sm text-[13px] font-medium transition-colors ${
                testament === 'NT'
                  ? 'bg-[#161614] text-white'
                  : 'text-[#57534E] hover:text-[#161614]'
              }`}
            >
              신약 (27권)
            </button>
          </div>

          <div className="space-y-2.5">
            <span className={labelClass}>성경 권 선택</span>
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-1.5">
              {books.map((book) => {
                const isSelected = selectedBook?.id === book.id
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => setSelectedBook(isSelected ? null : book)}
                    className={`px-1 py-2 min-h-[44px] rounded-md text-[12px] font-medium transition-colors border ${
                      isSelected
                        ? 'bg-[#161614] text-white border-[#161614]'
                        : 'bg-[#FAF9F6] text-[#161614] hover:bg-[#F4F1EA] border-[#E6E2D9]'
                    }`}
                    title={book.name}
                  >
                    <span className="block text-[13px]">{book.abbr}</span>
                    <span className={`block text-[10px] mt-0.5 ${isSelected ? 'text-white/75' : 'text-[#8C877E]'}`}>
                      {book.chapters}장
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {selectedBook && (
            <div className="space-y-5 pt-2 border-t border-[#E6E2D9]">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] text-[13px] font-medium">
                <BookOpen className="w-4 h-4 text-[#2F483B]" />
                <span>{selectedBook.name}</span>
                <span className="text-[#8C877E]">· {selectedBook.chapters}장</span>
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  className="ml-1 p-1 rounded hover:bg-white text-[#57534E] hover:text-[#161614]"
                  aria-label="선택 해제"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5">
                  <label className={labelClass}>
                    <Hash className="w-3 h-3" />장
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={selectedBook.chapters}
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder={`1-${selectedBook.chapters}`}
                    className="w-24 min-h-[44px] text-[13.5px] bg-white border border-[#E6E2D9] rounded-md px-3 py-2 text-[#161614] outline-none focus:border-[#2F483B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={labelClass}>절 (시작)</label>
                  <input
                    type="number"
                    min={1}
                    value={verseStart}
                    onChange={(e) => setVerseStart(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="1"
                    className="w-24 min-h-[44px] text-[13.5px] bg-white border border-[#E6E2D9] rounded-md px-3 py-2 text-[#161614] outline-none focus:border-[#2F483B]"
                  />
                </div>
                <div className="flex items-center text-[#8C877E] pb-2.5">~</div>
                <div className="space-y-1.5">
                  <label className={labelClass}>절 (끝)</label>
                  <input
                    type="number"
                    min={1}
                    value={verseEnd}
                    onChange={(e) => setVerseEnd(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="선택"
                    className="w-24 min-h-[44px] text-[13.5px] bg-white border border-[#E6E2D9] rounded-md px-3 py-2 text-[#161614] outline-none focus:border-[#2F483B]"
                  />
                </div>

                {passageDisplay && (
                  <div className="flex items-center gap-2">
                    <div className="px-4 py-2.5 min-h-[44px] rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] text-[14px] font-semibold inline-flex items-center">
                      {passageDisplay}
                    </div>
                    <button
                      type="button"
                      onClick={handleAddPassage}
                      className="inline-flex items-center gap-1 min-h-[44px] px-3.5 py-2 rounded-md bg-[#2F483B] hover:bg-[#24382E] text-white text-[13px] font-medium transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>추가</span>
                    </button>
                  </div>
                )}
              </div>

              {selectedPassages.length > 0 && (
                <div className="p-4 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-3.5 h-3.5 text-[#2F483B]" />
                    <span className="text-[11.5px] font-medium text-[#57534E]">
                      선택된 본문 ({selectedPassages.length}개)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedPassages.map((p, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white border border-[#E6E2D9] text-[#161614] text-[13px] font-medium"
                      >
                        <span className="w-4 h-4 rounded-full bg-[#F4F1EA] text-[10px] flex items-center justify-center text-[#57534E]">
                          {i + 1}
                        </span>
                        <span>{p.passage}</span>
                        <button
                          type="button"
                          onClick={() => handleRemovePassage(i)}
                          className="p-0.5 rounded hover:bg-[#FAF9F6] text-[#8C877E] hover:text-[#161614]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {recentPassages.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#E6E2D9]">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#8C877E]" />
                <span className={labelClass}>최근 연구한 본문</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentPassages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleQuickPassage(p.book, p.chapter, p.verseStart, p.verseEnd)}
                    className="min-h-[36px] px-3 py-1.5 rounded-md bg-[#FAF9F6] hover:bg-[#F4F1EA] border border-[#E6E2D9] text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
                  >
                    {p.display}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* STEP 2: 기본 정보 입력 */}
        <section className="rounded-md border border-[#E6E2D9] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-[#E6E2D9] pb-4">
            <div className="w-8 h-8 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] flex items-center justify-center text-[13px] font-medium shrink-0">
              2
            </div>
            <div>
              <h2 className="font-editorial text-[1.15rem] font-semibold text-[#161614]">
                기본 정보 입력
              </h2>
              <p className="text-[12.5px] text-[#57534E]">
                설교 프로젝트의 기본 정보를 입력하세요
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2 space-y-1.5">
              <label className={labelClass}>
                <MessageSquare className="w-3.5 h-3.5" />설교 제목
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="설교 제목을 입력하거나 추천을 받아보세요"
                  className={`${inputClass} flex-1`}
                />
                {(selectedBook || selectedPassages.length > 0) && (
                  <button
                    type="button"
                    onClick={handleSuggest}
                    disabled={suggesting}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-[#F4F1EA] hover:bg-[#E6E2D9]/60 border border-[#E6E2D9] text-[#161614] text-[13px] font-medium transition-colors shrink-0 disabled:opacity-50"
                  >
                    {suggesting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#2F483B]" />
                    )}
                    <span>제목 추천</span>
                  </button>
                )}
              </div>

              {showSuggestions && (selectedBook || selectedPassages.length > 0) && (
                <div className="mt-3 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-[#2F483B]" />
                      <span className="text-[13px] font-semibold text-[#161614]">추천 설교 제목</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSuggestions(false)}
                      className="p-1 rounded hover:bg-white text-[#57534E]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {suggesting ? (
                    <div className="flex items-center justify-center gap-2 py-8">
                      <Loader2 className="w-4 h-4 text-[#161614] animate-spin" />
                      <span className="text-[13px] text-[#57534E]">본문을 분석하여 제목을 정리 중...</span>
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <p className="text-[13px] text-[#57534E]">추천 제목을 생성하지 못했습니다.</p>
                      <button
                        type="button"
                        onClick={handleSuggest}
                        className="mt-2 text-[12.5px] text-[#2F483B] underline"
                      >
                        다시 시도
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {suggestions.map((s, i) => {
                        const styleMeta = getStyleMeta(s.style || 'declarative')
                        const StyleIcon = styleMeta.icon
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setTitle(s.title)
                              setShowSuggestions(false)
                            }}
                            className="w-full text-left p-3.5 rounded-md bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] transition-colors group"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-sm bg-[#F4F1EA] text-[#161614] text-[11px] font-medium flex items-center justify-center shrink-0">
                                    {i + 1}
                                  </span>
                                  <StyleIcon className={`w-3.5 h-3.5 ${styleMeta.color} shrink-0`} />
                                  <span className="text-[14px] font-semibold text-[#161614] group-hover:text-[#2F483B]">
                                    {s.title}
                                  </span>
                                </div>
                                <p className="text-[12.5px] text-[#57534E] mt-1.5 ml-7 leading-relaxed">
                                  {s.reason}
                                </p>
                              </div>
                              <span className="text-[12px] font-medium text-[#2F483B] shrink-0">적용</span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>
                <Calendar className="w-3.5 h-3.5" />설교 날짜
              </label>
              <input
                type="date"
                value={sermonDate}
                onChange={(e) => setSermonDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>
                <Layers className="w-3.5 h-3.5" />교회 절기
              </label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className={selectClass}
                style={{ backgroundImage: selectArrow, backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat', backgroundSize: '18px 18px', paddingRight: '40px' }}
              >
                {SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>
                <User className="w-3.5 h-3.5" />설교자
              </label>
              <input
                type="text"
                value={preacher}
                onChange={(e) => setPreacher(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>
                <Zap className="w-3.5 h-3.5" />설교 유형
              </label>
              <select
                value={sermonType}
                onChange={(e) => setSermonType(e.target.value)}
                className={selectClass}
                style={{ backgroundImage: selectArrow, backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat', backgroundSize: '18px 18px', paddingRight: '40px' }}
              >
                {SERMON_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>
                <HelpCircle className="w-3.5 h-3.5" />회중
              </label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className={selectClass}
                style={{ backgroundImage: selectArrow, backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat', backgroundSize: '18px 18px', paddingRight: '40px' }}
              >
                {AUDIENCE_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* STEP 3: AI 옵션 & 생성 */}
        <section className="rounded-md border border-[#E6E2D9] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-[#E6E2D9] pb-4">
            <div className="w-8 h-8 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] flex items-center justify-center text-[13px] font-medium shrink-0">
              3
            </div>
            <div>
              <h2 className="font-editorial text-[1.15rem] font-semibold text-[#161614]">
                연구 보조 설정 &amp; 생성
              </h2>
              <p className="text-[12.5px] text-[#57534E]">
                설정을 확인하고 프로젝트를 생성하세요
              </p>
            </div>
          </div>

          <div className="rounded-md bg-[#FAF9F6] border border-[#E6E2D9] p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center text-[#2F483B] shrink-0">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#161614]">본문 연구 보조 켜기</p>
                  <p className="text-[12.5px] text-[#57534E]">프로젝트 생성 후 본문 분석과 대지 구성을 함께 제안합니다</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiEnabled(!aiEnabled)}
                aria-pressed={aiEnabled}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                  aiEnabled ? 'bg-[#2F483B]' : 'bg-[#E6E2D9]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    aiEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {aiEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E6E2D9]">
                {[
                  { title: '본문 분석', desc: '원어 분석, 배경 설명, 구조 개요 정리' },
                  { title: '대지 초안', desc: '본문 기반 3–4개 대지와 소제목 제안' },
                  { title: '제목 추천', desc: '설교 제목 5가지 방향 제안' },
                ].map((item) => (
                  <div key={item.title} className="p-3 rounded-md bg-white border border-[#E6E2D9]">
                    <p className="text-[12.5px] font-semibold text-[#161614]">{item.title}</p>
                    <p className="text-[11.5px] text-[#57534E] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
              <span className="text-[#8C877E]">요약:</span>
              {selectedPassages.length > 0 ? (
                <span className="px-2.5 py-1 rounded-sm bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] font-medium">
                  본문 {selectedPassages.length}개
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-sm bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] font-medium">
                  {passageDisplay || '본문 미선택'}
                </span>
              )}
              {title && (
                <span className="px-2.5 py-1 rounded-sm bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] font-medium max-w-[220px] truncate">
                  {title}
                </span>
              )}
              {sermonDate && (
                <span className="px-2.5 py-1 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E]">
                  {sermonDate}
                </span>
              )}
              <span className="px-2.5 py-1 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E]">
                {sermonType}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCreate}
              disabled={!isFormValid}
              className={`w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 rounded-md text-[14.5px] font-medium transition-colors ${
                isFormValid
                  ? 'bg-[#161614] hover:bg-[#2C2C28] text-white'
                  : 'bg-[#F4F1EA] text-[#8C877E] cursor-not-allowed border border-[#E6E2D9]'
              }`}
            >
              {isFormValid ? (
                <>
                  <span>
                    {selectedPassages.length > 0
                      ? `${selectedPassages.length}개 본문 프로젝트 생성하기`
                      : aiEnabled
                      ? '연구 보조와 함께 프로젝트 생성하기'
                      : '프로젝트 생성하기'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>본문과 제목을 입력해주세요</span>
                </>
              )}
            </button>

            <p className="text-center text-[12px] text-[#8C877E]">
              프로젝트를 생성하면 연구 단계로 시작되며, 모든 정보는 언제든지 수정할 수 있습니다.
            </p>
          </div>
        </section>
      </div>

      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-md border text-[13px] font-medium shadow-md ${
            toast.kind === 'success'
              ? 'bg-[#2F483B] border-[#2F483B] text-white'
              : 'bg-[#991B1B] border-[#991B1B] text-white'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}

function StepIndicator({ step, current, label }: { step: number; current: number; label: string }) {
  const isComplete = step < current
  const isActive = step === current
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        className={`w-7 h-7 rounded-md flex items-center justify-center text-[12.5px] font-medium border ${
          isActive
            ? 'bg-[#161614] text-white border-[#161614]'
            : isComplete
            ? 'bg-[#2F483B] text-white border-[#2F483B]'
            : 'bg-white text-[#8C877E] border-[#E6E2D9]'
        }`}
      >
        {isComplete ? <Check className="w-3.5 h-3.5" /> : step}
      </div>
      <span
        className={`text-[13.5px] font-medium ${
          isActive ? 'text-[#161614]' : isComplete ? 'text-[#2F483B]' : 'text-[#8C877E]'
        }`}
      >
        {label}
      </span>
    </div>
  )
}
