'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Plus, X, BookOpen, Calendar, User, ChevronRight,
  Sparkles, MessageSquare, BrainCircuit, Check, ArrowLeft,
  HelpCircle, Zap, Clock, Hash, Layers, Loader2, Lightbulb,
  MessageCircle, Image, ArrowRightLeft, Megaphone
} from 'lucide-react'
import { BIBLE_BOOKS, getBooksByTestament, type BibleBook } from '@/lib/advanced/bibleBooks'
import { getCustomProjects } from '@/lib/advanced/customProjects'
import { setStorageItem } from '@/lib/storage'
import type { AdvancedProject, BiblePassage } from '@/lib/advanced/types'

const SERMON_TYPES = ['주일예배', '수요예배', '금요기도회', '새벽기도회', '특별집회', '부흥회', '수련회', '장례예배', '혼인예배']
const AUDIENCE_OPTIONS = ['장년', '청년', '학생', '유년', '전체', '남선교회', '여선교회']
const SEASONS = ['일반주일', '사순절', '부활절', '성령강림절', '추수감사절', '대림절', '성탄절', '종려주일', '고난주일']

const STYLE_META: Record<string, { label: string; icon: any; color: string }> = {
  declarative: { label: '진술형', icon: MessageCircle, color: 'text-indigo-300' },
  question: { label: '질문형', icon: HelpCircle, color: 'text-cyan-300' },
  image: { label: '이미지형', icon: Image, color: 'text-amber-300' },
  contrast: { label: '대조형', icon: ArrowRightLeft, color: 'text-rose-300' },
  imperative: { label: '명령형', icon: Megaphone, color: 'text-emerald-300' },
}

function getStyleMeta(style: string) {
  return STYLE_META[style] || STYLE_META.declarative
}

function getTodayString(): string {
  const d = new Date()
  return d.toISOString().slice(0, 10)
}

function getNextSunday(): string {
  const d = new Date()
  const daysUntilSunday = (7 - d.getDay() + 0) % 7 || 7
  d.setDate(d.getDate() + daysUntilSunday)
  return d.toISOString().slice(0, 10)
}

