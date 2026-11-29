'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Trash2, AlertTriangle, BookOpen } from 'lucide-react'
import SermonSeriesPlanner from '@/components/advanced/SermonSeriesPlanner'

interface DbSeries {
  id: string
  name: string
  description: string
  startDate: string
  endDate: string
  status: string
  isSample: boolean
  createdAt: string
}

const STATUS_LABELS: Record<string, string> = {
  active: '진행중',
  completed: '완료',
  paused: '일시중지',
  planned: '예정',
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-[#F4F1EA] text-[#B45309] border-[#E6E2D9]',
  completed: 'bg-[#F2F6F4] text-[#2F483B] border-[#CFE0D6]',
  paused: 'bg-[#FAF9F6] text-[#57534E] border-[#E6E2D9]',
  planned: 'bg-[#F3F6FB] text-[#24407A] border-[#D5DFEE]',
}

export default function SeriesPage() {
  const router = useRouter()
  const [series, setSeries] = useState<DbSeries[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showPlanner, setShowPlanner] = useState(false)
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState<'all' | 'sample' | null>(null)
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [confirm, setConfirm] = useState<null | { kind: 'delete-one'; id: string; name: string } | { kind: 'delete-all' } | { kind: 'delete-sample' }>(null)
  const [frequentTopics, setFrequentTopics] = useState<{ label: string; count: number }[]>([])

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text })
    setTimeout(() => setToast(null), 2500)
  }, [])

  const fetchSeries = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/series')
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || '조회 실패')
      setSeries(json.data || [])
    } catch (e: any) {
      setError(e?.message || '불러오기 실패')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSeries() }, [fetchSeries])

  // 통찰(insights)에서 태그 빈도수를 계산하여 자주 다룬 주제 추출
  useEffect(() => {
    fetch('/api/insights')
      .then((r) => r.json())
      .then((json) => {
        if (!json.success) return
        const tagCount = new Map<string, number>()
        for (const note of json.data || []) {
          if (Array.isArray(note.tags)) {
            for (const tag of note.tags) {
              tagCount.set(tag, (tagCount.get(tag) || 0) + 1)
            }
          }
        }
        const tagArr: { label: string; count: number }[] = []
        tagCount.forEach((count, label) => tagArr.push({ label, count }))
        tagArr.sort((a, b) => b.count - a.count)
        const sorted = tagArr.slice(0, 10)
        setFrequentTopics(sorted)
      })
      .catch(() => {})
  }, [])

  const sampleCount = useMemo(() => series.filter((s) => s.isSample).length, [series])

  const filtered = useMemo(() => {
    if (filterStatus === 'active') return series.filter((s) => s.status === 'active' || s.status === 'planned')
    if (filterStatus === 'completed') return series.filter((s) => s.status === 'completed')
    return series
  }, [series, filterStatus])

  const counts = useMemo(() => ({
    all: series.length,
    active: series.filter((s) => s.status === 'active' || s.status === 'planned').length,
    completed: series.filter((s) => s.status === 'completed').length,
  }), [series])

  const deleteOne = useCallback(async (id: string) => {
    setBusyId(id)
    try {
      const res = await fetch(`/api/series/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || '삭제 실패')
      setSeries((prev) => prev.filter((s) => s.id !== id))
      showToast('success', '삭제되었습니다')
    } catch (e: any) {
      showToast('error', e?.message || '삭제 실패')
    } finally {
      setBusyId(null)
    }
  }, [showToast])

  const bulkDelete = useCallback(async (filter: 'all' | 'sample') => {
    setBulkBusy(filter)
    try {
      const res = await fetch('/api/series/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filter }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || '일괄 삭제 실패')
      await fetchSeries()
      showToast('success', json.message || `${json.deleted}개 삭제됨`)
    } catch (e: any) {
      showToast('error', e?.message || '일괄 삭제 실패')
    } finally {
      setBulkBusy(null)
    }
  }, [fetchSeries, showToast])

  return (
    <div className="p-6 sm:p-8 max-w-[1200px] mx-auto text-[#161614] break-keep">
      {/* Editorial Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-5 border-b border-[#E6E2D9] gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">
            SERMON SERIES · 설교 시리즈
          </p>
          <h1 className="font-editorial text-2xl sm:text-[1.85rem] font-medium text-[#161614] mt-1">
            설교 시리즈
          </h1>
          <p className="text-[13px] text-[#57534E] mt-1">
            연속 설교를 계획하고 흐름을 이어갑니다 · 총 {series.length}개
            {sampleCount > 0 && <span className="text-[#625680] ml-1">· 샘플 {sampleCount}개</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {sampleCount > 0 && (
            <button
              onClick={() => setConfirm({ kind: 'delete-sample' })}
              disabled={bulkBusy !== null}
              className="flex items-center gap-1.5 text-[12px] font-medium text-[#625680] border border-[#DFDAEB] bg-[#F6F4FA] rounded-md px-3 py-2 hover:bg-[#ECE7F5] transition-colors disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              샘플 {sampleCount}개 삭제
            </button>
          )}
          {series.length > 0 && (
            <button
              onClick={() => setConfirm({ kind: 'delete-all' })}
              disabled={bulkBusy !== null}
              className="flex items-center gap-1.5 text-[12px] font-medium text-[#B44332] border border-[#F2D2CD] bg-[#FCF5F4] rounded-md px-3 py-2 hover:bg-[#F9E8E5] transition-colors disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              전체 삭제
            </button>
          )}
          <button
            onClick={() => setShowPlanner(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            새 시리즈 계획
          </button>
        </div>
      </header>

      {/* Status Filter */}
      <div className="flex items-center gap-1 mb-6 bg-[#F4F1EA] border border-[#E6E2D9] rounded-md p-1 w-fit">
        <FilterBtn label={`전체 (${counts.all})`} active={filterStatus === 'all'} onClick={() => setFilterStatus('all')} />
        <FilterBtn label={`진행중 (${counts.active})`} active={filterStatus === 'active'} onClick={() => setFilterStatus('active')} />
        <FilterBtn label={`완료 (${counts.completed})`} active={filterStatus === 'completed'} onClick={() => setFilterStatus('completed')} />
      </div>

      {/* Body */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-7 h-7 mx-auto mb-3 rounded-full border-2 border-[#E6E2D9] border-t-[#2F483B] animate-spin" />
            <p className="text-[13px] text-[#57534E] font-medium">시리즈를 불러오는 중...</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-white rounded-md border border-[#F2D2CD] p-6 text-center">
          <p className="text-sm text-[#B44332] font-semibold mb-1.5">시리즈를 불러올 수 없습니다</p>
          <p className="text-xs text-[#57534E] mb-4">{error}</p>
          <button onClick={fetchSeries} className="text-[12px] font-medium text-[#161614] border border-[#E6E2D9] bg-[#FAF9F6] rounded-md px-3.5 py-1.5 hover:bg-[#F4F1EA]">
            다시 시도
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-md border border-[#E6E2D9] py-16 px-6">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#2F483B]" />
            </div>
            <p className="font-editorial text-base font-semibold text-[#161614] mb-1">
              {series.length === 0 ? '아직 등록된 시리즈가 없습니다' : '조건에 맞는 시리즈가 없습니다'}
            </p>
            <p className="text-[13px] text-[#57534E] mb-5">
              {series.length === 0
                ? '첫 강해 설교 시리즈를 계획해 보세요'
                : '다른 상태 필터를 선택해 보세요'}
            </p>
            {series.length === 0 && (
              <button
                onClick={() => setShowPlanner(true)}
                className="text-[13px] font-medium bg-[#161614] hover:bg-[#2C2C28] text-white px-4 py-2 rounded-md transition-colors"
              >
                + 첫 시리즈 만들기
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((s) => (
            <SeriesCard
              key={s.id}
              series={s}
              busy={busyId === s.id}
              onOpen={() => router.push(`/advanced/series/${s.id}`)}
              onDelete={() => setConfirm({ kind: 'delete-one', id: s.id, name: s.name })}
            />
          ))}
        </div>
      )}

      {/* Series Planner Modal */}
      {showPlanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161614]/40 backdrop-blur-[2px]">
          <div className="relative w-full max-w-lg rounded-md bg-white border border-[#E6E2D9] shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2F483B]" />
                <h3 className="font-editorial text-[15px] font-semibold text-[#161614]">설교 시리즈 플래너</h3>
              </div>
              <button onClick={() => setShowPlanner(false)} className="p-1.5 rounded hover:bg-[#EAE5DA] text-[#8C877E] hover:text-[#161614] transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto qt-editorial-scope bg-white">
              <SermonSeriesPlanner frequentTopics={frequentTopics} />
            </div>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      {confirm && (
        <ConfirmDialog
          confirm={confirm}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (confirm.kind === 'delete-one') deleteOne(confirm.id)
            else if (confirm.kind === 'delete-all') bulkDelete('all')
            else if (confirm.kind === 'delete-sample') bulkDelete('sample')
            setConfirm(null)
          }}
          loading={busyId !== null || bulkBusy !== null}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-md border shadow-md text-xs font-medium transition-all ${
          toast.kind === 'success'
            ? 'bg-[#F2F6F4] border-[#CFE0D6] text-[#2F483B]'
            : 'bg-[#FCF5F4] border-[#F2D2CD] text-[#B44332]'
        }`}>
          {toast.text}
        </div>
      )}

      {bulkBusy && (
        <div className="fixed top-4 right-4 z-50 px-3 py-1.5 rounded-md bg-white border border-[#E6E2D9] shadow-sm text-[11px] text-[#2F483B] font-medium flex items-center gap-1.5">
          {bulkBusy === 'all' ? '전체 삭제 중...' : '샘플 삭제 중...'}
        </div>
      )}
    </div>
  )
}

