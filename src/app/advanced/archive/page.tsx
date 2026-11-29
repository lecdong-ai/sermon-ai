'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getFilterOptions, getRelatedSermons, searchSermons, filterSermons } from '@/lib/advanced/archiveData'
import type { ArchivedSermon } from '@/lib/advanced/archiveData'
import { getCustomProjects } from '@/lib/advanced/customProjects'
import { readProjectCore } from '@/lib/advanced/projectStorage'
import {
  Search, LayoutGrid, List, ChevronDown, Check, X, RefreshCw,
  ArrowRight, BookOpen, Star, Sparkles, FolderOpen, Heart, MessageSquare, Archive
} from 'lucide-react'

type ViewMode = 'card' | 'list'
type SortMode = 'recent' | 'relevance' | 'referenced' | 'reused'

export default function ArchivePage() {
  const router = useRouter()
  const [allSermons, setAllSermons] = useState<ArchivedSermon[]>([])
  const [loading, setLoading] = useState(true)
  const filterOptions = getFilterOptions(allSermons)

  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('card')
  const [sortMode, setSortMode] = useState<SortMode>('recent')
  const [selectedSermon, setSelectedSermon] = useState<ArchivedSermon | null>(null)
  const [filters, setFilters] = useState<Record<string, string[]>>({
    books: [], themes: [], series: [], seasons: [], audiences: [],
  })
  const [activeFilter, setActiveFilter] = useState<string | null>(null)
  const [showInsights, setShowInsights] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/archive').then(r => r.json()).catch(() => ({ success: false })),
      Promise.resolve(getCustomProjects()),
    ]).then(([json, customProjects]) => {
      const apiSermons: ArchivedSermon[] = json.success && Array.isArray(json.data) ? json.data : []

      // localStorage 프로젝트를 ArchivedSermon 형식으로 변환
      const localSermons: ArchivedSermon[] = customProjects.map(p => {
        let introduction = ''
        let conclusion = ''
        let outlineTitles: string[] = []
        let wordCount = p.wordCount || 0
        let coreMessage = p.coreMessage || ''

        const { prep: prepRaw, manuscript: msRaw } = readProjectCore(p.id)
        if (prepRaw) {
          if (!coreMessage && prepRaw.coreMessage) coreMessage = prepRaw.coreMessage
          if (prepRaw.outlines?.length) outlineTitles = prepRaw.outlines.map((o: any) => o.title)
          if (prepRaw.deliveryIntro) introduction = prepRaw.deliveryIntro
          if (prepRaw.deliveryConclusion) conclusion = prepRaw.deliveryConclusion
        }
        if (msRaw) {
          if (msRaw.outlinePoints?.length) outlineTitles = msRaw.outlinePoints.map((o: any) => o.title)
          if (msRaw.sections?.length) {
            const introSection = msRaw.sections.find((s: any) => s.type === 'introduction')
            if (introSection?.content) introduction = introSection.content
            const concSection = msRaw.sections.find((s: any) => s.type === 'conclusion')
            if (concSection?.content) conclusion = concSection.content
            const msWords = msRaw.sections.reduce((sum: number, s: any) => {
              const text: string = s.content || ''
              return sum + text.replace(/\s/g, '').length
            }, 0)
            if (msWords > wordCount) wordCount = msWords
          }
          if (!coreMessage && msRaw.coreMessage) coreMessage = msRaw.coreMessage
        }

        return {
          id: p.id,
          title: p.title || '',
          passage: p.passage || '',
          book: p.book || '',
          chapter: p.chapter || 0,
          verseStart: p.verseStart || 0,
          verseEnd: p.verseEnd || null,
          sermonDate: p.sermonDate || '',
          preacher: p.preacher || '',
          sermonType: p.sermonType || '',
          audience: Array.isArray(p.audience) ? p.audience : [],
          season: p.season || '',
          coreMessage,
          wordCount,
          seriesName: p.seriesName || '',
          themeNames: p.themeNames || [],
          tagNames: p.tagNames || [],
          introduction,
          conclusion,
          outlineTitles,
          relatedIds: [],
          createdAt: p.createdAt || '',
          updatedAt: p.updatedAt || '',
        }
      })

      // API 데이터와 localStorage 데이터를 ID로 중복 제거하며 병합
      const byId = new Map<string, ArchivedSermon>()
      for (const s of apiSermons) byId.set(s.id, s)
      for (const s of localSermons) if (!byId.has(s.id)) byId.set(s.id, s)
      setAllSermons(Array.from(byId.values()))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const searched = useMemo(() => searchSermons(allSermons, searchQuery), [allSermons, searchQuery])
  const filtered = useMemo(() => filterSermons(searched, {
    books: filters.books,
    themes: filters.themes,
    series: filters.series,
    seasons: filters.seasons,
    audiences: filters.audiences,
  }), [searched, filters])

  const sorted = useMemo(() => {
    const arr = [...filtered]
    switch (sortMode) {
      case 'recent':
        arr.sort((a, b) => new Date(b.sermonDate).getTime() - new Date(a.sermonDate).getTime())
        break
      case 'relevance':
        arr.sort((a, b) => b.wordCount - a.wordCount)
        break
      case 'referenced':
        arr.sort((a, b) => b.relatedIds.length - a.relatedIds.length)
        break
      case 'reused':
        arr.sort((a, b) => b.relatedIds.length - a.relatedIds.length)
        break
    }
    return arr
  }, [filtered, sortMode])

  const relatedSermons = useMemo(() =>
    selectedSermon ? getRelatedSermons(selectedSermon, allSermons) : [],
    [selectedSermon, allSermons],
  )

  const toggleFilter = useCallback((key: string, value: string) => {
    setFilters(prev => {
      const current = prev[key] || []
      const next = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value]
      return { ...prev, [key]: next }
    })
  }, [])

  const clearFilters = useCallback(() => {
    setFilters({ books: [], themes: [], series: [], seasons: [], audiences: [] })
    setSearchQuery('')
  }, [])

  const activeFilterCount = Object.values(filters).reduce((sum, arr) => sum + arr.length, 0)

  const stats = useMemo(() => ({
    total: allSermons.length,
    totalWords: allSermons.reduce((sum, s) => sum + s.wordCount, 0),
    bySeason: allSermons.reduce((acc, s) => { acc[s.season] = (acc[s.season] || 0) + 1; return acc }, {} as Record<string, number>),
    thisYear: allSermons.filter(s => s.sermonDate.startsWith('2026')).length,
    byBook: allSermons.reduce((acc, s) => { acc[s.book] = (acc[s.book] || 0) + 1; return acc }, {} as Record<string, number>),
    topThemes: (() => {
      const counts: Record<string, number> = {}
      allSermons.forEach(s => s.themeNames.forEach(t => { counts[t] = (counts[t] || 0) + 1 }))
      return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8)
    })(),
  }), [allSermons])

  const filterSections: { key: string; label: string; options: string[] }[] = [
    { key: 'books', label: '성경 권별', options: filterOptions.books },
    { key: 'themes', label: '주제/테마', options: filterOptions.themes },
    { key: 'series', label: '시리즈', options: filterOptions.series },
    { key: 'seasons', label: '교회 절기', options: filterOptions.seasons },
    { key: 'audiences', label: '청중 유형', options: filterOptions.audiences },
  ]

  const quickFilters = [
    { label: '요한복음', query: '요한복음' },
    { label: '빛', query: '빛' },
    { label: '성육신', query: '성육신' },
    { label: '대림절', query: '대림절' },
    { label: '부활절', query: '부활절' },
    { label: '로마서', query: '로마서' },
  ]

  const handleSelectSermon = useCallback((sermon: ArchivedSermon) => {
    setSelectedSermon(prev => prev?.id === sermon.id ? null : sermon)
  }, [])

  const handleReuse = useCallback((sermon: ArchivedSermon) => {
    router.push(`/advanced/projects/new?reuse=${sermon.id}`)
  }, [router])

  const handleOpenProject = useCallback((sermon: ArchivedSermon) => {
    router.push(`/advanced/projects/${sermon.id}`)
  }, [router])

  return (
    <div className="flex h-full overflow-hidden bg-[#FAF9F6] text-[#161614] break-keep">
      {/* ─── Left Filter Panel ─── */}
      <ArchiveFilterPanel
        filterSections={filterSections}
        filters={filters}
        activeFilter={activeFilter}
        onToggleFilter={toggleFilter}
        onSetActiveFilter={setActiveFilter}
        activeFilterCount={activeFilterCount}
        onClearFilters={clearFilters}
        stats={stats}
      />

      {/* ─── Main Content ─── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Search Bar */}
        <ArchiveSearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortMode={sortMode}
          onSortModeChange={setSortMode}
          quickFilters={quickFilters}
          resultCount={sorted.length}
          totalCount={allSermons.length}
        />

        {/* Sermon List */}
        <div className="flex-1 overflow-y-auto scrollbar-thin relative z-10">
          <div className="p-6 pb-24 space-y-6">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-7 h-7 border-2 border-[#E6E2D9] border-t-[#2F483B] rounded-full animate-spin" />
              </div>
            ) : allSermons.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center bg-white border border-[#E6E2D9] rounded-md p-8">
                <Archive className="w-10 h-10 text-[#8C877E] mb-3" />
                <p className="font-editorial text-lg font-medium text-[#161614] mb-1">아직 완료된 설교가 없습니다</p>
                <p className="text-[13px] text-[#57534E] mb-5">첫 설교 프로젝트를 완료하고 아카이브에 보관하세요</p>
                <button
                  onClick={() => router.push('/advanced/projects/new')}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium rounded-md transition-colors"
                >
                  <span>+</span>
                  <span>새 설교 프로젝트 시작</span>
                </button>
              </div>
            ) : sorted.length === 0 ? (
              <ArchiveEmptyState
                searchQuery={searchQuery}
                onClearFilters={clearFilters}
                quickFilters={quickFilters}
                onQuickFilter={q => setSearchQuery(q)}
              />
            ) : viewMode === 'card' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {sorted.map(sermon => (
                  <SermonArchiveCard
                    key={sermon.id}
                    sermon={sermon}
                    isSelected={selectedSermon?.id === sermon.id}
                    onSelect={() => handleSelectSermon(sermon)}
                    onReuse={() => handleReuse(sermon)}
                    onOpen={() => handleOpenProject(sermon)}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {sorted.map(sermon => (
                  <SermonArchiveListItem
                    key={sermon.id}
                    sermon={sermon}
                    isSelected={selectedSermon?.id === sermon.id}
                    onSelect={() => handleSelectSermon(sermon)}
                    onReuse={() => handleReuse(sermon)}
                    onOpen={() => handleOpenProject(sermon)}
                  />
                ))}
              </div>
            )}

            {/* Insights Section */}
            {sorted.length > 0 && showInsights && (
              <ArchiveInsightSummary stats={stats} />
            )}
          </div>
        </div>
      </div>

      {/* ─── Right Preview Panel ─── */}
      {selectedSermon && (
        <ArchivePreviewPanel
          sermon={selectedSermon}
          relatedSermons={relatedSermons}
          allSermons={allSermons}
          onClose={() => setSelectedSermon(null)}
          onReuse={() => handleReuse(selectedSermon)}
          onOpen={() => handleOpenProject(selectedSermon)}
          onNavigate={(id) => {
            const s = allSermons.find(s => s.id === id)
            if (s) setSelectedSermon(s)
          }}
        />
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════ */

/* ─── Filter Panel ─── */

function ArchiveFilterPanel({
  filterSections, filters, activeFilter, onToggleFilter, onSetActiveFilter,
  activeFilterCount, onClearFilters, stats,
}: {
  filterSections: { key: string; label: string; options: string[] }[]
  filters: Record<string, string[]>
  activeFilter: string | null
  onToggleFilter: (key: string, value: string) => void
  onSetActiveFilter: (key: string | null) => void
  activeFilterCount: number
  onClearFilters: () => void
  stats: { total: number; totalWords: number; bySeason: Record<string, number>; thisYear: number; byBook: Record<string, number>; topThemes: [string, number][] }
}) {
  const router = useRouter()
  return (
    <aside className="w-56 shrink-0 border-r border-[#E6E2D9] bg-white flex flex-col overflow-hidden relative z-10">
      <div className="p-4 border-b border-[#E6E2D9]">
        <div className="flex items-center gap-1 text-[11px] text-[#8C877E] mb-3 font-medium">
          <button onClick={() => router.push('/advanced')} className="hover:text-[#2F483B] transition-colors">말씀 연구실</button>
          <span>/</span>
          <span className="text-[#161614] font-semibold">설교 아카이브</span>
        </div>
        <div className="flex items-center justify-between text-[12px] mb-1.5 text-[#57534E]">
          <span>총 아카이브</span>
          <span className="font-semibold text-[#161614] tabular-nums">{stats.total}편</span>
        </div>
        <div className="flex items-center justify-between text-[12px] mb-1.5 text-[#57534E]">
          <span>누적 분량</span>
          <span className="font-semibold text-[#161614] tabular-nums">{(stats.totalWords / 10000).toFixed(1)}만 자</span>
        </div>
        <div className="flex items-center justify-between text-[12px] text-[#57534E]">
          <span>올해 설교</span>
          <span className="font-semibold text-[#2F483B] tabular-nums">{stats.thisYear}편</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filterSections.map(section => (
          <div key={section.key} className="border-b border-[#EFECE5]">
            <button
              onClick={() => onSetActiveFilter(activeFilter === section.key ? null : section.key)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#FAF9F6] transition-colors"
            >
              <span className="text-[12px] font-semibold text-[#161614]">{section.label}</span>
              <div className="flex items-center gap-1.5">
                {filters[section.key]?.length > 0 && (
                  <span className="text-[10px] bg-[#F2F6F4] border border-[#CFE0D6] text-[#2F483B] px-1.5 py-0.5 rounded font-semibold">
                    {filters[section.key].length}
                  </span>
                )}
                <ChevronDown className={`w-3.5 h-3.5 text-[#8C877E] transition-transform duration-200 ${activeFilter === section.key ? 'rotate-180' : ''}`} />
              </div>
            </button>
            {activeFilter === section.key && (
              <div className="px-3 pb-3 space-y-1">
                {section.options.map(option => {
                  const isSelected = filters[section.key]?.includes(option)
                  return (
                    <button
                      key={option}
                      onClick={() => onToggleFilter(section.key, option)}
                      className={`w-full text-left text-[12px] px-2.5 py-1.5 rounded transition-colors flex items-center justify-between font-medium ${
                        isSelected
                          ? 'bg-[#F2F6F4] text-[#2F483B] border border-[#CFE0D6]'
                          : 'text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#161614]'
                      }`}
                    >
                      <span>{option}</span>
                      {isSelected && <Check className="w-3 h-3 text-[#2F483B]" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {activeFilterCount > 0 && (
        <div className="p-3 border-t border-[#E6E2D9]">
          <button
            onClick={onClearFilters}
            className="w-full text-[12px] text-[#57534E] hover:text-[#161614] py-2 rounded-md border border-[#E6E2D9] hover:bg-[#FAF9F6] transition-colors flex items-center justify-center gap-1.5 font-medium"
          >
            <RefreshCw className="w-3 h-3" />
            <span>필터 초기화 ({activeFilterCount})</span>
          </button>
        </div>
      )}

      {/* Top Themes */}
      <div className="p-4 border-t border-[#E6E2D9] space-y-2.5 bg-[#FAF9F6]">
        <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">자주 다룬 주제</div>
        <div className="flex flex-wrap gap-1">
          {stats.topThemes.map(([theme, count]) => (
            <span key={theme} className="text-[11px] font-medium px-2 py-0.5 rounded bg-white text-[#57534E] border border-[#E6E2D9]">
              {theme} <span className="text-[#8C877E]">{count}</span>
            </span>
          ))}
        </div>
      </div>
    </aside>
  )
}

/* ─── Search Bar ─── */

function ArchiveSearchBar({
  searchQuery, onSearchChange, viewMode, onViewModeChange, sortMode, onSortModeChange,
  quickFilters, resultCount, totalCount,
}: {
  searchQuery: string
  onSearchChange: (q: string) => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  sortMode: SortMode
  onSortModeChange: (mode: SortMode) => void
  quickFilters: { label: string; query: string }[]
  resultCount: number
  totalCount: number
}) {
  const sortLabels: Record<SortMode, string> = {
    recent: '최신 일자순',
    relevance: '텍스트 분량순',
    referenced: '연계 참조순',
    reused: '재사용 빈도순',
  }

  return (
    <div className="bg-white border-b border-[#E6E2D9] px-6 py-4 shrink-0 space-y-3 relative z-10">
      <div className="flex items-center gap-3">
        {/* Search Input */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="설교 요약, 본문, 사역 태그로 아카이브 검색..."
            className="w-full text-[13.5px] bg-[#FAF9F6] border border-[#E6E2D9] rounded-md pl-9 pr-4 py-2 text-[#161614] placeholder:text-[#8C877E] outline-none focus:border-[#161614] transition-colors"
          />
        </div>

        {/* View Mode Toggle */}
        <div className="flex rounded-md overflow-hidden border border-[#E6E2D9] p-0.5 bg-[#FAF9F6]">
          <button
            onClick={() => onViewModeChange('card')}
            className={`p-1.5 rounded transition-colors ${
              viewMode === 'card' ? 'bg-[#161614] text-white' : 'text-[#8C877E] hover:text-[#161614]'
            }`}
            title="카드 형태로 보기"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-1.5 rounded transition-colors ${
              viewMode === 'list' ? 'bg-[#161614] text-white' : 'text-[#8C877E] hover:text-[#161614]'
            }`}
            title="리스트 형태로 보기"
          >
            <List className="w-4 h-4" />
          </button>
        </div>

        {/* Sort */}
        <select
          value={sortMode}
          onChange={e => onSortModeChange(e.target.value as SortMode)}
          className="text-[12.5px] border border-[#E6E2D9] rounded-md px-3 py-2 outline-none focus:border-[#161614] bg-[#FAF9F6] text-[#161614] font-medium cursor-pointer"
        >
          {Object.entries(sortLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-[#8C877E] font-medium">빠른 검색:</span>
        <div className="flex flex-wrap gap-1.5">
          {quickFilters.map(f => (
            <button
              key={f.query}
              onClick={() => onSearchChange(f.query)}
              className={`text-[11px] px-2.5 py-1 rounded border transition-colors font-medium ${
                searchQuery === f.query
                  ? 'bg-[#2F483B] text-white border-[#2F483B]'
                  : 'bg-[#FAF9F6] border-[#E6E2D9] text-[#57534E] hover:text-[#161614]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-[11.5px] text-[#8C877E] font-medium ml-auto tabular-nums">
          {resultCount === totalCount ? `전체 ${resultCount}편` : `${resultCount}편 / 전체 ${totalCount}편`}
        </span>
      </div>
    </div>
  )
}

/* ─── Sermon Archive Card ─── */

function SermonArchiveCard({
  sermon, isSelected, onSelect, onReuse, onOpen,
}: {
  sermon: ArchivedSermon
  isSelected: boolean
  onSelect: () => void
  onReuse: () => void
  onOpen: () => void
}) {
  return (
    <article
      className={`rounded-md border transition-colors cursor-pointer flex flex-col justify-between min-h-[240px] p-5 relative overflow-hidden group ${
        isSelected
          ? 'border-[#2F483B] bg-[#F2F6F4]/50'
          : 'border-[#E6E2D9] bg-white hover:border-[#CFC9BD]'
      }`}
      onClick={onSelect}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-editorial text-[16px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors leading-snug line-clamp-1">
            {sermon.title}
          </h3>
          {sermon.seriesName && (
            <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] shrink-0 font-medium">
              {sermon.seriesName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#8C877E]">
          <span className="text-[#2F483B] font-medium bg-[#F2F6F4] border border-[#CFE0D6] px-2 py-0.5 rounded">{sermon.passage}</span>
          <span className="tabular-nums">{sermon.sermonDate}</span>
        </div>

        <p className="text-[13px] text-[#57534E] line-clamp-3 leading-relaxed">
          {sermon.coreMessage}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {sermon.themeNames.slice(0, 2).map(t => (
            <span key={t} className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9]">{t}</span>
          ))}
          {sermon.tagNames.slice(0, 2).map(t => (
            <span key={t} className="text-[10.5px] px-2 py-0.5 rounded bg-[#F4F1EA] text-[#8C877E]">#{t}</span>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-[#EFECE5] mt-4">
        <div className="flex items-center justify-between text-[11px] text-[#8C877E] tabular-nums">
          <span>{sermon.wordCount.toLocaleString()}자 · {sermon.outlineTitles.length}대지</span>
          <span>연계 {sermon.relatedIds.length}건</span>
        </div>

        <div className="flex gap-1.5 pt-0.5">
          <button
            onClick={e => { e.stopPropagation(); onOpen() }}
            className="flex-1 text-[12px] font-medium bg-[#161614] hover:bg-[#2C2C28] text-white py-1.5 rounded transition-colors flex items-center justify-center gap-1"
          >
            <span>열기</span>
          </button>
          <button
            onClick={e => { e.stopPropagation(); onReuse() }}
            className="flex-1 text-[12px] font-medium bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#161614] py-1.5 rounded transition-colors border border-[#E6E2D9]"
          >
            <span>복제</span>
          </button>
          <button
            onClick={e => { e.stopPropagation(); onSelect() }}
            className="flex-1 text-[12px] font-medium bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#57534E] hover:text-[#161614] py-1.5 rounded transition-colors border border-[#E6E2D9]"
          >
            <span>상세</span>
          </button>
        </div>
      </div>
    </article>
  )
}

/* ─── Sermon Archive List Item ─── */

function SermonArchiveListItem({
  sermon, isSelected, onSelect, onReuse, onOpen,
}: {
  sermon: ArchivedSermon
  isSelected: boolean
  onSelect: () => void
  onReuse: () => void
  onOpen: () => void
}) {
  return (
    <div
      className={`flex items-center gap-4 px-5 py-3.5 rounded-md border transition-colors cursor-pointer ${
        isSelected
          ? 'border-[#2F483B] bg-[#F2F6F4]/50'
          : 'border-[#E6E2D9] bg-white hover:border-[#CFC9BD]'
      }`}
      onClick={onSelect}
    >
      <div className="w-10 h-10 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center text-[11px] font-semibold text-[#2F483B] shrink-0">
        {sermon.book.slice(0, 2)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2.5">
          <span className="font-editorial text-[15px] font-semibold text-[#161614] truncate">{sermon.title}</span>
          {sermon.seriesName && (
            <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] shrink-0 font-medium">
              {sermon.seriesName}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[#57534E] mt-0.5">
          <span className="font-medium text-[#2F483B]">{sermon.passage}</span>
          <span className="text-[#8C877E]">·</span>
          <span className="tabular-nums">{sermon.sermonDate}</span>
          <span className="text-[#8C877E]">·</span>
          <span>{Array.isArray(sermon.audience) ? sermon.audience.join(', ') : (sermon.audience || '')}</span>
        </div>
      </div>
      <div className="hidden md:flex flex-wrap gap-1 shrink-0 max-w-[200px]">
        {sermon.themeNames.slice(0, 2).map(t => (
          <span key={t} className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9]">{t}</span>
        ))}
      </div>
      <div className="text-[12px] text-[#8C877E] font-medium shrink-0 w-16 text-right tabular-nums">
        {sermon.wordCount.toLocaleString()}자
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={e => { e.stopPropagation(); onOpen() }}
          className="text-[12px] font-medium bg-[#161614] hover:bg-[#2C2C28] text-white px-3 py-1.5 rounded transition-colors"
        >
          열기
        </button>
        <button
          onClick={e => { e.stopPropagation(); onReuse() }}
          className="text-[12px] font-medium bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#161614] px-3 py-1.5 rounded border border-[#E6E2D9] transition-colors"
        >
          복제
        </button>
      </div>
    </div>
  )
}

/* ─── Preview Panel ─── */

function ArchivePreviewPanel({
  sermon, relatedSermons, allSermons, onClose, onReuse, onOpen, onNavigate,
}: {
  sermon: ArchivedSermon
  relatedSermons: ArchivedSermon[]
  allSermons: ArchivedSermon[]
  onClose: () => void
  onReuse: () => void
  onOpen: () => void
  onNavigate: (id: string) => void
}) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'detail' | 'related'>('detail')

  return (
    <aside className="w-80 shrink-0 border-l border-[#E6E2D9] bg-white overflow-y-auto scrollbar-thin relative z-10 flex flex-col h-full">
      <div className="p-4 border-b border-[#E6E2D9] flex items-center justify-between shrink-0">
        <h3 className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">설교 상세 정보</h3>
        <button onClick={onClose} className="text-[#8C877E] hover:text-[#161614] p-1 rounded hover:bg-[#FAF9F6] transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex border-b border-[#E6E2D9] shrink-0 bg-[#FAF9F6]">
        <button
          onClick={() => setActiveTab('detail')}
          className={`flex-1 text-[12px] py-2.5 font-medium transition-colors ${
            activeTab === 'detail' ? 'text-[#2F483B] font-semibold border-b-2 border-[#2F483B] bg-white' : 'text-[#57534E] hover:text-[#161614]'
          }`}
        >
          상세 정보
        </button>
        <button
          onClick={() => setActiveTab('related')}
          className={`flex-1 text-[12px] py-2.5 font-medium transition-colors ${
            activeTab === 'related' ? 'text-[#2F483B] font-semibold border-b-2 border-[#2F483B] bg-white' : 'text-[#57534E] hover:text-[#161614]'
          }`}
        >
          연관 설교 ({relatedSermons.length})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
        {activeTab === 'detail' ? (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-editorial text-[16px] font-semibold text-[#161614]">{sermon.title}</h2>
              <div className="flex items-center gap-2 text-xs text-[#57534E]">
                <span className="font-medium text-[#2F483B] bg-[#F2F6F4] border border-[#CFE0D6] px-2 py-0.5 rounded">{sermon.passage}</span>
                <span className="tabular-nums">{sermon.sermonDate}</span>
              </div>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-4">
              <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em] mb-1.5">핵심 메시지</div>
              <p className="text-[13px] text-[#161614] leading-relaxed italic">&ldquo;{sermon.coreMessage}&rdquo;</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <MetaItem label="대상 청중" value={Array.isArray(sermon.audience) ? sermon.audience.join(', ') : (sermon.audience || '')} />
              <MetaItem label="예배 유형" value={sermon.sermonType} />
              <MetaItem label="누적 자수" value={`${sermon.wordCount.toLocaleString()}자`} />
              <MetaItem label="대지 수" value={`${sermon.outlineTitles.length}개`} />
            </div>

            {sermon.seriesName && (
              <div className="space-y-1">
                <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">강해 시리즈</div>
                <span className="inline-block text-[12px] text-[#161614] bg-[#F4F1EA] border border-[#E6E2D9] px-2.5 py-1 rounded font-medium">{sermon.seriesName}</span>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">설교 대지</div>
              <div className="space-y-1.5">
                {sermon.outlineTitles.map((t, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-[12.5px] text-[#57534E] leading-snug">
                    <span className="w-4 h-4 rounded-full bg-[#F4F1EA] border border-[#E6E2D9] text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5 text-[#161614]">{i + 1}</span>
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">주제</div>
                <div className="flex flex-wrap gap-1">
                  {sermon.themeNames.map(t => (
                    <span key={t} className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-[#FAF9F6] text-[#161614] border border-[#E6E2D9]">{t}</span>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">태그</div>
                <div className="flex flex-wrap gap-1">
                  {sermon.tagNames.map(t => (
                    <span key={t} className="text-[11px] px-2 py-0.5 rounded bg-[#F4F1EA] text-[#57534E]">#{t}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#E6E2D9] shrink-0">
              <button
                onClick={onOpen}
                className="w-full text-[13px] bg-[#161614] hover:bg-[#2C2C28] text-white py-2.5 rounded-md transition-colors font-medium"
              >
                설교 프로젝트 열기
              </button>
              <button
                onClick={onReuse}
                className="w-full text-[13px] border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#161614] py-2.5 rounded-md transition-colors font-medium"
              >
                새 프로젝트로 복제
              </button>
              <button
                onClick={() => router.push('/advanced')}
                className="w-full text-[12px] border border-[#E6E2D9] text-[#57534E] hover:text-[#161614] py-2 rounded-md transition-colors font-medium"
              >
                말씀 연구실로 이동 →
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {relatedSermons.length > 0 ? (
              relatedSermons.map(rs => (
                <button
                  key={rs.id}
                  onClick={() => onNavigate(rs.id)}
                  className="w-full text-left p-4 rounded-md border border-[#E6E2D9] hover:border-[#CFC9BD] bg-[#FAF9F6] transition-colors space-y-1.5"
                >
                  <div className="font-editorial text-[13.5px] font-semibold text-[#161614]">{rs.title}</div>
                  <div className="text-[11.5px] text-[#57534E]">{rs.passage} · {rs.sermonDate}</div>
                  <div className="flex flex-wrap gap-1">
                    {rs.themeNames.slice(0, 2).map(t => (
                      <span key={t} className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-white text-[#57534E] border border-[#E6E2D9]">{t}</span>
                    ))}
                  </div>
                </button>
              ))
            ) : (
              <div className="text-[12px] text-[#8C877E] text-center py-10">연결된 설교가 없습니다.</div>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}

/* ─── Empty State ─── */

function ArchiveEmptyState({
  searchQuery, onClearFilters, quickFilters, onQuickFilter,
}: {
  searchQuery: string
  onClearFilters: () => void
  quickFilters: { label: string; query: string }[]
  onQuickFilter: (q: string) => void
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-white border border-[#E6E2D9] rounded-md p-8">
      <div className="w-11 h-11 rounded-md bg-[#F4F1EA] flex items-center justify-center text-[#2F483B] border border-[#E6E2D9]">
        <FolderOpen className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <h3 className="font-editorial text-base font-semibold text-[#161614]">
          {searchQuery ? `"${searchQuery}" 검색 결과가 없습니다` : '아카이브가 비어 있습니다'}
        </h3>
        <p className="text-[13px] text-[#57534E]">
          {searchQuery ? '검색어나 필터를 변경해 보세요.' : '설교 작성을 완료하면 원고가 이곳에 보관됩니다.'}
        </p>
      </div>
      {searchQuery && (
        <button onClick={onClearFilters} className="text-[12.5px] text-[#2F483B] hover:text-[#161614] font-semibold transition-colors underline underline-offset-4">
          검색어 및 필터 초기화
        </button>
      )}
      <div className="flex flex-wrap gap-1.5 justify-center max-w-sm pt-2">
        {quickFilters.map(f => (
          <button
            key={f.query}
            onClick={() => onQuickFilter(f.query)}
            className="text-[11px] px-2.5 py-1 rounded bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E] hover:text-[#161614] transition-colors font-medium"
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ─── Insight Summary ─── */

function ArchiveInsightSummary({ stats }: {
  stats: { total: number; totalWords: number; bySeason: Record<string, number>; thisYear: number; byBook: Record<string, number>; topThemes: [string, number][] }
}) {
  const topBooks = Object.entries(stats.byBook).sort((a, b) => b[1] - a[1]).slice(0, 5)

  return (
    <div className="mt-8 pt-6 border-t border-[#E6E2D9] space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[11.5px] font-semibold text-[#57534E] uppercase tracking-[0.12em]">설교 아카이브 통계</h3>
        <span className="text-[11.5px] text-[#2F483B] bg-[#F2F6F4] border border-[#CFE0D6] px-2.5 py-0.5 rounded font-medium">전체 {stats.total}편 기준</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-md border border-[#E6E2D9] p-4 space-y-3">
          <div className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">성경 권별 편수</div>
          <div className="space-y-2">
            {topBooks.map(([book, count]) => (
              <div key={book} className="flex items-center justify-between text-[13px]">
                <span className="text-[#57534E]">{book}</span>
                <span className="font-semibold text-[#161614] tabular-nums">{count}편</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-md border border-[#E6E2D9] p-4 space-y-3">
          <div className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">교회 절기별</div>
          <div className="space-y-2">
            {Object.entries(stats.bySeason).map(([season, count]) => (
              <div key={season} className="flex items-center justify-between text-[13px]">
                <span className="text-[#57534E]">{season}</span>
                <span className="font-semibold text-[#161614] tabular-nums">{count}편</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-md border border-[#E6E2D9] p-4 space-y-3">
          <div className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">원고 분량 현황</div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#57534E]">전체 원고 분량</span>
              <span className="font-semibold text-[#161614] tabular-nums">{(stats.totalWords).toLocaleString()}자</span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#57534E]">평균 분량</span>
              <span className="font-semibold text-[#2F483B] tabular-nums">{Math.round(stats.totalWords / stats.total).toLocaleString()}자</span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#57534E]">올해 설교 비중</span>
              <span className="font-semibold text-[#2F483B] tabular-nums">{Math.round((stats.thisYear / stats.total) * 100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Utility ─── */

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#FAF9F6] rounded-md border border-[#E6E2D9] p-2.5 space-y-0.5">
      <div className="text-[10.5px] text-[#8C877E] font-medium">{label}</div>
      <div className="text-[12.5px] font-semibold text-[#161614]">{value}</div>
    </div>
  )
}