const StepIndicator = ({ step, current, label }: { step: number; current: number; label: string }) => {
  const isComplete = step < current
  const isActive = step === current
  return (
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold transition-all duration-200 ${
        isActive
          ? 'bg-[#2F483B] text-white'
          : isComplete
          ? 'bg-[#2F483B]/15 text-[#2F483B] border border-[#2F483B]/30'
          : 'bg-[#F4F1EA] text-[#8C877E] border border-[#E6E2D9]'
      }`}>
        {isComplete ? <Check className="w-4 h-4" /> : step}
      </div>
      <span className={`text-xs font-semibold transition-colors ${
        isActive ? 'text-[#161614]' : isComplete ? 'text-[#2F483B]' : 'text-[#8C877E]'
      }`}>
        {label}
      </span>
    </div>
  )
}

export default function NewProjectPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [testament, setTestament] = useState<'OT' | 'NT'>('NT')
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null)
  const [chapter, setChapter] = useState(searchParams.get('chapter') || '')
  const [verseStart, setVerseStart] = useState(searchParams.get('vs') || '')
  const [verseEnd, setVerseEnd] = useState(searchParams.get('ve') || '')

  const [selectedPassages, setSelectedPassages] = useState<BiblePassage[]>([])

  const [title, setTitle] = useState('')
  const [sermonDate, setSermonDate] = useState(getNextSunday)
  const [preacher, setPreacher] = useState('김바울')
  const [sermonType, setSermonType] = useState('주일예배')
  const [audience, setAudience] = useState('장년')
  const [season, setSeason] = useState('일반주일')

  const [aiEnabled, setAiEnabled] = useState(true)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggesting, setSuggesting] = useState(false)

  const books = useMemo(() => getBooksByTestament(testament), [testament])

  useEffect(() => {
    const bookParam = searchParams.get('book')
    if (bookParam) {
      const b = BIBLE_BOOKS.find(bb => bb.name === bookParam)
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

  const isFormValid = (selectedPassages.length > 0 || (selectedBook && chapter && verseStart)) && title.trim()

  const recentPassages = useMemo(() => {
    const projects = getCustomProjects()
    const seen = new Set<string>()
    return projects
      .filter(p => p.book && p.chapter)
      .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
      .filter(p => {
        const key = `${p.book}_${p.chapter}_${p.verseStart}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .slice(0, 5)
      .map(p => ({
        id: p.id,
        display: p.passage,
        book: p.book,
        chapter: p.chapter,
        verseStart: p.verseStart,
        verseEnd: p.verseEnd,
      }))
  }, [])

  const handleSuggest = async () => {
    if (!selectedBook && selectedPassages.length === 0) return
    setSuggesting(true)
    setShowSuggestions(true)
    try {
      // passages 배열 구성 (다중 본문 지원)
      const passages: Array<{ book: string; chapter: string | number; verseStart: string | number; verseEnd?: string | number | null; text?: string }> = []

      // 1) 다중 본문 모드 (selectedPassages가 있으면 그것을 우선)
      if (selectedPassages.length > 0) {
        for (const p of selectedPassages) {
          const bookObj = BIBLE_BOOKS.find(b => b.name === p.book)
          passages.push({
            book: p.book,
            chapter: p.chapter,
            verseStart: p.verseStart,
            verseEnd: p.verseEnd || null,
            text: p.passage,
          })
        }
      } else {
        // 2) 단일 본문 모드 (기존 selectedBook + chapter/verse)
        passages.push({
          book: selectedBook?.name || '',
          chapter,
          verseStart,
          verseEnd: verseEnd || null,
          text: passageDisplay,
        })
      }

      const res = await fetch('/api/advanced/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'suggest-titles',
          data: {
            passages,
            // 하위 호환: 단일 필드도 함께 전송
            book: selectedBook?.name,
            passage: passageDisplay,
            chapter,
            verseStart,
            verseEnd,
          },
        }),
      })
      const json = await res.json()
      console.log('[AI suggest] response:', json)
      if (json.success) {
        try {
          let output = (json.data?.output || '').trim()
          // Remove markdown code blocks
          if (output.startsWith('```')) {
            output = output.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
          }
          // Extract array from text (find first '[' and last ']')
          const startIdx = output.indexOf('[')
          const endIdx = output.lastIndexOf(']')
          if (startIdx !== -1 && endIdx > startIdx) {
            const jsonStr = output.slice(startIdx, endIdx + 1)
            const parsed = JSON.parse(jsonStr)
            console.log('[AI suggest] parsed array length:', Array.isArray(parsed) ? parsed.length : 'not array')
            // 새 필드 (style, passages_used) fallback 처리
            const normalized = (Array.isArray(parsed) ? parsed : []).map((s: any) => ({
              title: s.title || '',
              reason: s.reason || '',
              style: s.style || 'declarative',
              passages_used: Array.isArray(s.passages_used) ? s.passages_used : [],
            }))
            setSuggestions(normalized)
            if (normalized.length > 0) {
              const isMulti = passages.length > 1
              setToast({ kind: 'success', text: `AI 추천 제목 ${normalized.length}개${isMulti ? ' (다중 본문 통합)' : ''}` })
            } else {
              setToast({ kind: 'error', text: '추천된 제목이 없습니다. 직접 입력해주세요.' })
            }
          } else {
            console.error('[AI suggest] No array found in output:', output)
            setSuggestions([])
            setToast({ kind: 'error', text: 'AI 응답을 파싱할 수 없습니다. 다시 시도해주세요.' })
          }
        } catch (e: any) {
          console.error('[AI suggest] parse error:', e)
          setSuggestions([])
          setToast({ kind: 'error', text: `AI 응답 파싱 실패: ${e?.message || '알 수 없는 오류'}` })
        }
      } else {
        console.error('[AI suggest] API error:', json.error, 'status:', res.status)
        setToast({ kind: 'error', text: `AI 추천 실패 (${res.status}): ${json.error || '알 수 없는 오류'}` })
      }
    } catch (e: any) {
      console.error('[AI suggest] network error:', e)
      setToast({ kind: 'error', text: `AI 추천 실패: ${e?.message || '네트워크 오류'}` })
    }
    setSuggesting(false)
  }

  const [suggestions, setSuggestions] = useState<Array<{
    title: string
    reason: string
    style?: 'declarative' | 'question' | 'image' | 'contrast' | 'imperative'
    passages_used?: string[]
  }>>([])
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500)
      return () => clearTimeout(t)
    }
  }, [toast])

  const handleQuickPassage = (book: string, chapterNum: number, vs: number, ve: number | null) => {
    const found = BIBLE_BOOKS.find(b => b.name === book)
    if (found) {
      setSelectedBook(found)
      setTestament(found.testament as 'OT' | 'NT')
      setChapter(String(chapterNum))
      setVerseStart(String(vs))
      setVerseEnd(ve ? String(ve) : '')
      // Also add to selected passages
      const abbr = found.abbr
      const p = ve ? `${abbr} ${chapterNum}:${vs}-${ve}` : `${abbr} ${chapterNum}:${vs}`
      addPassageToSelection(found.name, chapterNum, vs, ve, p)
    }
  }

  const addPassageToSelection = (book: string, chapterNum: number, vs: number, ve: number | null, display: string) => {
    const newPassage: BiblePassage = { book, chapter: chapterNum, verseStart: vs, verseEnd: ve, passage: display }
    setSelectedPassages(prev => {
      const key = `${book}_${chapterNum}_${vs}`
      if (prev.some(p => `${p.book}_${p.chapter}_${p.verseStart}` === key)) return prev
      return [...prev, newPassage]
    })
  }

  const handleAddPassage = () => {
    if (!selectedBook || !chapter || !verseStart) return
    const ch = parseInt(chapter)
    const vs = parseInt(verseStart)
    const ve = verseEnd ? parseInt(verseEnd) : null
    const p = ve ? `${selectedBook.abbr} ${ch}:${vs}-${ve}` : `${selectedBook.abbr} ${ch}:${vs}`
    addPassageToSelection(selectedBook.name, ch, vs, ve, p)
    // Clear input for next addition
    setChapter('')
    setVerseStart('')
    setVerseEnd('')
  }

  const handleRemovePassage = (index: number) => {
    setSelectedPassages(prev => prev.filter((_, i) => i !== index))
  }

  const handleCreate = async () => {
    if (!isFormValid) return
    const newId = `proj-${Date.now().toString(36)}`
    const now = new Date().toISOString()

    const passages = selectedPassages.length > 0 ? selectedPassages : []
    const primaryPassage = passages.length > 0 ? passages[0] : null
    const ch = primaryPassage ? String(primaryPassage.chapter) : chapter
    const vs = primaryPassage ? String(primaryPassage.verseStart) : verseStart
    const ve = primaryPassage ? (primaryPassage.verseEnd ? String(primaryPassage.verseEnd) : undefined) : verseEnd
    const primaryBook = primaryPassage ? BIBLE_BOOKS.find(b => b.name === primaryPassage.book) : selectedBook
    const passageStr = primaryPassage ? primaryPassage.passage : (ve ? `${selectedBook?.abbr} ${ch}:${vs}-${ve}` : `${selectedBook?.abbr} ${ch}:${vs}`)
    const bookName = primaryPassage ? primaryPassage.book : (selectedBook?.name || '')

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

    // DB에도 저장 (직조대/통찰 연결/이음 기능이 DB에서 찾을 수 있도록)
    let apiId: string | null = null
    try {
      const res = await fetch('/api/sermons', {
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
        // API ID로 localStorage 항목의 ID를 교체 (중복 방지)
        if (apiId && apiId !== newId) {
          const refreshed = getCustomProjects()
          const idx2 = refreshed.findIndex(p => p.id === newId)
          if (idx2 !== -1) {
            refreshed[idx2] = { ...refreshed[idx2], id: apiId }
            setStorageItem('custom_projects', refreshed)
            // useProjects/refetch 트리거 (storage event로는 미동작하므로 직접 호출)
            window.dispatchEvent(new StorageEvent('storage', { key: 'custom_projects' }))
          }
          router.push(`/advanced/projects/${apiId}?tab=overview&new=true`)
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

    router.push(`/advanced/projects/${newId}?tab=overview&new=true`)
  }

  return (
    <div className="min-h-full pb-20 bg-[#FAF9F6] text-[#161614]">
      <div className="max-w-[1100px] mx-auto px-6 py-8 space-y-8">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6">
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C877E]">New Sermon Project</span>
            <h1 className="font-editorial text-3xl font-semibold text-[#161614] tracking-tight">
              새 설교 프로젝트
            </h1>
            <p className="text-sm text-[#57534E]">
              성경 본문을 선택하고 새로운 설교 프로젝트를 시작하세요
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/advanced/projects/expository/new')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#2F483B] bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#E6E2D9] transition-all"
            >
              <BookOpen className="w-3.5 h-3.5" />
              성경 한 권 강해
            </button>
            <button
              onClick={() => router.push('/advanced/projects')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#57534E] hover:text-[#161614] bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              목록으로
            </button>
          </div>
        </div>

        {/* ── Progress Steps ── */}
        <div className="flex items-center gap-8 px-1">
          <StepIndicator step={1} current={1} label="본문 선택" />
          <div className="flex-1 h-px bg-[#E6E2D9]" />
          <StepIndicator step={2} current={1} label="기본 정보" />
          <div className="flex-1 h-px bg-[#E6E2D9]" />
          <StepIndicator step={3} current={1} label="생성" />
        </div>

        {/* ════════════════════════════════════════════ */}
        {/* STEP 1: 성경 본문 선택 */}
        {/* ════════════════════════════════════════════ */}
        <section className="bg-white rounded-xl border border-[#E6E2D9] p-6 sm:p-8 space-y-7 shadow-xs">
          {/* Section Header */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#2F483B] flex items-center justify-center text-xs font-semibold text-white">
              1
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[#161614]">성경 본문 선택</h2>
              <p className="text-xs text-[#57534E]">설교할 말씀의 책과 장, 절을 선택하세요</p>
            </div>
          </div>

          {/* 구약/신약 Tabs */}
          <div className="flex gap-1 bg-[#F4F1EA] rounded-lg p-1 border border-[#E6E2D9] w-fit">
            <button
              onClick={() => { setTestament('OT'); setSelectedBook(null) }}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
                testament === 'OT'
                  ? 'bg-white text-[#161614] border border-[#E6E2D9] shadow-xs'
                  : 'text-[#57534E] hover:text-[#161614]'
              }`}
            >
              구약 (39권)
            </button>
            <button
              onClick={() => { setTestament('NT'); setSelectedBook(null) }}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
                testament === 'NT'
                  ? 'bg-white text-[#161614] border border-[#E6E2D9] shadow-xs'
                  : 'text-[#57534E] hover:text-[#161614]'
              }`}
            >
              신약 (27권)
            </button>
          </div>

          {/* Book Grid */}
          <div className="space-y-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">성경 권 선택</span>
            <div className="grid grid-cols-7 sm:grid-cols-8 md:grid-cols-10 gap-1.5">
              {books.map(book => {
                const isSelected = selectedBook?.id === book.id
                return (
                  <button
                    key={book.id}
                    onClick={() => setSelectedBook(isSelected ? null : book)}
                    className={`
                      relative group px-1 py-2 rounded-lg text-xs font-medium transition-all duration-150
                      ${isSelected
                        ? 'bg-[#2F483B] text-white border border-[#2F483B]'
                        : 'bg-[#FAF9F6] text-[#57534E] hover:bg-[#F4F1EA] hover:text-[#161614] border border-[#E6E2D9]'
                      }
                    `}
                    title={book.name}
                  >
                    <span className="block text-xs font-semibold">{book.abbr}</span>
                    <span className="block text-[9px] opacity-70 mt-0.5">{book.chapters}장</span>
                    {/* Tooltip on hover */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded-md bg-[#161614] text-[11px] text-white font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-20">
                      {book.name}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Selected Book + Verse Inputs */}
          {selectedBook && (
            <div className="animate-fade-in space-y-5">
              {/* Selected Book Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#2F483B]/10 border border-[#2F483B]/25 text-[#2F483B] text-xs font-semibold">
                <BookOpen className="w-4 h-4" />
                {selectedBook.name}
                <span className="text-[#57534E] font-medium">· {selectedBook.chapters}장</span>
                <button
                  onClick={() => setSelectedBook(null)}
                  className="ml-1 p-0.5 rounded hover:bg-[#2F483B]/10 text-[#57534E] hover:text-[#161614] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Chapter & Verse Inputs */}
              <div className="flex flex-wrap items-end gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    장
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={selectedBook.chapters}
                    value={chapter}
                    onChange={e => setChapter(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder={`1-${selectedBook.chapters}`}
                    className="w-20 text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-3 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                    <span className="w-3 h-3 flex items-center justify-center text-[9px]">시</span>
                    절 (시작)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={verseStart}
                    onChange={e => setVerseStart(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="1"
                    className="w-20 text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-3 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium"
                  />
                </div>
                <div className="flex items-center text-[#8C877E] pb-2">
                  <span className="text-lg">~</span>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                    <span className="w-3 h-3 flex items-center justify-center text-[9px]">시</span>
                    절 (끝)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={verseEnd}
                    onChange={e => setVerseEnd(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="선택"
                    className="w-20 text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-3 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium"
                  />
                </div>

                {/* Passage Preview Badge */}
                {passageDisplay && (
                  <div className="ml-2 pb-1 flex items-center gap-2">
                    <div className="px-4 py-2 rounded-lg bg-[#F4F1EA] border border-[#2F483B]/25 text-[#2F483B] text-sm font-semibold">
                      {passageDisplay}
                    </div>
                    <button
                      onClick={handleAddPassage}
                      className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#2F483B]/10 hover:bg-[#2F483B]/20 border border-[#2F483B]/25 text-[#2F483B] text-xs font-medium transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      추가
                    </button>
                  </div>
                )}
              </div>

              {/* Selected Passages List */}
              {selectedPassages.length > 0 && (
                <div className="animate-fade-in mt-4 p-4 rounded-lg bg-[#FAF9F6] border border-[#E6E2D9]">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-3.5 h-3.5 text-[#2F483B]" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">선택된 본문 ({selectedPassages.length}개)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedPassages.map((p, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-[#E6E2D9] text-[#161614] text-xs font-medium"
                      >
                        <span className="w-4 h-4 rounded-full bg-[#2F483B]/10 text-[#2F483B] text-[10px] font-semibold flex items-center justify-center">{i + 1}</span>
                        {p.passage}
                        <button
                          onClick={() => handleRemovePassage(i)}
                          className="ml-1 p-0.5 rounded hover:bg-[#F4F1EA] text-[#8C877E] hover:text-[#161614] transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recent Passages Quick Select */}
          <div className="space-y-3 pt-4 border-t border-[#E6E2D9]">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#8C877E]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">최근 연구한 본문</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentPassages.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleQuickPassage(p.book, p.chapter, p.verseStart, p.verseEnd)}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] hover:bg-[#F4F1EA] border border-[#E6E2D9] hover:border-[#2F483B]/35 text-xs font-medium text-[#57534E] hover:text-[#2F483B] transition-all"
                >
                  {p.display}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════ */}
        {/* STEP 2: 기본 정보 입력 */}
        {/* ════════════════════════════════════════════ */}
        <section className="bg-white rounded-xl border border-[#E6E2D9] p-6 sm:p-8 space-y-7 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center text-xs font-semibold text-[#161614]">
              2
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[#161614]">기본 정보 입력</h2>
              <p className="text-xs text-[#57534E]">설교 프로젝트의 기본 정보를 입력하세요</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Title */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                설교 제목
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="설교 제목을 입력하거나 본문 기반 추천을 받아보세요"
                  className="flex-1 text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-4 py-2.5 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium"
                />
                {(selectedBook || selectedPassages.length > 0) && (
                  <button
                    onClick={handleSuggest}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#E6E2D9] text-[#2F483B] text-xs font-medium transition-all shrink-0"
                    title={selectedPassages.length > 1 ? `제목 추천 (다중 본문 ${selectedPassages.length}개 통합)` : '제목 추천'}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    제목 추천
                    {selectedPassages.length > 1 && (
                      <span className="px-1.5 py-0.5 rounded bg-[#2F483B]/15 text-[10px] font-semibold">
                        ×{selectedPassages.length}
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* 제목 추천 패널 */}
              {showSuggestions && selectedBook && (
                <div className="animate-fade-in mt-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D9] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-[#2F483B]" />
                      <span className="text-xs font-semibold text-[#161614]">제목 추천 5가지</span>
                    </div>
                    <button
                      onClick={() => setShowSuggestions(false)}
                      className="p-0.5 rounded hover:bg-[#EAE5DA] text-[#8C877E] hover:text-[#161614] transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {suggesting ? (
                    <div className="flex items-center justify-center gap-2 py-6">
                      <Loader2 className="w-4 h-4 text-[#2F483B] animate-spin" />
                      <span className="text-xs text-[#57534E] font-medium">본문을 분석하여 제목을 추천 중...</span>
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <p className="text-xs text-[#57534E] font-medium">추천 제목을 생성하지 못했습니다.</p>
                      <button
                        onClick={handleSuggest}
                        className="mt-2 text-xs text-[#2F483B] hover:underline font-semibold transition-colors"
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
                            onClick={() => { setTitle(s.title); setShowSuggestions(false) }}
                            className="w-full text-left p-3 rounded-lg bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] hover:border-[#2F483B]/35 transition-all group"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full bg-[#F4F1EA] text-[#2F483B] text-[10px] font-semibold flex items-center justify-center shrink-0">
                                    {i + 1}
                                  </span>
                                  <StyleIcon className="w-3 h-3 text-[#2F483B] shrink-0" />
                                  <span className="text-xs font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors">
                                    {s.title}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#57534E] mt-1.5 ml-7 leading-relaxed">
                                  {s.reason}
                                </p>
                                {s.passages_used && s.passages_used.length > 0 && (
                                  <div className="flex items-center gap-1 flex-wrap mt-1.5 ml-7">
                                    {s.passages_used.map((ref, j) => (
                                      <span
                                        key={j}
                                        className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] text-[10px] font-medium tabular-nums"
                                      >
                                        {ref}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="shrink-0 mt-0.5 px-2.5 py-1 rounded-md bg-[#2F483B]/10 text-[#2F483B] text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                                적용
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sermon Date */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                설교 날짜
              </label>
              <input
                type="date"
                value={sermonDate}
                onChange={e => setSermonDate(e.target.value)}
                className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-4 py-2.5 text-[#161614] outline-none focus:border-[#2F483B] transition-all font-medium"
              />
            </div>

            {/* Season */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                <Layers className="w-3 h-3" />
                교회 절기
              </label>
              <select
                value={season}
                onChange={e => setSeason(e.target.value)}
                className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-4 py-2.5 text-[#161614] outline-none focus:border-[#2F483B] transition-all font-medium cursor-pointer"
              >
                {SEASONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Preacher */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                <User className="w-3 h-3" />
                설교자
              </label>
              <input
                type="text"
                value={preacher}
                onChange={e => setPreacher(e.target.value)}
                className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-4 py-2.5 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium"
              />
            </div>

            {/* Sermon Type */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                <Zap className="w-3 h-3" />
                설교 유형
              </label>
              <select
                value={sermonType}
                onChange={e => setSermonType(e.target.value)}
                className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-4 py-2.5 text-[#161614] outline-none focus:border-[#2F483B] transition-all font-medium cursor-pointer"
              >
                {SERMON_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Audience */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#8C877E] flex items-center gap-1">
                <HelpCircle className="w-3 h-3" />
                회중
              </label>
              <select
                value={audience}
                onChange={e => setAudience(e.target.value)}
                className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-4 py-2.5 text-[#161614] outline-none focus:border-[#2F483B] transition-all font-medium cursor-pointer"
              >
                {AUDIENCE_OPTIONS.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════ */}
        {/* STEP 3: 연구 옵션 & 생성 */}
        {/* ════════════════════════════════════════════ */}
        <section className="bg-white rounded-xl border border-[#E6E2D9] p-6 sm:p-8 space-y-7 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center text-xs font-semibold text-[#161614]">
              3
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[#161614]">연구 옵션 & 생성</h2>
              <p className="text-xs text-[#57534E]">초기 연구 구성을 설정하고 프로젝트를 생성하세요</p>
            </div>
          </div>

          {/* Research Toggle Card */}
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E6E2D9] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                  aiEnabled ? 'bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/25' : 'bg-[#F4F1EA] text-[#8C877E] border border-[#E6E2D9]'
                }`}>
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#161614]">자동 본문 연구와 함께 시작하기</p>
                  <p className="text-xs text-[#57534E]">프로젝트 생성 후 본문 배경과 대지 초안을 함께 준비합니다</p>
                </div>
              </div>
              <button
                onClick={() => setAiEnabled(!aiEnabled)}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 ${
                  aiEnabled ? 'bg-[#2F483B]' : 'bg-[#D5CFC4]'
                }`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-300 ${
                  aiEnabled ? 'left-[26px]' : 'left-0.5'
                }`} />
              </button>
            </div>

            {aiEnabled && (
              <div className="animate-fade-in grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E6E2D9]">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white border border-[#E6E2D9]">
                  <BookOpen className="w-4 h-4 text-[#2F483B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#161614]">본문 분석</p>
                    <p className="text-[11px] text-[#57534E]">원어 분석, 배경 설명, 구조 개요</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white border border-[#E6E2D9]">
                  <Layers className="w-4 h-4 text-[#2F483B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#161614]">대지 초안</p>
                    <p className="text-[11px] text-[#57534E]">본문 기반 3-4개 대지와 소제목</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white border border-[#E6E2D9]">
                  <MessageSquare className="w-4 h-4 text-[#2F483B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#161614]">제목 제안</p>
                    <p className="text-[11px] text-[#57534E]">설교 제목 5개 후보 자동 구성</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Summary & Create */}
          <div className="space-y-4">
            {/* Creation Summary */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#57534E] font-medium">
              <span className="text-[#8C877E]">요약:</span>
              {selectedPassages.length > 0 ? (
                <span className="px-2.5 py-1 rounded-md bg-[#F4F1EA] text-[#161614] font-semibold">
                  본문 {selectedPassages.length}개
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-md bg-[#F4F1EA] text-[#161614] font-semibold">
                  {passageDisplay || '본문 미선택'}
                </span>
              )}
              {title && (
                <span className="px-2.5 py-1 rounded-md bg-[#F4F1EA] text-[#161614] font-semibold">
                  {title}
                </span>
              )}
              <span className="text-[#8C877E]">{sermonDate}</span>
              <span className="text-[#8C877E]">{sermonType}</span>
            </div>

            {/* Create Button */}
            <button
              onClick={handleCreate}
              disabled={!isFormValid}
              className={`
                w-full flex items-center justify-center gap-2.5 py-3.5 rounded-lg text-sm font-medium transition-all duration-200
                ${isFormValid
                  ? 'bg-[#2F483B] hover:bg-[#23382D] text-white'
                  : 'bg-[#F4F1EA] text-[#8C877E] cursor-not-allowed border border-[#E6E2D9]'
                }
              `}
            >
              {isFormValid ? (
                <>
                  <Zap className="w-4 h-4" />
                  {selectedPassages.length > 0
                    ? `${selectedPassages.length}개 본문 프로젝트 생성하기`
                    : '프로젝트 생성하기'
                  }
                  <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  본문과 제목을 입력해주세요
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-[#8C877E]">
              프로젝트를 생성하면 연구 단계로 자동 설정되며, 언제든지 수정할 수 있습니다
            </p>
          </div>
        </section>
      </div>

      {toast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg border shadow-md text-xs font-medium transition-all ${
          toast.kind === 'success'
            ? 'bg-white border-[#2F483B]/30 text-[#2F483B]'
            : 'bg-rose-50 border-rose-200 text-rose-700'
        }`}>
          {toast.text}
        </div>
      )}
    </div>
  )
}
