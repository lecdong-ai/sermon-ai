'use client'

import { useState, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useProjects } from '@/lib/advanced/useProjects'
import { useAuth } from '@/components/AuthProvider'
import { PROJECT_STATUS_LABELS } from '@/lib/advanced/types'
import type { ProjectStatus, AdvancedProject } from '@/lib/advanced/types'
import {
  Plus, Search, Flame, CheckCircle, BookOpen, FileText,
  Clock, Pen, Eye, Archive, ChevronRight, Sparkles, Zap,
  BarChart2, Calendar, AlignLeft, ArrowRight, Trash2,
  Loader2, RefreshCw, AlertTriangle, ChevronDown, X,
} from 'lucide-react'
import { getStorageItem, setStorageItem } from '@/lib/storage'
import type { JohnManuscriptData } from '@/lib/advanced/johnManuscriptData'
import { BIBLE_BOOKS } from '@/lib/advanced/bibleBooks'
import type { BibleBook } from '@/lib/advanced/bibleBooks'

/* ── 상태별 색상 매핑 ── */
const STATUS_COLORS: Record<ProjectStatus, { bg: string; text: string; border: string; dot: string }> = {
  research:  { bg: 'bg-sky-50',      text: 'text-sky-800',     border: 'border-sky-200',     dot: 'bg-sky-600' },
  prepare:   { bg: 'bg-amber-50',    text: 'text-amber-800',   border: 'border-amber-200',   dot: 'bg-amber-600' },
  writing:   { bg: 'bg-[#2F483B]/10',text: 'text-[#2F483B]',   border: 'border-[#2F483B]/25',dot: 'bg-[#2F483B]' },
  review:    { bg: 'bg-purple-50',   text: 'text-purple-800',  border: 'border-purple-200',  dot: 'bg-purple-600' },
  completed: { bg: 'bg-emerald-50',  text: 'text-emerald-800', border: 'border-emerald-200', dot: 'bg-emerald-600' },
  archived:  { bg: 'bg-[#F4F1EA]',   text: 'text-[#57534E]',   border: 'border-[#E6E2D9]',   dot: 'bg-[#8C877E]' },
}

const STATUS_FILTERS: { key: 'all' | ProjectStatus; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'research', label: '연구 중' },
  { key: 'prepare', label: '준비 중' },
  { key: 'writing', label: '작성 중' },
  { key: 'review', label: '검토 중' },
  { key: 'completed', label: '완료' },
]

const STATUS_ICONS: Record<ProjectStatus, any> = {
  research: BookOpen,
  prepare: AlignLeft,
  writing: Pen,
  review: Eye,
  completed: CheckCircle,
  archived: Archive,
}

/* ── 진행률 계산 ── */
function getProgress(project: AdvancedProject): number {
  // 1. localStorage에서 실제 manuscript 데이터 확인
  try {
    const ms = getStorageItem<JohnManuscriptData | null>(`manuscript_${project.id}`, null)
    if (ms?.sections && ms.sections.length > 0) {
      const total = ms.sections.length
      const filled = ms.sections.filter(s => s.content?.trim().length > 0).length
      if (total > 0) return Math.round((filled / total) * 100)
    }
  } catch { /* ignore */ }

  // 2. fallback: 상태 기반 추정
  const map: Record<ProjectStatus, number> = {
    research: 10, prepare: 35, writing: 65, review: 85, completed: 100, archived: 100,
  }
  return map[project.status]
}

