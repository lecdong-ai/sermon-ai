'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import type { ContiSet, WorshipType } from '@/types/conti'
import { WORSHIP_TYPE_META } from '@/types/conti'
import { getSampleContiList, getSampleConti } from '@/lib/conti/samples'
import {
  loadMockContiList,
  saveMockContiList,
  deleteMockContiData,
  loadMockContiDetail,
} from '@/lib/conti/mockStorage'
import ContiNewDrawer from '@/components/conti/ContiNewDrawer'
import ContiSheetEditor from '@/components/conti/ContiSheetEditor'
import MiniCalendar from '@/components/conti/MiniCalendar'
import WorshipTypeBadge from '@/components/conti/WorshipTypeBadge'
import { useAuth } from '@/components/AuthProvider'
import NotionCopyButton from '@/components/NotionCopyButton'
import { formatContiForNotion } from '@/lib/notionClipboard'
import {
  Plus,
  Music2,
  Search,
  Star,
  Trash2,
  X,
  CalendarDays,
  CalendarRange,
  Layers,
  Pin,
  LayoutGrid,
  List,
  ArrowRight,
  ArrowUpRight,
  Music,
  Calendar,
  Users,
  Globe,
  RotateCcw,
  FileEdit,
  Sparkles,
} from 'lucide-react'

interface PageClientProps {
  initialContis: ContiSet[]
  initialSelectedConti: ContiSet | null
  initialSelectedId: string | null
}

const WORSHIP_ORDER: WorshipType[] = [
  'sunday_am',
  'sunday_pm',
  'wednesday',
  'dawn',
  'special',
]

const WORSHIP_ACCENT: Record<
  WorshipType,
  { dot: string; bar: string; activePill: string; barFill: string }
> = {
  sunday_am: {
    dot: 'bg-[#F5B942]',
    bar: 'bg-[#F5B942]',
    barFill: 'bg-[#F5B942]',
    activePill: 'bg-[#F5B942]/15 text-[#F5B942] border-[#F5B942]/35',
  },
  sunday_pm: {
    dot: 'bg-orange-400',
    bar: 'bg-orange-400',
    barFill: 'bg-orange-400',
    activePill: 'bg-orange-400/15 text-orange-300 border-orange-400/35',
  },
  wednesday: {
    dot: 'bg-emerald-400',
    bar: 'bg-emerald-400',
    barFill: 'bg-emerald-400',
    activePill: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/35',
  },
  dawn: {
    dot: 'bg-indigo-400',
    bar: 'bg-indigo-400',
    barFill: 'bg-indigo-400',
    activePill: 'bg-indigo-400/15 text-indigo-300 border-indigo-400/35',
  },
  special: {
    dot: 'bg-rose-400',
    bar: 'bg-rose-400',
    barFill: 'bg-rose-400',
    activePill: 'bg-rose-400/15 text-rose-300 border-rose-400/35',
  },
}

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function parseLocalDate(iso: string | null): Date | null {
  if (!iso) return null
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  }
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

