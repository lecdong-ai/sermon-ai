'use client'

import { Suspense, useState, useMemo } from 'react'
import { useApp } from '@/lib/dashboard/store'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { ViewMode, Sermon } from '@/lib/dashboard/types'
import { BIBLE_BOOKS, SERMON_TYPES, AUDIENCES, SEASONS } from '@/lib/dashboard/constants'
import { Sparkles, ChevronDown, ChevronRight, Bug, Plus, Search } from 'lucide-react'

function SermonsContent() {
  const { state } = useApp()
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { sermons, series, seminars } = state

  const initialSearch = searchParams?.get('search') || ''
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [searchText, setSearchText] = useState(initialSearch)
  const [filterBook, setFilterBook] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterAudience, setFilterAudience] = useState('')
  const [filterSeason, setFilterSeason] = useState('')
  const [filterSeminar, setFilterSeminar] = useState('')
  const [filterSeries, setFilterSeries] = useState('')
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'title' | 'book'>('date-desc')
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [debugOpen, setDebugOpen] = useState(false)
  const [rawApiData, setRawApiData] = useState<any>(null)
  const [rawApiError, setRawApiError] = useState<string | null>(null)

  const fetchRaw = async () => {
    setRawApiError(null)
    try {
      const res = await fetch('/api/sermons')
      const data = await res.json()
      setRawApiData({ status: res.status, ...data })
    } catch (e: any) {
      setRawApiError(e.message)
    }
  }

  const handleGenerate = async (sermon: Sermon) => {
    if (generatingId) return
    setGeneratingId(sermon.id)
    try {
      const res = await fetch(`/api/sermons/${sermon.id}/generate`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        router.push(`/workspace?id=${sermon.id}`)
      } else {
        alert(data.error || '생성에 실패했습니다.')
      }
    } catch {
      alert('네트워크 오류가 발생했습니다.')
    } finally {
      setGeneratingId(null)
    }
  }

  const filtered = useMemo(() => {
    let result = [...sermons].filter(s => s.status === 'completed')
    if (searchText) {
      const q = searchText.toLowerCase()
      result = result.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.normalizedPassage.toLowerCase().includes(q) ||
          s.coreMessage.toLowerCase().includes(q) ||
          s.bibleBook.toLowerCase().includes(q)
      )
    }
    if (filterBook) result = result.filter((s) => s.bibleBook === filterBook)
    if (filterType) result = result.filter((s) => s.sermonType === filterType)
    if (filterAudience) result = result.filter((s) => s.audience === filterAudience)
    if (filterSeason) result = result.filter((s) => s.season === filterSeason)
    if (filterSeminar) result = result.filter((s) => (s as any).seminar === filterSeminar)
    if (filterSeries) result = result.filter((s) => s.seriesId === filterSeries)
    result.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc': return new Date(b.date).getTime() - new Date(a.date).getTime()
        case 'date-asc': return new Date(a.date).getTime() - new Date(b.date).getTime()
        case 'title': return a.title.localeCompare(b.title)
        case 'book': return a.bibleBook.localeCompare(b.bibleBook)
        default: return 0
      }
    })
    return result
  }, [sermons, searchText, filterBook, filterType, filterAudience, filterSeason, filterSeminar, filterSeries, sortBy])

  const FilterSelect = ({
    value, onChange, options, placeholder,
  }: { value: string; onChange: (v: string) => void; options: readonly string[]; placeholder: string }) => (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="text-[12.5px] border border-[#E6E2D9] rounded-md px-2.5 py-1.5 bg-white focus:outline-none focus:border-[#161614] text-[#57534E] font-medium"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E2D9]">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            SERMON INDEX
          </p>
          <h2 className="font-editorial text-[1.5rem] sm:text-[1.75rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
            설교 목록
          </h2>
        </div>
        <button
          type="button"
          onClick={() => router.push('/dashboard/sermons/new')}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>새 설교</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-md p-4 space-y-3 border border-[#E6E2D9]">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C877E]" aria-hidden="true" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="제목, 본문, 메시지, 주제 검색..."
              className="w-full pl-9 pr-3 py-2 text-[13.5px] border border-[#E6E2D9] rounded-md bg-[#FAF9F6] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:bg-white focus:border-[#161614]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
            <FilterSelect value={filterType} onChange={setFilterType} options={SERMON_TYPES} placeholder="설교 종류" />
            <FilterSelect value={filterAudience} onChange={setFilterAudience} options={AUDIENCES} placeholder="회중" />
            <FilterSelect value={filterSeason} onChange={setFilterSeason} options={SEASONS} placeholder="절기" />
            <FilterSelect value={filterSeminar} onChange={setFilterSeminar} options={seminars} placeholder="특별 세미나" />
            <select
              value={filterSeries}
              onChange={(e) => setFilterSeries(e.target.value)}
              className="text-[12.5px] border border-[#E6E2D9] rounded-md px-2.5 py-1.5 bg-white focus:outline-none focus:border-[#161614] text-[#57534E] font-medium"
            >
              <option value="">시리즈</option>
              {series.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-[12.5px] border border-[#E6E2D9] rounded-md px-2.5 py-1.5 bg-white focus:outline-none focus:border-[#161614] text-[#57534E] font-medium"
            >
              <option value="date-desc">최신순</option>
              <option value="date-asc">오래된순</option>
              <option value="title">제목순</option>
              <option value="book">성경책순</option>
            </select>
            <div className="flex border border-[#E6E2D9] rounded-md overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="표 보기"
                className={`px-2.5 py-1.5 text-xs font-medium transition-colors ${viewMode === 'table' ? 'bg-[#161614] text-white' : 'text-[#57534E] hover:bg-[#F4F1EA]'}`}
              >
                ☰
              </button>
              <button
                type="button"
                onClick={() => setViewMode('card')}
                aria-label="카드 보기"
                className={`px-2.5 py-1.5 text-xs font-medium transition-colors ${viewMode === 'card' ? 'bg-[#161614] text-white' : 'text-[#57534E] hover:bg-[#F4F1EA]'}`}
              >
                ▦
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E6E2D9]/60">
          <FilterSelect value={filterBook} onChange={setFilterBook} options={BIBLE_BOOKS} placeholder="성경책" />
          {(filterBook || filterType || filterAudience || filterSeason || filterSeminar || filterSeries || searchText) && (
            <button
              type="button"
              onClick={() => { setFilterBook(''); setFilterType(''); setFilterAudience(''); setFilterSeason(''); setFilterSeminar(''); setFilterSeries(''); setSearchText('') }}
              className="text-[12.5px] text-[#2F483B] hover:underline font-medium px-2 py-1"
            >
              필터 초기화
            </button>
          )}
          <span className="text-[12px] text-[#8C877E] ml-auto font-medium tabular-nums">
            총 {filtered.length}개의 결과
          </span>
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="bg-white rounded-md overflow-x-auto border border-[#E6E2D9]">
          <table className="w-full text-[13.5px] min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E6E2D9] bg-[#F4F1EA]">
                <th className="text-left py-3 px-4 text-[11px] text-[#8C877E] font-medium uppercase tracking-[0.1em]">제목</th>
                <th className="text-left py-3 px-4 text-[11px] text-[#8C877E] font-medium uppercase tracking-[0.1em]">본문</th>
                <th className="text-left py-3 px-4 text-[11px] text-[#8C877E] font-medium uppercase tracking-[0.1em]">종류</th>
                <th className="text-left py-3 px-4 text-[11px] text-[#8C877E] font-medium uppercase tracking-[0.1em]">회중</th>
                <th className="text-left py-3 px-4 text-[11px] text-[#8C877E] font-medium uppercase tracking-[0.1em]">날짜</th>
                <th className="text-right py-3 px-4 text-[11px] text-[#8C877E] font-medium uppercase tracking-[0.1em]">가공</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D9]">
              {filtered.map((sermon) => (
                <tr
                  key={sermon.id}
                  onClick={() => router.push(`/dashboard/sermons/${sermon.id}`)}
                  className="hover:bg-[#FAF9F6] cursor-pointer transition-colors group"
                >
                  <td className="py-3.5 px-4">
                    <p className="font-editorial text-[14.5px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors">
                      {sermon.title}
                    </p>
                    <p className="text-[12px] text-[#57534E] mt-0.5 line-clamp-1">{sermon.coreMessage}</p>
                  </td>
                  <td className="py-3.5 px-4 text-[#161614] font-medium">{sermon.normalizedPassage}</td>
                  <td className="py-3.5 px-4 text-[#57534E]">{sermon.sermonType}</td>
                  <td className="py-3.5 px-4 text-[#57534E]">{sermon.audience}</td>
                  <td className="py-3.5 px-4 text-[#8C877E] shrink-0 tabular-nums">{sermon.date.replace(/-/g, '.')}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleGenerate(sermon) }}
                      disabled={generatingId === sermon.id}
                      className="inline-flex items-center gap-1 text-[12px] bg-[#2F483B]/10 text-[#2F483B] hover:bg-[#2F483B]/15 disabled:opacity-50 px-2.5 py-1.5 rounded-md transition-colors font-medium border border-[#2F483B]/20"
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      {generatingId === sermon.id ? '생성중...' : 'AI 생성'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-[#8C877E] text-[14px]">검색 결과가 없습니다</div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((sermon) => (
            <div
              key={sermon.id}
              onClick={() => router.push(`/dashboard/sermons/${sermon.id}`)}
              className="bg-white rounded-md p-5 hover:border-[#161614]/35 cursor-pointer transition-colors border border-[#E6E2D9] group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-editorial font-semibold text-[15.5px] text-[#161614] truncate group-hover:text-[#2F483B] transition-colors">
                    {sermon.title}
                  </p>
                  <p className="text-[12.5px] text-[#2F483B] mt-1 font-medium">{sermon.normalizedPassage}</p>
                </div>
                <span className="text-[12px] text-[#8C877E] shrink-0 tabular-nums">{sermon.date.replace(/-/g, '.')}</span>
              </div>
              <p className="text-[13px] text-[#57534E] mt-2 line-clamp-2 leading-relaxed">{sermon.coreMessage}</p>
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#E6E2D9] flex-wrap">
                <span className="text-[11px] bg-[#F4F1EA] text-[#57534E] px-2 py-0.5 rounded font-medium">{sermon.sermonType}</span>
                <span className="text-[11px] bg-[#F4F1EA] text-[#57534E] px-2 py-0.5 rounded font-medium">{sermon.audience}</span>
                {sermon.season && <span className="text-[11px] bg-[#F4F1EA] text-[#57534E] px-2 py-0.5 rounded font-medium">{sermon.season}</span>}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleGenerate(sermon) }}
                  disabled={generatingId === sermon.id}
                  className="ml-auto inline-flex items-center gap-1 text-[11.5px] bg-[#2F483B]/10 text-[#2F483B] hover:bg-[#2F483B]/15 disabled:opacity-50 px-2.5 py-1 rounded-md transition-colors font-medium border border-[#2F483B]/20"
                >
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  {generatingId === sermon.id ? '생성중...' : 'AI 생성'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 진단 패널 (임시) */}
      <div className="mt-8 border-t border-[#E6E2D9] pt-4">
        <button
          type="button"
          onClick={() => { setDebugOpen(!debugOpen); if (!debugOpen) fetchRaw() }}
          className="flex items-center gap-2 text-[12px] text-[#8C877E] hover:text-[#161614] font-medium"
        >
          <Bug className="w-3.5 h-3.5" aria-hidden="true" />
          {debugOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          진단 패널 (F5 후 새 설교 보임/안보임 확인용)
        </button>
        {debugOpen && (
          <div className="mt-3 p-4 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[11.5px] font-mono space-y-2 text-[#161614]">
            <div className="text-[#57534E]">
              <span className="font-semibold text-[#161614]">useAuth.user.id</span>: <span>{user?.id || '(null)'}</span> {user?.id && <span className="text-[#8C877E]">(앞 8자: {user.id.slice(0, 8)})</span>}
            </div>
            <div className="text-[#57534E]">
              <span className="font-semibold text-[#161614]">state.sermons.length</span>: <span>{sermons.length}</span>
              <span className="text-[#8C877E]"> | completed 필터 후: </span>
              <span>{sermons.filter(s => s.status === 'completed').length}</span>
            </div>
            <div className="text-[#57534E]">
              <span className="font-semibold text-[#161614]">/api/sermons raw response</span>:
              {rawApiError ? (
                <span className="text-rose-700"> 에러: {rawApiError}</span>
              ) : !rawApiData ? (
                <span className="text-[#8C877E]"> 로딩 안됨</span>
              ) : (
                <span> success={String(rawApiData.success)}, status={rawApiData.status}, count={rawApiData.data?.length ?? 0}</span>
              )}
              <button type="button" onClick={fetchRaw} className="ml-2 px-2 py-0.5 rounded bg-white border border-[#E6E2D9] text-[#161614] hover:bg-[#FAF9F6]">재조회</button>
            </div>
            {rawApiData?.data && rawApiData.data.length > 0 && (
              <div className="mt-2">
                <div className="font-semibold text-[#161614] mb-1">API 응답 설교 목록:</div>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {rawApiData.data.map((s: any, i: number) => (
                    <div key={s.id || i} className="text-[#57534E] pl-2 border-l-2 border-[#CFC9BD]">
                      [{i + 1}] <span className="text-[#2F483B]">id={s.id?.slice(0, 8)}</span> | status=<span className={s.status === 'completed' ? 'text-[#2F483B] font-semibold' : 'text-amber-700'}>&quot;{s.status}&quot;</span> | title=&quot;{s.title?.slice(0, 30) || '(제목없음)'}&quot;
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="text-[11px] text-[#8C877E] mt-2">
              새로고침 후 새 설교가 raw 목록에는 있는데 completed 필터에서 사라지면 status 문제, raw 목록에 안 보이면 user_id 불일치 문제입니다.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function SermonsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[#8C877E] text-sm font-medium">로딩 중...</div>}>
      <SermonsContent />
    </Suspense>
  )
}