/* ── 상태 뱃지 ── */
function DarkStatusBadge({ status }: { status: ProjectStatus }) {
  const c = STATUS_COLORS[status]
  const Icon = STATUS_ICONS[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${c.bg} ${c.text} ${c.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  )
}

/* ── 프로젝트 카드 ── */
function ProjectCard({ project, onClick, onDelete }: { project: AdvancedProject; onClick: () => void; onDelete?: () => void }) {
  const progress = getProgress(project)
  const c = STATUS_COLORS[project.status]
  
  // 예배일 D-Day 계산
  const daysLeft = Math.ceil((new Date(project.sermonDate).getTime() - new Date().setHours(0,0,0,0)) / 86400000)

  return (
    <div
      className="group relative rounded-xl border border-[#E6E2D9] bg-white hover:border-[#2F483B]/40 hover:shadow-sm transition-all duration-200 cursor-pointer overflow-hidden flex flex-col"
    >
      {/* 상단 색상 스트립 */}
      <div className={`h-[3px] w-full ${c.dot}`} />

      <div className="p-5 flex flex-col gap-4 flex-1">
        {/* 헤더 */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0" onClick={onClick}>
            <h3 className="font-editorial text-base font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors leading-snug line-clamp-2">
              {project.title}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {project.passages && project.passages.length > 0 ? (
                project.passages.map((p, i) => (
                  <span key={i} className="text-[10px] font-semibold text-[#2F483B] bg-[#2F483B]/10 border border-[#2F483B]/20 px-2 py-0.5 rounded">
                    {p.passage}
                  </span>
                ))
              ) : (
                <span className="text-[10px] font-semibold text-[#2F483B] bg-[#2F483B]/10 border border-[#2F483B]/20 px-2 py-0.5 rounded">
                  {project.passage}
                </span>
              )}
              {project.sermonType && (
                <span className="text-[10px] text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-1.5 py-0.5 rounded font-semibold">
                  {project.sermonType}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-1">
              {onDelete && (
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete() }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-50 text-[#8C877E] hover:text-rose-700 transition-all duration-200"
                  title="프로젝트 삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <DarkStatusBadge status={project.status} />
            </div>
            
            {/* D-Day 특화 배지 */}
            {daysLeft > 0 ? (
              <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                daysLeft <= 3 
                  ? 'bg-rose-50 text-rose-700 border-rose-200' 
                  : daysLeft <= 7 
                  ? 'bg-amber-50 text-amber-800 border-amber-200' 
                  : 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]'
              }`}>
                <Flame className="w-3 h-3" />
                D-{daysLeft}
              </span>
            ) : daysLeft === 0 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/25">
                <Flame className="w-3 h-3" />
                오늘 설교
              </span>
            ) : null}
          </div>
        </div>

        {/* 핵심 메시지 */}
        {project.coreMessage ? (
          <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed" onClick={onClick}>
            {project.coreMessage}
          </p>
        ) : (
          <p className="text-xs text-[#8C877E] italic">작성된 핵심 메시지가 없습니다.</p>
        )}

        {/* 테마 태그 */}
        {project.themeNames.length > 0 && (
          <div className="flex flex-wrap gap-1" onClick={onClick}>
            {project.themeNames.map(t => (
              <span key={t} className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#F4F1EA] text-[#2F483B] border border-[#E6E2D9]">
                #{t}
              </span>
            ))}
            {project.tagNames.slice(0, 2).map(t => (
              <span key={t} className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9]">
                {t}
              </span>
            ))}
          </div>
        )}

        {/* 진행률 바 */}
        <div className="space-y-1.5 mt-auto pt-1" onClick={onClick}>
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold text-[#8C877E] uppercase tracking-wider">진행율</span>
            <span className={`text-[11px] font-semibold ${c.text}`}>{progress}%</span>
          </div>
          <div className="h-1 rounded-full bg-[#F4F1EA] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                project.status === 'completed' ? 'bg-[#2F483B]' :
                project.status === 'writing'   ? 'bg-[#2F483B]' :
                project.status === 'prepare'   ? 'bg-amber-600' :
                'bg-[#8C877E]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* 메타 정보 */}
        <div className="flex items-center justify-between text-[11px] font-medium text-[#8C877E] pt-2.5 border-t border-[#E6E2D9]" onClick={onClick}>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-[#8C877E]" />
            <span>{project.sermonDate}</span>
          </div>
          <div className="flex items-center gap-3">
            {project.wordCount > 0 && (
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3 text-[#8C877E]" />
                {project.wordCount.toLocaleString()}자
              </span>
            )}
            <span className="bg-white/5 px-1 py-0.2 rounded text-[9px] border border-white/10">v{project.version}</span>
          </div>
        </div>
      </div>

      {/* 열기 버튼 (hover 시) */}
      <div className="px-5 pb-4 opacity-0 group-hover:opacity-100 transition-all duration-200">
        <div
          onClick={onClick}
          className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-[11px] font-bold cursor-pointer hover:bg-indigo-600 hover:text-white transition-all duration-200"
        >
          <span>원고 집필실 입장</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  )
}

function ArchivedProjectCard({ project, onOpen, onUnarchive, onDelete }: {
  project: AdvancedProject; onOpen: () => void; onUnarchive: () => void; onDelete?: () => void
}) {
  return (
    <div
      className="group relative rounded-xl border border-[#E6E2D9] bg-white/80 hover:bg-white hover:border-[#D5CFC4] transition-all duration-200 cursor-pointer overflow-hidden flex flex-col"
    >
      <div className="h-[3px] w-full bg-[#8C877E]" />
      <div className="p-5 flex flex-col gap-4 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0" onClick={onOpen}>
            <h3 className="font-editorial text-base font-semibold text-[#57534E] group-hover:text-[#161614] transition-colors leading-snug line-clamp-2">
              {project.title}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {project.passages && project.passages.length > 0 ? (
                project.passages.map((p, i) => (
                  <span key={i} className="text-[10px] font-semibold text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-2 py-0.5 rounded">
                    {p.passage}
                  </span>
                ))
              ) : (
                <span className="text-[10px] font-semibold text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-2 py-0.5 rounded">
                  {project.passage}
                </span>
              )}
              {project.sermonType && (
                <span className="text-[10px] text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-1.5 py-0.5 rounded font-semibold">
                  {project.sermonType}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1 shrink-0">
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete() }}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-50 text-[#8C877E] hover:text-rose-700 transition-all duration-200"
                title="프로젝트 삭제"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9]">
              보관됨
            </span>
          </div>
        </div>
        
        <p className="text-xs text-[#8C877E] italic">이 프로젝트는 아카이브 보관실로 이동되었습니다.</p>
        
        <div className="flex gap-2 mt-auto pt-2">
          <button
            onClick={(e) => { e.stopPropagation(); onUnarchive() }}
            className="flex-1 text-xs font-medium bg-[#F4F1EA] hover:bg-[#EAE5DA] text-[#2F483B] py-2 rounded-lg transition-all duration-200 border border-[#E6E2D9]"
          >
            보관 해제
          </button>
          <button
            onClick={onOpen}
            className="flex-1 text-xs font-medium bg-white hover:bg-[#FAF9F6] text-[#161614] py-2 rounded-lg transition-all duration-200 border border-[#E6E2D9]"
          >
            열기
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── 상단 통계 카드 ── */
function StatCard({ label, value, sub, color, icon: Icon }: { 
  label: string; 
  value: string | number; 
  sub?: string; 
  color: string;
  icon?: any;
  bgGradient?: string;
}) {
  return (
    <div className="rounded-xl border border-[#E6E2D9] bg-white p-5 flex flex-col justify-between min-h-[108px] group transition-all duration-200 hover:border-[#D5CFC4] shadow-xs">
      <div className="flex justify-between items-start">
        <span className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${color}`}>{label}</span>
        {Icon && <Icon className={`w-4 h-4 ${color} opacity-70`} />}
      </div>
      <div className="mt-4">
        <span className="font-editorial text-2xl font-semibold text-[#161614] tracking-tight">{value}</span>
        {sub && <span className="text-xs text-[#8C877E] ml-1 font-medium">{sub}</span>}
      </div>
    </div>
  )
}

/* ── 다음 주일 날짜 헬퍼 ── */
function getNextSunday(): string {
  const d = new Date()
  const daysUntilSunday = (7 - d.getDay() + 0) % 7 || 7
  d.setDate(d.getDate() + daysUntilSunday)
  return d.toISOString().slice(0, 10)
}

/* ── 메인 컨텐츠 ── */
function ProjectsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchQuery = searchParams.get('search') || ''
  const { user } = useAuth()
  const preacherName = user?.user_metadata?.name || user?.email?.split('@')[0] || ''

  // ⚡ 1초 설교 퀵 빌더 상태값
  const [quickBookId, setQuickBookId] = useState<string>('')
  const [quickChapter, setQuickChapter] = useState<string>('')
  const [quickVerseStart, setQuickVerseStart] = useState<string>('')
  const [quickVerseEnd, setQuickVerseEnd] = useState<string>('')
  const [quickTitle, setQuickTitle] = useState<string>('')
  const [quickSermonType, setQuickSermonType] = useState<string>('주일예배')
  const [quickDate, setQuickDate] = useState<string>(getNextSunday())
  const [creatingQuick, setCreatingQuick] = useState<boolean>(false)
  const [showQuickBuilder, setShowQuickBuilder] = useState<boolean>(true)
  const [quickError, setQuickError] = useState<string | null>(null)
  const [quickSuggesting, setQuickSuggesting] = useState(false)
  const [quickSuggestions, setQuickSuggestions] = useState<Array<{title:string; reason:string}>>([])
  const [showQuickSuggestions, setShowQuickSuggestions] = useState(false)

  const handleQuickSuggest = async () => {
    const book = BIBLE_BOOKS.find(b => b.id === quickBookId)
    if (!book || !quickChapter) return
    setQuickSuggesting(true)
    setShowQuickSuggestions(true)
    try {
      const abbr = book.abbr
      const vs = quickVerseStart || '1'
      const ve = quickVerseEnd || null
      const passageText = ve ? `${abbr} ${quickChapter}:${vs}-${ve}` : `${abbr} ${quickChapter}:${vs}`
      const res = await fetch('/api/advanced/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'suggest-titles',
          data: { passages: [{ book: book.name, chapter: quickChapter, verseStart: vs, verseEnd: ve, text: passageText }], book: book.name, passage: passageText, chapter: quickChapter, verseStart: vs, verseEnd: ve },
        }),
      })
      const json = await res.json()
      if (json.success) {
        let output = (json.data?.output || '').trim()
        if (output.startsWith('```')) output = output.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
        const si = output.indexOf('['), ei = output.lastIndexOf(']')
        if (si !== -1 && ei > si) {
          const parsed = JSON.parse(output.slice(si, ei + 1))
          setQuickSuggestions((Array.isArray(parsed) ? parsed : []).map((s: any) => ({ title: s.title || '', reason: s.reason || '' })))
        } else { setQuickSuggestions([]) }
      } else { setQuickSuggestions([]) }
    } catch { setQuickSuggestions([]) }
    setQuickSuggesting(false)
  }

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setQuickError(null)
    const selectedBook = BIBLE_BOOKS.find(b => b.id === quickBookId)
    if (!selectedBook) {
      setQuickError('성경 권을 선택해주세요.')
      return
    }
    if (!quickChapter.trim() || !quickVerseStart.trim()) {
      setQuickError('장과 시작 절을 입력해주세요.')
      return
    }
    if (!quickTitle.trim()) {
      setQuickError('설교 제목을 입력해주세요.')
      return
    }

    setCreatingQuick(true)
    const newId = `proj-${Date.now().toString(36)}`
    const now = new Date().toISOString()

    const ch = quickChapter.trim()
    const vs = quickVerseStart.trim()
    const ve = quickVerseEnd.trim() || null
    const abbr = selectedBook.abbr
    const passageStr = ve ? `${abbr} ${ch}:${vs}-${ve}` : `${abbr} ${ch}:${vs}`

    const newProject: AdvancedProject = {
      id: newId,
      title: quickTitle.trim(),
      passage: passageStr,
      book: selectedBook.name,
      chapter: parseInt(ch),
      verseStart: parseInt(vs),
      verseEnd: ve ? parseInt(ve) : null,
      status: 'research',
      sermonDate: quickDate,
      preacher: preacherName,
      sermonType: quickSermonType,
      audience: ['장년'],
      season: '일반주일',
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

    // localStorage 저장
    const existing = getStorageItem<AdvancedProject[]>('custom_projects', [])
    existing.push(newProject)
    setStorageItem('custom_projects', existing)

    try {
      const res = await fetch('/api/sermons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newProject.title,
          normalizedPassage: newProject.passage,
          bibleBook: selectedBook.name,
          chapterStart: parseInt(ch),
          chapterEnd: null,
          verseStart: parseInt(vs),
          verseEnd: ve ? parseInt(ve) : null,
          date: quickDate,
          preacher: preacherName,
          sermonType: quickSermonType,
          audience: '장년',
          season: '일반주일',
          status: 'draft',
          passages: [],
        }),
      })

      if (res.ok) {
        const json = await res.json()
        const apiId = json?.data?.id
        if (apiId && apiId !== newId) {
          const refreshed = getStorageItem<AdvancedProject[]>('custom_projects', [])
          const idx = refreshed.findIndex(p => p.id === newId)
          if (idx !== -1) {
            refreshed[idx] = { ...refreshed[idx], id: apiId }
            setStorageItem('custom_projects', refreshed)
          }
          router.push(`/advanced/projects/${apiId}?tab=overview&new=true`)
          return
        }
      }
    } catch (err) {
      console.error('Quick DB save error:', err)
    }

    router.push(`/advanced/projects/${newId}?tab=overview&new=true`)
  }
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all')
  const [sortBy, setSortBy] = useState<'updatedAt' | 'sermonDate' | 'title'>('updatedAt')
  const { projects, stats, loading, error, deleteProject, refetch } = useProjects()
  const visibleProjects = projects

  const handleDelete = async (id: string) => {
    if (!confirm('정말 이 프로젝트를 삭제하시겠습니까?')) return
    await deleteProject(id)
  }

  const filtered = useMemo(() => {
    let list = visibleProjects
    if (statusFilter !== 'all') {
      list = list.filter(p => p.status === statusFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.passage.toLowerCase().includes(q) ||
        p.passages?.some(pg => pg.passage.toLowerCase().includes(q)) ||
        p.coreMessage.toLowerCase().includes(q) ||
        p.sermonType.toLowerCase().includes(q)
      )
    }
    return list
  }, [visibleProjects, searchQuery, statusFilter])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === 'updatedAt') {
        const tA = new Date(a.updatedAt || a.createdAt).getTime()
        const tB = new Date(b.updatedAt || b.createdAt).getTime()
        return tB - tA // 최신 수정순
      } else if (sortBy === 'sermonDate') {
        const tA = new Date(a.sermonDate).getTime()
        const tB = new Date(b.sermonDate).getTime()
        return tA - tB // 예배일이 빠른 순 (D-day 순)
      } else {
        return a.title.localeCompare(b.title, 'ko') // 제목 가나다순
      }
    })
  }, [filtered, sortBy])

  const inProgress = sorted.filter(p => !['completed','archived'].includes(p.status))
  const done = sorted.filter(p => p.status === 'completed')
  const archived = sorted.filter(p => p.status === 'archived')

  const handleUnarchive = async (id: string) => {
    try {
      // localStorage 업데이트
      const custom = getStorageItem<AdvancedProject[]>('custom_projects', [])
      const idx = custom.findIndex(p => p.id === id)
      if (idx !== -1) {
        custom[idx] = { ...custom[idx], status: 'research', updatedAt: new Date().toISOString() }
        setStorageItem('custom_projects', custom)
      }
      // API도 업데이트 (영구 보관 해제)
      try {
        const res = await fetch(`/api/sermons/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'research' }),
        })
        if (!res.ok) {
          console.warn('API 보관 해제 실패:', res.status)
        }
      } catch (e) {
        console.warn('API 보관 해제 네트워크 오류:', e)
      }
      refetch()
    } catch (e) {
      console.error('보관 해제 실패:', e)
    }
  }

  if (loading) {
    return (
      <div className="min-h-full pb-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-[12px] text-slate-500 font-bold">프로젝트 로딩 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-full pb-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 max-w-sm text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-red-400" />
          </div>
          <p className="text-sm font-bold text-white">프로젝트를 불러오지 못했습니다</p>
          <p className="text-[12px] text-slate-500 font-medium">{error}</p>
          <button
            onClick={refetch}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-bold transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full pb-16 bg-[#FAF9F6] text-[#161614]">
      <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-10">

        {/* ── 페이지 헤더 ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6">
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C877E]">Sermon Workspace</span>
            <h1 className="font-editorial text-3xl font-semibold text-[#161614] tracking-tight">
              {searchQuery ? `"${searchQuery}" 검색 결과` : '설교 프로젝트'}
            </h1>
            <p className="text-sm text-[#57534E]">
              {searchQuery
                ? `${filtered.length}개의 프로젝트가 검색되었습니다`
                : '진행 중인 설교 원고와 완료된 사역 자료를 관리합니다'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* 정렬 드롭다운 */}
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E6E2D9] text-xs font-medium text-[#57534E] transition-all hover:border-[#D5CFC4]">
              <span className="text-[#8C877E]">정렬</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-[#161614] font-semibold outline-none cursor-pointer pr-1"
              >
                <option value="updatedAt">최근 수정일순</option>
                <option value="sermonDate">예배일순 (D-day)</option>
                <option value="title">제목 가나다순</option>
              </select>
            </div>

            <button
              onClick={refetch}
              className="p-2.5 rounded-lg bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] hover:text-[#161614] transition-all"
              title="새로고침"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {/* ⚡ 퀵 빌더 토글 */}
            <button
              onClick={() => setShowQuickBuilder(!showQuickBuilder)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-all border ${
                showQuickBuilder
                  ? 'bg-[#2F483B]/10 border-[#2F483B]/30 text-[#2F483B]'
                  : 'bg-white border-[#E6E2D9] text-[#57534E] hover:bg-[#F4F1EA] hover:text-[#161614]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              퀵 생성
            </button>
            <button
              onClick={() => router.push('/advanced/projects/expository/new')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#E6E2D9] text-[#161614] text-xs font-medium transition-all"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#2F483B]" />
              성경 한 권 강해
            </button>
            <button
              onClick={() => router.push('/advanced/projects/new')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              새 프로젝트
            </button>
          </div>
        </div>

        {/* ── 통계 카드 ── */}
        {!searchQuery && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard label="전체 프로젝트" value={stats.totalProjects} sub="편" color="text-[#2F483B]" icon={BookOpen} />
            <StatCard label="진행 중" value={stats.inProgress} sub="활성" color="text-amber-700" icon={Zap} />
            <StatCard label="완료 설교" value={stats.completed} sub="편" color="text-emerald-700" icon={CheckCircle} />
            <StatCard label="보관됨" value={stats.archived} sub="편" color="text-[#57534E]" icon={Archive} />
            <StatCard label="누적 원고량" value={(stats.totalWords / 10000).toFixed(1)} sub="만 자" color="text-[#57534E]" icon={FileText} />
          </div>
        )}

        {/* ── 퀵 빌더 ── */}
        {!searchQuery && showQuickBuilder && (
          <form onSubmit={handleQuickCreate} className="rounded-xl border border-[#E6E2D9] bg-white p-6 shadow-xs">
            <div className="space-y-5">
              {/* 헤더 */}
              <div className="flex items-center justify-between border-b border-[#E6E2D9] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center">
                    <Zap className="w-4 h-4 text-[#2F483B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#161614]">빠른 설교 생성</h3>
                    <p className="text-xs text-[#57534E]">본문과 제목만 입력하면 즉시 집필실로 입장합니다</p>
                  </div>
                </div>
                <button type="button" onClick={() => setShowQuickBuilder(false)} className="p-1.5 rounded-lg hover:bg-[#F4F1EA] text-[#8C877E] hover:text-[#161614] transition-all">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 폼 그리드 */}
              <div className="grid grid-cols-2 sm:grid-cols-6 lg:grid-cols-12 gap-3">
                {/* 성경 권 */}
                <div className="col-span-2 sm:col-span-3 lg:col-span-3 space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#8C877E]">성경 권</label>
                  <select
                    value={quickBookId}
                    onChange={e => setQuickBookId(e.target.value)}
                    className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-3 py-2 text-[#161614] outline-none focus:border-[#2F483B] transition-all font-medium cursor-pointer"
                  >
                    <option value="">선택</option>
                    <optgroup label="── 신약 ──">
                      {BIBLE_BOOKS.filter(b => b.testament === 'NT').map(b => (
                        <option key={b.id} value={b.id}>{b.abbr} ({b.name})</option>
                      ))}
                    </optgroup>
                    <optgroup label="── 구약 ──">
                      {BIBLE_BOOKS.filter(b => b.testament === 'OT').map(b => (
                        <option key={b.id} value={b.id}>{b.abbr} ({b.name})</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* 장 */}
                <div className="col-span-1 sm:col-span-1 lg:col-span-1 space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#8C877E]">장</label>
                  <input type="number" min={1} value={quickChapter} onChange={e => setQuickChapter(e.target.value.replace(/\D/g,'').slice(0,3))}
                    placeholder="1" className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-2.5 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium" />
                </div>

                {/* 시작 절 */}
                <div className="col-span-1 sm:col-span-1 lg:col-span-1 space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#8C877E]">시작절</label>
                  <input type="number" min={1} value={quickVerseStart} onChange={e => setQuickVerseStart(e.target.value.replace(/\D/g,'').slice(0,3))}
                    placeholder="1" className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-2.5 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium" />
                </div>

                {/* 끝 절 */}
                <div className="col-span-1 sm:col-span-1 lg:col-span-1 space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#8C877E]">끝절</label>
                  <input type="number" min={1} value={quickVerseEnd} onChange={e => setQuickVerseEnd(e.target.value.replace(/\D/g,'').slice(0,3))}
                    placeholder="—" className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-2.5 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium" />
                </div>

                {/* 설교 제목 + 제목 추천 */}
                <div className="col-span-2 sm:col-span-6 lg:col-span-6 space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#8C877E]">설교 제목</label>
                  <div className="flex gap-1.5">
                    <input type="text" value={quickTitle} onChange={e => setQuickTitle(e.target.value)}
                      placeholder="예: 하나님의 사랑" className="flex-1 text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-3 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#2F483B] transition-all font-medium" />
                    {quickBookId && quickChapter && (
                      <button type="button" onClick={handleQuickSuggest} disabled={quickSuggesting}
                        className="shrink-0 flex items-center gap-1 px-3 py-2 rounded-lg bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#E6E2D9] text-[#2F483B] text-xs font-medium transition-all disabled:opacity-50">
                        {quickSuggesting ? <Loader2 className="w-3 h-3 animate-spin" /> : <BookOpen className="w-3 h-3" />}
                        추천
                      </button>
                    )}
                  </div>
                </div>

                {/* 설교 분류 */}
                <div className="col-span-1 sm:col-span-2 lg:col-span-4 space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#8C877E]">분류</label>
                  <select value={quickSermonType} onChange={e => setQuickSermonType(e.target.value)}
                    className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-3 py-2 text-[#161614] outline-none focus:border-[#2F483B] transition-all font-medium cursor-pointer">
                    {['주일예배','수요예배','금요기도회','새벽기도회','특별집회','부흥회','수련회'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* 예배일 */}
                <div className="col-span-1 sm:col-span-2 lg:col-span-5 space-y-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#8C877E]">예배일</label>
                  <input type="date" value={quickDate} onChange={e => setQuickDate(e.target.value)}
                    className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-lg px-3 py-2 text-[#161614] outline-none focus:border-[#2F483B] transition-all font-medium" />
                </div>

                {/* 생성 버튼 */}
                <div className="col-span-2 sm:col-span-2 lg:col-span-3 flex items-end">
                  <button
                    type="submit"
                    disabled={creatingQuick}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creatingQuick ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <><Zap className="w-3.5 h-3.5" />집필실 시작</>
                    )}
                  </button>
                </div>
              </div>

              {/* 제목 추천 결과 패널 */}
              {showQuickSuggestions && (
                <div className="rounded-lg bg-[#FAF9F6] border border-[#E6E2D9] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#2F483B]" /> 제목 추천
                    </span>
                    <button type="button" onClick={() => setShowQuickSuggestions(false)} className="p-0.5 rounded hover:bg-[#EAE5DA] text-[#8C877E] hover:text-[#161614] transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {quickSuggesting ? (
                    <div className="flex items-center justify-center gap-2 py-4">
                      <Loader2 className="w-3.5 h-3.5 text-[#2F483B] animate-spin" />
                      <span className="text-xs text-[#57534E]">본문 분석 중...</span>
                    </div>
                  ) : quickSuggestions.length === 0 ? (
                    <p className="text-xs text-[#8C877E] py-3 text-center">추천 결과가 없습니다. 다시 시도해주세요.</p>
                  ) : (
                    <div className="space-y-1">
                      {quickSuggestions.map((s, i) => (
                        <button key={i} type="button"
                          onClick={() => { setQuickTitle(s.title); setShowQuickSuggestions(false) }}
                          className="w-full text-left px-3 py-2 rounded-lg bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] transition-all group">
                          <span className="text-xs font-semibold text-[#161614] group-hover:text-[#2F483B]">{s.title}</span>
                          <p className="text-[11px] text-[#57534E] mt-0.5 line-clamp-1">{s.reason}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 에러 메시지 */}
              {quickError && (
                <p className="text-xs text-rose-700 font-medium flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {quickError}
                </p>
              )}
            </div>
          </form>
        )}

        {/* ── 상태 필터 탭 ── */}
        {!searchQuery && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F1EA] border border-[#E6E2D9] w-fit flex-wrap">
            {STATUS_FILTERS.map(f => {
              const isActive = statusFilter === f.key
              const count = f.key === 'all'
                ? visibleProjects.length
                : visibleProjects.filter(p => p.status === f.key).length
              return (
                <button
                  key={f.key}
                  onClick={() => setStatusFilter(f.key)}
                  className={`
                    flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
                    ${isActive
                      ? f.key === 'all'
                        ? 'bg-white text-[#161614] border border-[#E6E2D9] shadow-xs'
                        : `${STATUS_COLORS[f.key].bg} ${STATUS_COLORS[f.key].text} border ${STATUS_COLORS[f.key].border}`
                      : 'text-[#57534E] hover:text-[#161614] hover:bg-white/60'
                    }
                  `}
                >
                  {f.label}
                  <span className={`text-[11px] font-semibold ${isActive ? 'opacity-80' : 'text-[#8C877E]'}`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* ── 프로젝트 목록 ── */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E6E2D9] rounded-xl p-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6 text-[#8C877E]" />
            </div>
            <p className="font-editorial text-lg font-medium text-[#161614]">
              {searchQuery
                ? `"${searchQuery}"에 대한 결과가 없습니다`
                : statusFilter !== 'all'
                ? `'${STATUS_FILTERS.find(f => f.key === statusFilter)?.label}' 상태의 프로젝트가 없습니다`
                : '아직 설교 프로젝트가 없습니다'}
            </p>
            <p className="text-xs text-[#57534E]">새 프로젝트를 시작하여 말씀 연구와 설교 원고를 차분히 준비해 보세요.</p>
            <button
              onClick={() => router.push('/advanced/projects/new')}
              className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-lg bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium transition-all"
            >
              <Plus className="w-4 h-4" />
              첫 프로젝트 시작하기
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {inProgress.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-700" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                    진행 중인 프로젝트 ({inProgress.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {inProgress.map(p => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onClick={() => router.push(`/advanced/projects/${p.id}`)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {done.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#2F483B]" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                    완료된 프로젝트 ({done.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {done.map(p => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onClick={() => router.push(`/advanced/projects/${p.id}`)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {archived.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-[#8C877E]" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                    보관된 프로젝트 ({archived.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {archived.map(p => (
                    <ArchivedProjectCard
                      key={p.id}
                      project={p}
                      onOpen={() => router.push(`/advanced/projects/${p.id}`)}
                      onUnarchive={() => handleUnarchive(p.id)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* ── 빠른 액션 배너 ── */}
        {!searchQuery && (
          <div className="rounded-xl bg-[#F4F1EA] border border-[#E6E2D9] p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2F483B]">Sermon Editorial Desk</span>
                <h3 className="font-editorial text-xl font-semibold text-[#161614]">다음 주일 설교, 차분히 준비를 시작하세요</h3>
                <p className="text-xs text-[#57534E]">본문을 입력하면 연구 노트, 대지 초안, 설교 원고까지 흐름에 맞춰 정리할 수 있습니다.</p>
              </div>
              <button
                onClick={() => router.push('/advanced/projects/new')}
                className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium transition-all"
              >
                <Plus className="w-4 h-4" />
                새 설교 시작
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-full bg-[#FAF9F6]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-7 h-7 border-2 border-[#E6E2D9] border-t-[#2F483B] rounded-full animate-spin" />
          <p className="text-xs text-[#57534E] font-medium">프로젝트 로딩 중...</p>
        </div>
      </div>
    }>
      <ProjectsContent />
    </Suspense>
  )
}