function getTodayIso(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatDateBadge(iso: string | null): { md: string; weekday: string; full: string } {
  const d = parseLocalDate(iso)
  if (!d) return { md: '미정', weekday: '', full: '날짜 미정' }
  const yy = String(d.getFullYear()).slice(2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const weekday = DAY_NAMES[d.getDay()]
  return {
    md: `${mm}.${dd}`,
    weekday,
    full: `${yy}.${mm}.${dd} (${weekday})`,
  }
}

function formatSpotlightDate(iso: string | null): { month: string; day: string; weekday: string } {
  const d = parseLocalDate(iso)
  if (!d) return { month: '일정', day: '--', weekday: '미정' }
  return {
    month: `${d.getMonth() + 1}월`,
    day: String(d.getDate()).padStart(2, '0'),
    weekday: `${DAY_NAMES[d.getDay()]}요일`,
  }
}

function isThisWeek(dateStr: string): boolean {
  const d = parseLocalDate(dateStr)
  if (!d) return false
  const now = new Date()
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 7)
  return d >= startOfWeek && d < endOfWeek
}

function isThisMonth(dateStr: string): boolean {
  const d = parseLocalDate(dateStr)
  if (!d) return false
  const now = new Date()
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
}

export default function ContiPageClient({
  initialContis,
  initialSelectedId,
}: PageClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [defaultSelectedId, setDefaultSelectedId] = useState<string | null>(null)
  const selectedId = searchParams?.get('id') || defaultSelectedId || initialSelectedId
  const { loading: authLoading } = useAuth()

  const [contis, setContis] = useState<ContiSet[]>(initialContis)
  const [loadingList, setLoadingList] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [useMock, setUseMock] = useState(false)
  const [showNewDrawer, setShowNewDrawer] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [filterType, setFilterType] = useState<WorshipType | 'all'>('all')
  const [pinnedOnly, setPinnedOnly] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const stored = localStorage.getItem('conti:mock:pinned')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const fetchList = useCallback(async () => {
    setLoadingList(true)
    try {
      const res = await fetch('/api/conti', { credentials: 'include' })
      if (res.ok) {
        const json = await res.json()
        if (json.data !== undefined) {
          setContis(json.data || [])
          setUseMock(false)
          setLoadingList(false)
          return
        }
      }
    } catch {
      /* fall through to mock storage */
    }

    const stored = loadMockContiList()
    const sample = getSampleContiList()
    const merged = stored.length > 0 ? stored : sample
    setContis(merged)
    setUseMock(true)
    setLoadingList(false)
  }, [])

  useEffect(() => {
    if (authLoading) return
    fetchList()
  }, [authLoading, fetchList])

  const selectedConti = useMemo(
    () => contis.find((c) => c.id === selectedId) || null,
    [contis, selectedId],
  )

  const selectedContiItems = useMemo(() => {
    if (!selectedConti) return []
    const detail = loadMockContiDetail(selectedConti.id) || getSampleConti(selectedConti.id)
    return detail?.items || []
  }, [selectedConti])

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase()
    return contis.filter((c) => {
      if (q) {
        const inTitle = c.title.toLowerCase().includes(q)
        const inMemo = (c.memo || '').toLowerCase().includes(q)
        if (!inTitle && !inMemo) return false
      }
      if (selectedDate && c.date !== selectedDate) return false
      if (filterType !== 'all' && c.worship_type !== filterType) return false
      if (pinnedOnly && !pinnedIds.includes(c.id)) return false
      return true
    })
  }, [contis, searchText, selectedDate, filterType, pinnedOnly, pinnedIds])

  const sortedContis = useMemo(
    () => [...filtered].sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [filtered],
  )

  const spotlight = useMemo(() => {
    if (contis.length === 0) return null
    const todayIso = getTodayIso()
    const upcoming = contis
      .filter((c) => c.date && c.date >= todayIso)
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
    if (upcoming.length > 0) {
      return { conti: upcoming[0], eyebrow: '다가오는 예배 · 바로 편집하기' }
    }

    const pinnedList = contis
      .filter((c) => pinnedIds.includes(c.id))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    if (pinnedList.length > 0) {
      return { conti: pinnedList[0], eyebrow: '고정된 예배 · 바로 편집하기' }
    }

    const recent = [...contis].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    return { conti: recent[0], eyebrow: '최근 예배 · 바로 편집하기' }
  }, [contis, pinnedIds])

  const typeCountMap = useMemo(() => {
    const map: Record<WorshipType, number> = {
      sunday_am: 0,
      sunday_pm: 0,
      wednesday: 0,
      dawn: 0,
      special: 0,
    }
    for (const c of contis) {
      map[c.worship_type] = (map[c.worship_type] || 0) + 1
    }
    return map
  }, [contis])

  const worshipDistribution = useMemo(() => {
    return WORSHIP_ORDER.map((type) => [type, typeCountMap[type]] as [WorshipType, number])
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
  }, [typeCountMap])

  const stats = useMemo(
    () => ({
      thisWeek: contis.filter((c) => c.date && isThisWeek(c.date)).length,
      thisMonth: contis.filter((c) => c.date && isThisMonth(c.date)).length,
      total: contis.length,
      pinned: contis.filter((c) => pinnedIds.includes(c.id)).length,
    }),
    [contis, pinnedIds],
  )

  const hasActiveFilters = Boolean(
    searchText.trim() || selectedDate || filterType !== 'all' || pinnedOnly,
  )

  function clearAllFilters() {
    setSearchText('')
    setSelectedDate(null)
    setFilterType('all')
    setPinnedOnly(false)
  }

  function selectItem(id: string) {
    if (searchParams?.get('id') !== id) {
      setDefaultSelectedId(null)
      router.replace(`/conti?id=${id}`, { scroll: false })
    }
  }

  function closeDetail() {
    setDefaultSelectedId(null)
    router.replace('/conti', { scroll: false })
  }

  function handleNew() {
    setShowNewDrawer(true)
  }

  function handleDeleteConti(id: string) {
    if (useMock || id.startsWith('mock-')) {
      deleteMockContiData(id)
    } else {
      fetch(`/api/conti/${id}`, { method: 'DELETE', credentials: 'include' }).catch(() => {})
    }
    setContis((prev) => {
      const next = prev.filter((c) => c.id !== id)
      if (useMock || id.startsWith('mock-')) saveMockContiList(next)
      return next
    })
    setDefaultSelectedId((prev) => (prev === id ? null : prev))
    setPinnedIds((prev) => {
      const next = prev.filter((pid) => pid !== id)
      try {
        localStorage.setItem('conti:mock:pinned', JSON.stringify(next))
      } catch {}
      return next
    })
    setConfirmDeleteId(null)
    if (selectedId === id) {
      router.replace('/conti', { scroll: false })
    }
  }

  function handleTogglePin(id: string) {
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
      try {
        localStorage.setItem('conti:mock:pinned', JSON.stringify(next))
      } catch {}
      return next
    })
  }

  if (selectedConti) {
    return (
      <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-[#090D18]">
        <ContiSheetEditor
          conti={selectedConti}
          items={selectedContiItems}
          onClose={closeDetail}
        />
      </div>
    )
  }

  const listHeading = searchText.trim()
    ? '검색 결과'
    : pinnedOnly
    ? '고정된 콘티'
    : selectedDate
    ? `${formatDateBadge(selectedDate).full} 예배`
    : filterType !== 'all'
    ? `${WORSHIP_TYPE_META[filterType].label} 콘티`
    : '전체 콘티'

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-[#090D18] text-[#F8F6F1]">
      {/* ─── 상단 Atmospheric Studio Hero Band ─── */}
      <section className="relative border-b border-white/[0.08] bg-[#0B101E] overflow-hidden">
        {/* 따뜻한 촛불 앰비언트 라디얼 글로우 */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-28 left-[12%] w-[520px] h-[340px] rounded-full bg-[#F5B942]/[0.075] blur-[110px]" />
          <div className="absolute -bottom-36 right-[8%] w-[440px] h-[300px] rounded-full bg-indigo-500/[0.05] blur-[120px]" />
        </div>

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            {/* 타이틀 + 인라인 통계 칩 */}
            <div className="space-y-3 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5B942]/10 border border-[#F5B942]/25 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#F5B942]">
                <Sparkles className="w-3 h-3" />
                <span>Worship Setlist Studio</span>
              </div>

              <div>
                <h1 className="text-[24px] sm:text-[30px] font-extrabold tracking-tight text-[#F8F6F1] leading-tight break-keep">
                  예배 찬양 콘티 스튜디오
                </h1>
                <p className="text-[14px] sm:text-[15px] text-[#A3ADC2] mt-1.5 max-w-2xl leading-relaxed break-keep">
                  주일과 모든 예배의 찬양 흐름을 차분히 정리하고, A4 악보 편집부터 노션 정리까지 한곳에서 준비하세요.
                </p>
              </div>

              {/* 컴팩트 인라인 통계 칩 */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#101626] border border-white/[0.08] text-[12.5px] text-[#A3ADC2]">
                  <CalendarDays className="w-3.5 h-3.5 text-[#F5B942]" />
                  <span>이번 주</span>
                  <strong className="text-[#F8F6F1] font-bold tabular-nums">{stats.thisWeek}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#101626] border border-white/[0.08] text-[12.5px] text-[#A3ADC2]">
                  <CalendarRange className="w-3.5 h-3.5 text-emerald-400" />
                  <span>이달</span>
                  <strong className="text-[#F8F6F1] font-bold tabular-nums">{stats.thisMonth}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#101626] border border-white/[0.08] text-[12.5px] text-[#A3ADC2]">
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>전체</span>
                  <strong className="text-[#F8F6F1] font-bold tabular-nums">{stats.total}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setPinnedOnly((v) => !v)}
                  aria-pressed={pinnedOnly}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12.5px] transition-all ${
                    pinnedOnly
                      ? 'bg-[#F5B942]/15 border-[#F5B942]/45 text-[#F5B942] font-semibold shadow-[0_0_16px_rgba(245,185,66,0.12)]'
                      : 'bg-[#101626] border-white/[0.08] text-[#A3ADC2] hover:text-[#F8F6F1] hover:border-white/[0.16]'
                  }`}
                >
                  <Pin className={`w-3.5 h-3.5 ${pinnedOnly ? 'text-[#F5B942]' : 'text-[#F5B942]/80'}`} />
                  <span>고정됨</span>
                  <strong
                    className={`font-bold tabular-nums ${
                      pinnedOnly ? 'text-[#F5B942]' : 'text-[#F8F6F1]'
                    }`}
                  >
                    {stats.pinned}
                  </strong>
                </button>
              </div>
            </div>

            {/* 주요 CTA */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleNew}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] text-[14px] font-bold shadow-[0_6px_24px_-4px_rgba(245,185,66,0.38)] transition-all break-keep"
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                <span>새 콘티 만들기</span>
              </button>
            </div>
          </div>

          {/* ─── Featured Next Worship Spotlight Banner ─── */}
          {spotlight && (
            <div className="mt-6 rounded-2xl bg-gradient-to-r from-[#131B2E] via-[#131B2E] to-[#172138] border border-[#F5B942]/25 p-4 sm:p-5 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.65)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  {/* 대형 캘린더 날짜 블록 */}
                  {(() => {
                    const sd = formatSpotlightDate(spotlight.conti.date)
                    return (
                      <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-[#0D1322] border border-white/[0.08] flex flex-col items-center justify-center shrink-0">
                        <span className="text-[11px] font-bold text-[#F5B942] leading-none">
                          {sd.month}
                        </span>
                        <span className="text-[24px] sm:text-[26px] font-extrabold text-[#F8F6F1] leading-none mt-1 tabular-nums">
                          {sd.day}
                        </span>
                        <span className="text-[10px] font-medium text-[#A3ADC2] mt-1 leading-none">
                          {sd.weekday}
                        </span>
                      </div>
                    )
                  })()}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#F5B942]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F5B942]" />
                        {spotlight.eyebrow}
                      </span>
                      <WorshipTypeBadge type={spotlight.conti.worship_type} size="xs" />
                      {pinnedIds.includes(spotlight.conti.id) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5B942]/[0.12] border border-[#F5B942]/25 text-[10.5px] font-semibold text-[#F5B942]">
                          <Star className="w-2.5 h-2.5 fill-[#F5B942]" />
                          고정됨
                        </span>
                      )}
                    </div>
                    <h2 className="text-[17px] sm:text-[19px] font-bold text-[#F8F6F1] mt-1.5 truncate break-keep">
                      {spotlight.conti.title}
                    </h2>
                    {spotlight.conti.memo ? (
                      <p className="text-[12.5px] text-[#A3ADC2] mt-0.5 truncate break-keep">
                        {spotlight.conti.memo}
                      </p>
                    ) : (
                      <p className="text-[12px] text-[#6C768D] mt-0.5">
                        A4 악보 배치 · PDF 출력 · 노션 세컨드 브레인 즉시 복사
                      </p>
                    )}
                  </div>
                </div>

                {/* 스포트라이트 액션 */}
                <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
                  <NotionCopyButton
                    data={() => {
                      const detail =
                        loadMockContiDetail(spotlight.conti.id) ||
                        getSampleConti(spotlight.conti.id)
                      return formatContiForNotion(spotlight.conti, detail?.items || [])
                    }}
                    variant="compact"
                    className="min-h-[44px] !px-3.5 !py-2 !rounded-xl !bg-[#0D1322] hover:!bg-[#18223A] !text-[#D6DCE8] hover:!text-[#F8F6F1] !border-white/[0.1] hover:!border-white/[0.18] !text-[12.5px] [&_span]:!text-current"
                  />
                  <button
                    type="button"
                    onClick={() => selectItem(spotlight.conti.id)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] text-[13.5px] font-bold transition-colors whitespace-nowrap break-keep"
                  >
                    <FileEdit className="w-4 h-4" />
                    <span>악보 편집 열기</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─── 메인 2컬럼 스튜디오 워크스페이스 ─── */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col xl:flex-row gap-6 lg:gap-8 items-start">
          {/* ─── 좌측 메인 워크스페이스 ─── */}
          <div className="flex-1 min-w-0 w-full space-y-5">
            {/* 통합 검색 + 필터 + 뷰 전환 커맨드 바 */}
            <div className="rounded-2xl bg-[#101626] border border-white/[0.08] p-3 sm:p-3.5 space-y-3">
              {/* 1행: 검색 + 고정됨 토글 + 그리드/리스트 전환 */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6C768D]" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="콘티 제목이나 메모 검색..."
                    aria-label="콘티 검색"
                    className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl bg-[#131B2E] border border-white/[0.08] text-[13.5px] text-[#F8F6F1] placeholder:text-[#6C768D] focus:outline-none focus:border-[#F5B942]/50 focus:ring-2 focus:ring-[#F5B942]/15 transition-all"
                  />
                  {searchText && (
                    <button
                      type="button"
                      onClick={() => setSearchText('')}
                      aria-label="검색어 지우기"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-white/[0.08] transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPinnedOnly((v) => !v)}
                    aria-pressed={pinnedOnly}
                    className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border text-[12.5px] font-semibold transition-all whitespace-nowrap ${
                      pinnedOnly
                        ? 'bg-[#F5B942]/15 border-[#F5B942]/40 text-[#F5B942]'
                        : 'bg-[#131B2E] border-white/[0.08] text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-[#18223A]'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${pinnedOnly ? 'fill-[#F5B942] text-[#F5B942]' : ''}`} />
                    <span>고정됨만</span>
                  </button>

                  {/* 그리드 / 리스트 뷰 전환 */}
                  <div
                    className="inline-flex items-center p-1 rounded-xl bg-[#131B2E] border border-white/[0.08]"
                    role="group"
                    aria-label="보기 방식"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="카드 보기"
                      aria-pressed={viewMode === 'grid'}
                      className={`inline-flex items-center justify-center w-9 h-8 rounded-lg transition-colors ${
                        viewMode === 'grid'
                          ? 'bg-[#18223A] text-[#F5B942] shadow-sm ring-1 ring-white/[0.08]'
                          : 'text-[#6C768D] hover:text-[#F8F6F1]'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="목록 보기"
                      aria-pressed={viewMode === 'list'}
                      className={`inline-flex items-center justify-center w-9 h-8 rounded-lg transition-colors ${
                        viewMode === 'list'
                          ? 'bg-[#18223A] text-[#F5B942] shadow-sm ring-1 ring-white/[0.08]'
                          : 'text-[#6C768D] hover:text-[#F8F6F1]'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 2행: 가로 스크롤 예배 유형 필터 칩 */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setFilterType('all')}
                  aria-pressed={filterType === 'all'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border text-[12px] font-semibold whitespace-nowrap transition-all shrink-0 ${
                    filterType === 'all'
                      ? 'bg-[#F5B942] text-[#0B1020] border-[#F5B942] font-bold'
                      : 'bg-[#131B2E] border-white/[0.08] text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-[#18223A]'
                  }`}
                >
                  <span>전체</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      filterType === 'all' ? 'text-[#0B1020]/75' : 'text-[#6C768D]'
                    }`}
                  >
                    {contis.length}
                  </span>
                </button>

                {WORSHIP_ORDER.map((type) => {
                  const meta = WORSHIP_TYPE_META[type]
                  const accent = WORSHIP_ACCENT[type]
                  const count = typeCountMap[type]
                  const active = filterType === type
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFilterType(active ? 'all' : type)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border text-[12px] font-semibold whitespace-nowrap transition-all shrink-0 ${
                        active
                          ? accent.activePill
                          : 'bg-[#131B2E] border-white/[0.08] text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-[#18223A]'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} />
                      <span>{meta.label}</span>
                      <span className="text-[11px] opacity-75 tabular-nums">{count}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 활성 필터 알림 바 */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#131B2E] border border-[#F5B942]/25">
                <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#D6DCE8]">
                  <span className="text-[#A3ADC2]">적용된 필터:</span>
                  {selectedDate && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5B942]/[0.12] text-[#F5B942] font-semibold">
                      <Calendar className="w-3 h-3" />
                      {formatDateBadge(selectedDate).full}
                    </span>
                  )}
                  {filterType !== 'all' && (
                    <WorshipTypeBadge type={filterType} size="xs" />
                  )}
                  {pinnedOnly && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5B942]/[0.12] text-[#F5B942] font-semibold">
                      <Star className="w-3 h-3 fill-[#F5B942]" />
                      고정됨만
                    </span>
                  )}
                  {searchText.trim() && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.06] text-[#F8F6F1] font-medium">
                      &ldquo;{searchText.trim()}&rdquo;
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#F5B942] hover:text-[#F7C65E] transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  필터 초기화
                </button>
              </div>
            )}

            {/* 섹션 헤더 */}
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-baseline gap-2">
                <h2 className="text-[16px] font-bold text-[#F8F6F1] tracking-tight break-keep">
                  {listHeading}
                </h2>
                <span className="text-[12.5px] font-semibold text-[#6C768D] tabular-nums">
                  {sortedContis.length}개
                </span>
              </div>
              <span className="text-[11.5px] text-[#6C768D] hidden sm:inline">
                최신 예배 순
              </span>
            </div>

            {/* ─── 콘티 목록 영역 ─── */}
            {loadingList ? (
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-44 rounded-2xl bg-[#101626] border border-white/[0.06] animate-pulse"
                  />
                ))}
              </div>
            ) : sortedContis.length === 0 ? (
              /* Refined Empty State */
              <div className="rounded-2xl bg-[#101626] border border-white/[0.08] py-16 px-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#F5B942]/10 border border-[#F5B942]/25 flex items-center justify-center mx-auto mb-5 shadow-[0_0_40px_rgba(245,185,66,0.12)]">
                  <Music2 className="w-7 h-7 text-[#F5B942]" />
                </div>
                <h3 className="text-[18px] font-bold text-[#F8F6F1] break-keep">
                  {hasActiveFilters
                    ? '조건에 맞는 콘티가 없습니다'
                    : '첫 예배 콘티를 준비해 보세요'}
                </h3>
                <p className="text-[13.5px] text-[#A3ADC2] mt-2 max-w-md mx-auto leading-relaxed break-keep">
                  {hasActiveFilters
                    ? '선택한 날짜나 예배 유형, 검색어를 변경하거나 필터를 초기화해 보세요.'
                    : '예배 날짜와 유형을 정하고 A4 악보 편집과 PDF 내보내기, 노션 연동까지 한 번에 시작할 수 있습니다.'}
                </p>
                <div className="mt-6 flex items-center justify-center gap-2.5 flex-wrap">
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#131B2E] hover:bg-[#18223A] border border-white/[0.12] text-[#F8F6F1] text-[13.5px] font-semibold transition-colors"
                    >
                      <RotateCcw className="w-4 h-4 text-[#F5B942]" />
                      필터 초기화
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleNew}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] text-[13.5px] font-bold shadow-[0_6px_24px_-4px_rgba(245,185,66,0.35)] transition-all"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                    새 콘티 만들기
                  </button>
                </div>
              </div>
            ) : viewMode === 'grid' ? (
              /* ─── Concert-Program Style Conti Cards (Grid View) ─── */
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                {sortedContis.map((conti) => {
                  const isPinned = pinnedIds.includes(conti.id)
                  const accent = WORSHIP_ACCENT[conti.worship_type]
                  const dateInfo = formatDateBadge(conti.date)
                  const isConfirmingDelete = confirmDeleteId === conti.id

                  return (
                    <article
                      key={conti.id}
                      className="group rounded-2xl bg-[#131B2E] hover:bg-[#18223A] border border-white/[0.08] hover:border-white/[0.16] transition-all duration-200 overflow-hidden flex flex-col shadow-[0_8px_24px_-14px_rgba(0,0,0,0.6)]"
                    >
                      {/* 상단 예배 유형 주얼 라인 */}
                      <div className={`h-[3px] w-full ${accent.bar} opacity-80 group-hover:opacity-100 transition-opacity`} />

                      {/* 카드 본문 (클릭 시 악보 편집기 진입) */}
                      <button
                        type="button"
                        onClick={() => selectItem(conti.id)}
                        className="flex-1 w-full text-left p-4 sm:p-5 flex flex-col justify-between"
                      >
                        <div>
                          {/* 상단 메타: 구조화된 날짜 뱃지 + 예배 유형 + 공개 여부 */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-baseline gap-1 px-2.5 py-1 rounded-lg bg-[#0D1322] border border-white/[0.07] text-[12px] font-bold text-[#F8F6F1] tabular-nums">
                                <span>{dateInfo.md}</span>
                                {dateInfo.weekday && (
                                  <span
                                    className={`text-[10.5px] font-semibold ${
                                      dateInfo.weekday === '일'
                                        ? 'text-rose-400'
                                        : dateInfo.weekday === '토'
                                        ? 'text-sky-400'
                                        : 'text-[#A3ADC2]'
                                    }`}
                                  >
                                    {dateInfo.weekday}
                                  </span>
                                )}
                              </span>
                              <WorshipTypeBadge type={conti.worship_type} size="xs" />
                            </div>

                            {conti.is_public && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/[0.12] border border-emerald-400/25 text-emerald-300 text-[10.5px] font-semibold">
                                <Globe className="w-2.5 h-2.5" />
                                공개
                              </span>
                            )}
                          </div>

                          {/* 콘티 제목 */}
                          <h3 className="text-[16px] font-bold text-[#F8F6F1] group-hover:text-[#F5B942] transition-colors leading-snug line-clamp-2 mt-3.5 break-keep">
                            {conti.title}
                          </h3>

                          {/* 메모 미리보기 */}
                          {conti.memo && (
                            <p className="text-[12.5px] text-[#A3ADC2] mt-1.5 line-clamp-1 break-keep">
                              {conti.memo}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between text-[11.5px] text-[#6C768D]">
                          <span className="tabular-nums">{dateInfo.full}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#A3ADC2] group-hover:text-[#F5B942] transition-colors">
                            <span>편집</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </button>

                      {/* 하단 깔끔한 액션 행 */}
                      <div className="px-4 py-2.5 border-t border-white/[0.06] bg-[#0F1627]/75 flex items-center justify-between gap-2">
                        <NotionCopyButton
                          data={() => {
                            const detail =
                              loadMockContiDetail(conti.id) || getSampleConti(conti.id)
                            return formatContiForNotion(conti, detail?.items || [])
                          }}
                          variant="compact"
                          className="!text-[11px] !py-1 !px-2.5 !rounded-lg !bg-white/[0.04] hover:!bg-white/[0.1] !text-[#CBD5E1] hover:!text-[#F8F6F1] !border-white/[0.09] hover:!border-white/[0.18] [&_span]:!text-current"
                        />

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleTogglePin(conti.id)
                            }}
                            aria-label={isPinned ? '고정 해제' : '상단 고정'}
                            aria-pressed={isPinned}
                            title={isPinned ? '고정 해제' : '고정'}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isPinned
                                ? 'bg-[#F5B942]/15 text-[#F5B942]'
                                : 'text-[#6C768D] hover:text-[#F5B942] hover:bg-white/[0.06]'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-[#F5B942]' : ''}`} />
                          </button>

                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1 pl-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDeleteConti(conti.id)
                                }}
                                className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[11px] font-bold transition-colors"
                              >
                                삭제
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setConfirmDeleteId(null)
                                }}
                                className="px-1.5 py-1 rounded-lg text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-white/[0.06] text-[11px] font-medium transition-colors"
                              >
                                취소
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmDeleteId(conti.id)
                              }}
                              aria-label="콘티 삭제"
                              title="삭제"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6C768D] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              /* ─── List View Mode (Dense Weekly Setlist Rows) ─── */
              <div className="rounded-2xl bg-[#131B2E] border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
                {sortedContis.map((conti) => {
                  const isPinned = pinnedIds.includes(conti.id)
                  const accent = WORSHIP_ACCENT[conti.worship_type]
                  const dateInfo = formatDateBadge(conti.date)
                  const isConfirmingDelete = confirmDeleteId === conti.id

                  return (
                    <div
                      key={conti.id}
                      className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#18223A] transition-colors"
                    >
                      {/* 좌측 예배 유형 컬러 바 */}
                      <span
                        className={`absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full ${accent.bar} opacity-75 group-hover:opacity-100`}
                        aria-hidden="true"
                      />

                      <button
                        type="button"
                        onClick={() => selectItem(conti.id)}
                        className="flex-1 min-w-0 flex items-center gap-3.5 text-left pl-1"
                      >
                        <div className="w-16 shrink-0">
                          <div className="text-[13px] font-bold text-[#F8F6F1] tabular-nums leading-tight">
                            {dateInfo.md}
                            {dateInfo.weekday && (
                              <span
                                className={`ml-1 text-[11px] font-semibold ${
                                  dateInfo.weekday === '일'
                                    ? 'text-rose-400'
                                    : dateInfo.weekday === '토'
                                    ? 'text-sky-400'
                                    : 'text-[#A3ADC2]'
                                }`}
                              >
                                {dateInfo.weekday}
                              </span>
                            )}
                          </div>
                          <div className="text-[10.5px] text-[#6C768D] tabular-nums">
                            {conti.date ? conti.date.slice(0, 4) : '미정'}
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <WorshipTypeBadge type={conti.worship_type} size="xs" />
                            <span className="text-[14.5px] font-bold text-[#F8F6F1] group-hover:text-[#F5B942] transition-colors truncate break-keep">
                              {conti.title}
                            </span>
                            {conti.is_public && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-400/[0.12] border border-emerald-400/25 text-emerald-300 text-[10px] font-semibold">
                                <Globe className="w-2.5 h-2.5" />
                                공개
                              </span>
                            )}
                          </div>
                          {conti.memo && (
                            <p className="text-[12px] text-[#A3ADC2] truncate mt-0.5 break-keep">
                              {conti.memo}
                            </p>
                          )}
                        </div>
                      </button>

                      {/* 우측 액션 클러스터 */}
                      <div className="flex items-center justify-end gap-1.5 pl-1 sm:pl-0 shrink-0">
                        <NotionCopyButton
                          data={() => {
                            const detail =
                              loadMockContiDetail(conti.id) || getSampleConti(conti.id)
                            return formatContiForNotion(conti, detail?.items || [])
                          }}
                          variant="compact"
                          className="!text-[11px] !py-1 !px-2.5 !rounded-lg !bg-white/[0.04] hover:!bg-white/[0.1] !text-[#CBD5E1] hover:!text-[#F8F6F1] !border-white/[0.09] hover:!border-white/[0.18] [&_span]:!text-current"
                        />

                        <button
                          type="button"
                          onClick={() => handleTogglePin(conti.id)}
                          aria-label={isPinned ? '고정 해제' : '고정'}
                          aria-pressed={isPinned}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                            isPinned
                              ? 'bg-[#F5B942]/15 text-[#F5B942]'
                              : 'text-[#6C768D] hover:text-[#F5B942] hover:bg-white/[0.06]'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-[#F5B942]' : ''}`} />
                        </button>

                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteConti(conti.id)}
                              className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[11px] font-bold"
                            >
                              삭제
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-1 rounded-lg text-[#A3ADC2] hover:text-[#F8F6F1] text-[11px]"
                            >
                              취소
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(conti.id)}
                            aria-label="콘티 삭제"
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6C768D] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => selectItem(conti.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-[#F5B942] text-[#A3ADC2] hover:text-[#0B1020] text-[11.5px] font-semibold transition-colors"
                        >
                          <span>편집</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ─── 우측 유틸리티 레일 ─── */}
          <aside className="w-full xl:w-80 shrink-0 space-y-4 xl:sticky xl:top-20">
            {/* 1. 미니 캘린더 */}
            <div className="rounded-2xl bg-[#101626] border border-white/[0.08] p-4 sm:p-5">
              <MiniCalendar
                contis={contis}
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
              />
            </div>

            {/* 2. 인터랙티브 예배 유형 분포 */}
            <div className="rounded-2xl bg-[#101626] border border-white/[0.08] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-[12.5px] font-bold tracking-tight text-[#F8F6F1]">
                  예배 유형 분포
                </h3>
                {filterType !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => setFilterType('all')}
                    className="text-[11px] font-semibold text-[#F5B942] hover:text-[#F7C65E] transition-colors"
                  >
                    전체 보기
                  </button>
                ) : (
                  <span className="text-[11px] text-[#6C768D]">클릭하여 필터</span>
                )}
              </div>

              {worshipDistribution.length === 0 ? (
                <p className="text-[12px] text-[#6C768D] py-3 text-center">
                  아직 등록된 콘티가 없습니다
                </p>
              ) : (
                <div className="space-y-2">
                  {worshipDistribution.map(([type, count]) => {
                    const meta = WORSHIP_TYPE_META[type]
                    const accent = WORSHIP_ACCENT[type]
                    const pct = Math.round((count / Math.max(contis.length, 1)) * 100)
                    const active = filterType === type
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFilterType(active ? 'all' : type)}
                        aria-pressed={active}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                          active
                            ? 'bg-[#18223A] border-[#F5B942]/35'
                            : 'bg-[#131B2E]/60 border-transparent hover:bg-[#131B2E] hover:border-white/[0.08]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${accent.dot}`} />
                            <span className="text-[12.5px] font-semibold text-[#F8F6F1]">
                              {meta.label}
                            </span>
                          </div>
                          <span className="text-[11.5px] font-semibold text-[#A3ADC2] tabular-nums">
                            {count}개 <span className="text-[#6C768D]">({pct}%)</span>
                          </span>
                        </div>
                        <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${accent.barFill} transition-all duration-300`}
                            style={{ width: `${Math.max(pct, 4)}%` }}
                          />
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* 3. 빠른 도구 바로가기 */}
            <div className="rounded-2xl bg-[#101626] border border-white/[0.08] p-4 sm:p-5">
              <h3 className="text-[12.5px] font-bold tracking-tight text-[#F8F6F1] mb-3">
                빠른 도구
              </h3>
              <div className="space-y-2">
                {[
                  {
                    href: '/conti/songs',
                    label: '곡 라이브러리',
                    desc: '악보 · 가사 · 코드 관리',
                    icon: Music,
                    iconTint: 'text-[#F5B942] bg-[#F5B942]/[0.12] border-[#F5B942]/20',
                  },
                  {
                    href: '/conti/calendar',
                    label: '예배 캘린더',
                    desc: '월간 예배 일정 한눈에 보기',
                    icon: Calendar,
                    iconTint: 'text-emerald-300 bg-emerald-400/[0.12] border-emerald-400/20',
                  },
                  {
                    href: '/conti/teams',
                    label: '팀 관리',
                    desc: '찬양팀원 · 예배별 역할 배정',
                    icon: Users,
                    iconTint: 'text-indigo-300 bg-indigo-400/[0.12] border-indigo-400/20',
                  },
                ].map((tool) => {
                  const Icon = tool.icon
                  return (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="group flex items-center gap-3 p-2.5 min-h-[52px] rounded-xl bg-[#131B2E] hover:bg-[#18223A] border border-white/[0.06] hover:border-white/[0.14] transition-all"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${tool.iconTint}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold text-[#F8F6F1] group-hover:text-[#F5B942] transition-colors break-keep">
                          {tool.label}
                        </p>
                        <p className="text-[11.5px] text-[#6C768D] truncate break-keep">
                          {tool.desc}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#6C768D] group-hover:text-[#F5B942] transition-colors shrink-0" />
                    </Link>
                  )
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showNewDrawer && (
        <ContiNewDrawer
          onClose={() => setShowNewDrawer(false)}
          onCreated={(conti) => {
            setContis((prev) => [conti, ...prev])
            setDefaultSelectedId(conti.id)
          }}
          existingContis={contis}
        />
      )}
    </div>
  )
}