function FilterBtn({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`px-3.5 py-1.5 text-[12px] rounded font-medium transition-colors ${active ? 'bg-white text-[#161614] font-semibold border border-[#E6E2D9] shadow-xs' : 'text-[#57534E] hover:text-[#161614]'}`}>
      {label}
    </button>
  )
}

function SeriesCard({ series, busy, onOpen, onDelete }: { series: DbSeries; busy: boolean; onOpen: () => void; onDelete: () => void }) {
  const isCompleted = series.status === 'completed'
  const isSample = series.isSample
  const dateRange = [series.startDate, series.endDate].filter(Boolean).join(' ~ ') || null

  return (
    <article onClick={onOpen}
      className="relative bg-white rounded-md border border-[#E6E2D9] overflow-hidden hover:border-[#CFC9BD] transition-colors cursor-pointer group">
      <div className={`h-1 ${isCompleted ? 'bg-[#2F483B]' : isSample ? 'bg-[#625680]' : 'bg-[#B45309]'}`} />

      <button
        onClick={(e) => { e.stopPropagation(); onDelete() }}
        disabled={busy}
        className="absolute top-3 right-3 p-1.5 rounded text-[#8C877E] hover:text-[#B44332] hover:bg-[#FCF5F4] opacity-0 group-hover:opacity-100 transition-all disabled:opacity-30"
        title="삭제"
      >
        {busy ? (
          <span className="block w-3.5 h-3.5 rounded-full border-2 border-[#F2D2CD] border-t-[#B44332] animate-spin" />
        ) : (
          <Trash2 className="w-3.5 h-3.5" />
        )}
      </button>

      <div className="p-5">
        <div className="flex items-start gap-2 mb-2 pr-8">
          <h3 className="font-editorial text-[16px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors line-clamp-2">{series.name || '(이름 없음)'}</h3>
        </div>

        <div className="flex items-center gap-1.5 mb-3">
          {isSample && (
            <span className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-[#F6F4FA] text-[#625680] border border-[#DFDAEB]">샘플</span>
          )}
          <span className={`text-[10.5px] font-medium px-2 py-0.5 rounded border ${STATUS_COLORS[series.status] || STATUS_COLORS.planned}`}>
            {STATUS_LABELS[series.status] || series.status}
          </span>
        </div>

        {series.description && (
          <p className="text-[13px] text-[#57534E] leading-relaxed line-clamp-3">{series.description}</p>
        )}

        <div className="mt-4 pt-3 border-t border-[#EFECE5] flex items-center justify-between text-[11.5px] text-[#8C877E]">
          <span className="tabular-nums">{dateRange || '날짜 미설정'}</span>
          <span className="text-[#2F483B] font-medium group-hover:underline">자세히 보기 →</span>
        </div>
      </div>
    </article>
  )
}

function ConfirmDialog({ confirm, onCancel, onConfirm, loading }: {
  confirm: { kind: 'delete-one'; id: string; name: string } | { kind: 'delete-all' } | { kind: 'delete-sample' }
  onCancel: () => void
  onConfirm: () => void
  loading: boolean
}) {
  const titleMap = {
    'delete-one': '시리즈 삭제',
    'delete-all': '전체 시리즈 삭제',
    'delete-sample': '샘플 시리즈 일괄 삭제',
  }
  const descMap = {
    'delete-one': `「${('name' in confirm) ? confirm.name : ''}」을(를) 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`,
    'delete-all': '모든 시리즈를 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.',
    'delete-sample': '샘플로 표시된 모든 시리즈를 삭제합니다.\n본인이 직접 만든 시리즈는 보호됩니다.',
  }
  const isDestructive = confirm.kind === 'delete-all'
  const isSafe = confirm.kind === 'delete-sample'

  return (
    <div className="fixed inset-0 z-50 bg-[#161614]/40 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white border border-[#E6E2D9] rounded-md shadow-xl w-[420px] max-w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-5">
          <div className="flex items-start gap-3">
            <div className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 border ${
              isDestructive ? 'bg-[#FCF5F4] border-[#F2D2CD]' : isSafe ? 'bg-[#F6F4FA] border-[#DFDAEB]' : 'bg-[#F4F1EA] border-[#E6E2D9]'
            }`}>
              <AlertTriangle className={`w-4 h-4 ${
                isDestructive ? 'text-[#B44332]' : isSafe ? 'text-[#625680]' : 'text-[#B45309]'
              }`} />
            </div>
            <div>
              <h3 className="font-editorial text-[15px] font-semibold text-[#161614] mb-1">{titleMap[confirm.kind]}</h3>
              <p className="text-[13px] text-[#57534E] leading-relaxed whitespace-pre-line">{descMap[confirm.kind]}</p>
            </div>
          </div>
        </div>
        <div className="flex border-t border-[#E6E2D9]">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 text-[13px] font-medium text-[#57534E] py-3 hover:bg-[#FAF9F6] transition-colors disabled:opacity-50 border-r border-[#E6E2D9]"
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 text-[13px] font-semibold py-3 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 ${
              isDestructive
                ? 'text-[#B44332] hover:bg-[#FCF5F4]'
                : isSafe
                  ? 'text-[#625680] hover:bg-[#F6F4FA]'
                  : 'text-[#B45309] hover:bg-[#F4F1EA]'
            }`}
          >
            {loading && <span className="w-3 h-3 rounded-full border-2 border-current/30 border-t-current animate-spin" />}
            {loading ? '삭제 중...' : '삭제'}
          </button>
        </div>
      </div>
    </div>
  )
}
