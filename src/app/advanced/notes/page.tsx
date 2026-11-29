'use client'

import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  filterNotes,
  findRelatedNotes,
  getAllTags,
  getInsightSummary,
  type SortMode,
  type NoteType,
  type NoteEntry,
} from '@/lib/advanced/notesData'
import InspirationStrip from '@/components/advanced/notes/InspirationStrip'
import NotesSidebar from '@/components/advanced/notes/NotesSidebar'
import CaptureStudio, { type CapturePayload } from '@/components/advanced/notes/CaptureStudio'
import AIAssistantPanel from '@/components/advanced/notes/AIAssistantPanel'
import InsightMasonryGrid from '@/components/advanced/notes/InsightMasonryGrid'
import NoteDetailPanel from '@/components/advanced/notes/NoteDetailPanel'
import PassageSidePanel from '@/components/advanced/notes/PassageSidePanel'
import QuickActionChips from '@/components/advanced/notes/QuickActionChips'
import NotesSummary from '@/components/advanced/notes/NotesSummary'

type ViewMode = 'atelier' | 'gallery' | 'summary'
type LoadState = 'idle' | 'loading' | 'ready' | 'error'

export default function NotesPage() {
  const router = useRouter()
  const [notes, setNotes] = useState<NoteEntry[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const inflightRef = useRef<Map<string, AbortController>>(new Map())

  const [searchQuery, setSearchQuery] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('recent')
  const [selectedNote, setSelectedNote] = useState<NoteEntry | null>(null)
  const [filterTypes, setFilterTypes] = useState<NoteType[]>([])
  const [filterTags, setFilterTags] = useState<string[]>([])
  const [starredOnly, setStarredOnly] = useState(false)
  const [pinnedOnly, setPinnedOnly] = useState(false)
  const [view, setView] = useState<ViewMode>('atelier')
  const [actionTarget, setActionTarget] = useState<NoteEntry | null>(null)
  const [passagePanelOpen, setPassagePanelOpen] = useState(true)
  const [assistantOpen, setAssistantOpen] = useState(false)

  const [draftText, setDraftText] = useState('')
  const [draftType, setDraftType] = useState<NoteType>('insight')
  const [draftTags, setDraftTags] = useState<string[]>([])
  const [draftScripture, setDraftScripture] = useState<string[]>([])

  const [projectLookup, setProjectLookup] = useState<Map<string, { title: string; passage: string }>>(new Map())
  const [seriesLookup, setSeriesLookup] = useState<Map<string, { name: string }>>(new Map())

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text })
    setTimeout(() => setToast(null), 2500)
  }, [])

  useEffect(() => {
    let ac: AbortController | null = null
    setLoadState('loading')
    setLoadError(null)
    ac = new AbortController()
    fetch('/api/insights', { signal: ac.signal })
      .then(async (r) => {
        const json = await r.json()
        if (!r.ok || !json.success) throw new Error(json.error || '조회 실패')
        setNotes(json.data || [])
        setLoadState('ready')
      })
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setLoadError(e?.message || '불러오기 실패')
        setLoadState('error')
      })
    return () => { ac?.abort() }
  }, [])

  useEffect(() => {
    let ac: AbortController | null = null
    ac = new AbortController()
    Promise.all([
      fetch('/api/sermons?limit=200', { signal: ac.signal }).then((r) => r.json()).catch(() => null),
      fetch('/api/series', { signal: ac.signal }).then((r) => r.json()).catch(() => null),
    ]).then(([pj, sj]) => {
      if (pj?.success) {
        const m = new Map<string, { title: string; passage: string }>()
        ;(pj.data || []).forEach((s: any) => m.set(s.id, { title: s.title || '(제목 없음)', passage: s.normalizedPassage || s.passage || '' }))
        setProjectLookup(m)
      }
      if (sj?.success) {
        const m = new Map<string, { name: string }>()
        ;(sj.data || []).forEach((s: any) => m.set(s.id, { name: s.name || '(이름 없음)' }))
        setSeriesLookup(m)
      }
    })
    return () => { ac?.abort() }
  }, [])

  useEffect(() => {
    if (view !== 'atelier') return
    const node = document.getElementById('capture-textarea') as HTMLTextAreaElement | HTMLInputElement | null
    if (node) node.focus()
  }, [view])

  const allTags = useMemo(() => getAllTags(notes), [notes])
  const summary = useMemo(() => getInsightSummary(notes), [notes])

  const filtered = useMemo(
    () => filterNotes(notes, { types: filterTypes, tags: filterTags, starredOnly, pinnedOnly, searchQuery, sortMode }),
    [notes, filterTypes, filterTags, starredOnly, pinnedOnly, searchQuery, sortMode],
  )

  const relatedNotes = useMemo(() => {
    if (!selectedNote) return []
    return findRelatedNotes(selectedNote, notes, 6)
  }, [selectedNote, notes])

  const toggleTypeFilter = useCallback((type: NoteType) => {
    setFilterTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }, [])
  const toggleTagFilter = useCallback((tag: string) => {
    setFilterTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }, [])

  const patchNote = useCallback(async (id: string, patch: Partial<NoteEntry>) => {
    if (!id || id.startsWith('temp-')) return
    const inflight = inflightRef.current.get(id)
    if (inflight) inflight.abort()
    const ac = new AbortController()
    inflightRef.current.set(id, ac)
    // Capture original values for rollback
    const originalNote = notes.find((n) => n.id === id)
    const rollbackPatch: Partial<NoteEntry> = {}
    if (originalNote) {
      for (const key of Object.keys(patch) as (keyof NoteEntry)[]) {
        if (key in originalNote) {
          (rollbackPatch as any)[key] = (originalNote as any)[key]
        }
      }
    }
    try {
      const res = await fetch(`/api/insights/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
        signal: ac.signal,
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || '수정 실패')
      setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...json.data } : n)))
      setSelectedNote((prev) => (prev?.id === id ? { ...prev, ...json.data } : prev))
    } catch (e: any) {
      if (e?.name === 'AbortError') return
      showToast('error', '저장 실패: ' + (e?.message || ''))
      // Rollback only the fields that were patched
      setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...rollbackPatch } : n)))
      setSelectedNote((prev) => (prev?.id === id ? { ...prev, ...rollbackPatch } : prev))
    } finally {
      inflightRef.current.delete(id)
    }
  }, [notes, showToast])

  const toggleStar = useCallback((id: string) => {
    const current = notes.find((n) => n.id === id)
    if (!current) return
    const next = !current.starred
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, starred: next } : n)))
    setSelectedNote((prev) => (prev?.id === id ? { ...prev, starred: next } : prev))
    patchNote(id, { starred: next })
  }, [notes, patchNote])

  const togglePin = useCallback((id: string) => {
    const current = notes.find((n) => n.id === id)
    if (!current) return
    const next = !current.pinned
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: next } : n)))
    setSelectedNote((prev) => (prev?.id === id ? { ...prev, pinned: next } : prev))
    patchNote(id, { pinned: next })
  }, [notes, patchNote])

  // Reopen passage panel when a new note is selected
  useEffect(() => {
    if (selectedNote) setPassagePanelOpen(true)
  }, [selectedNote])

  const clearFilters = useCallback(() => {
    setFilterTypes([])
    setFilterTags([])
    setStarredOnly(false)
    setPinnedOnly(false)
    setSearchQuery('')
  }, [])

  const activeFilterCount = filterTypes.length + filterTags.length + (starredOnly ? 1 : 0) + (pinnedOnly ? 1 : 0)

  const weeklyCount = useMemo(() => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    return notes.filter((n) => new Date(n.updatedAt) > weekAgo).length
  }, [notes])

  const streak = useMemo(() => {
    const days = new Set<string>()
    notes.forEach((n) => days.add(new Date(n.updatedAt).toISOString().slice(0, 10)))
    let count = 0
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    while (days.has(d.toISOString().slice(0, 10))) {
      count++
      d.setDate(d.getDate() - 1)
    }
    return count
  }, [notes])

  const lastRecordedAt = useMemo(() => {
    if (notes.length === 0) return null
    return notes.reduce((max, n) => (new Date(n.updatedAt) > new Date(max) ? n.updatedAt : max), notes[0].updatedAt)
  }, [notes])

  const handleSave = useCallback(async (payload: CapturePayload) => {
    const tempId = `temp-${Date.now()}`
    const optimistic: NoteEntry = {
      id: tempId,
      type: payload.type,
      title: payload.title,
      content: payload.content,
      summary: payload.summary,
      tags: payload.tags,
      starred: false,
      pinned: false,
      connections: payload.connections,
      projectIds: [],
      archiveIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastReferencedAt: null,
      referenceCount: 0,
    }
    setNotes((prev) => [optimistic, ...prev])
    setDraftText('')
    setDraftTags([])
    setDraftScripture([])

    setSaving(true)
    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: payload.type,
          title: payload.title,
          content: payload.content,
          summary: payload.summary,
          tags: payload.tags,
          connections: payload.connections,
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || '저장 실패')
      const saved = json.data as NoteEntry
      setNotes((prev) => prev.map((n) => (n.id === tempId ? saved : n)))
      setSelectedNote(saved)
      setActionTarget(saved)
      showToast('success', '통찰이 저장되었습니다')
    } catch (e: any) {
      setNotes((prev) => prev.filter((n) => n.id !== tempId))
      showToast('error', '저장 실패: ' + (e?.message || ''))
    } finally {
      setSaving(false)
    }
  }, [showToast])

  const handleDelete = useCallback(async (id: string) => {
    if (!id || id.startsWith('temp-')) {
      setNotes((prev) => prev.filter((n) => n.id !== id))
      setSelectedNote(null)
      return
    }
    const snapshot = notes
    setNotes((prev) => prev.filter((n) => n.id !== id))
    if (selectedNote?.id === id) setSelectedNote(null)
    try {
      const res = await fetch(`/api/insights/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || '삭제 실패')
      showToast('success', '삭제되었습니다')
    } catch (e: any) {
      setNotes(snapshot)
      showToast('error', '삭제 실패: ' + (e?.message || ''))
    }
  }, [notes, selectedNote, showToast])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        setView('atelier')
      }
      if (e.key === 'Escape' && selectedNote) setSelectedNote(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedNote])

  return (
    <div className="flex h-full min-h-0 relative bg-[#FAF9F6] text-[#161614] qt-editorial-scope">
      <NotesSidebar
        notes={notes}
        filterTypes={filterTypes}
        filterTags={filterTags}
        starredOnly={starredOnly}
        pinnedOnly={pinnedOnly}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        sortMode={sortMode}
        setSortMode={setSortMode}
        toggleTypeFilter={toggleTypeFilter}
        toggleTagFilter={toggleTagFilter}
        setStarredOnly={setStarredOnly}
        setPinnedOnly={setPinnedOnly}
        clearFilters={clearFilters}
        activeFilterCount={activeFilterCount}
        view={view}
        setView={setView}
        totalCount={notes.length}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <InspirationStrip
          totalNotes={summary.totalNotes}
          weeklyCount={weeklyCount}
          streak={streak}
          lastRecordedAt={lastRecordedAt}
        />

        {loadState === 'loading' && (
          <div className="flex-1 flex items-center justify-center bg-[#FAF9F6]">
            <div className="text-center">
              <div className="w-7 h-7 mx-auto mb-3 rounded-full border-2 border-[#E6E2D9] border-t-[#2F483B] animate-spin" />
              <p className="text-[13px] text-[#57534E] font-medium">연구 노트를 불러오는 중...</p>
            </div>
          </div>
        )}

        {loadState === 'error' && (
          <div className="flex-1 flex items-center justify-center px-8 bg-[#FAF9F6]">
            <div className="text-center max-w-sm bg-white border border-[#E6E2D9] rounded-md p-6">
              <p className="text-sm text-[#161614] font-semibold mb-1">노트를 불러올 수 없습니다</p>
              <p className="text-xs text-[#57534E] mb-4">{loadError}</p>
              <button
                onClick={() => window.location.reload()}
                className="text-[12px] font-medium text-[#161614] border border-[#E6E2D9] bg-[#FAF9F6] rounded-md px-4 py-2 hover:bg-[#F4F1EA]"
              >
                다시 시도
              </button>
            </div>
          </div>
        )}

        {loadState === 'ready' && view === 'atelier' && (
          <div className="flex-1 flex min-h-0 relative">
            <div className="flex-1 min-w-0 min-h-0 flex flex-col">
              <CaptureStudio
                notes={notes}
                onSave={handleSave}
                onSelectNote={(id) => {
                  const n = notes.find((x) => x.id === id)
                  if (n) setSelectedNote(n)
                }}
              />
            </div>
            {assistantOpen ? (
              <div className="relative flex">
                <button
                  type="button"
                  onClick={() => setAssistantOpen(false)}
                  className="absolute -left-7 top-3 z-20 px-1.5 py-2 rounded-l-md bg-white border border-r-0 border-[#E6E2D9] text-[10px] font-medium text-[#57534E] hover:text-[#161614] shadow-sm"
                  title="보조 패널 닫기"
                >
                  ›
                </button>
                <AIAssistantPanel
                  draftText={draftText}
                  currentNoteId={selectedNote?.id || null}
                  existingNotes={notes}
                  onApplyType={(t) => setDraftType(t)}
                  onApplyTags={(tags) => setDraftTags((prev) => Array.from(new Set([...prev, ...tags])))}
                  onApplyScripture={(refs) => setDraftScripture((prev) => Array.from(new Set([...prev, ...refs])))}
                  onOpenNote={(id) => {
                    const n = notes.find((x) => x.id === id)
                    if (n) setSelectedNote(n)
                  }}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAssistantOpen(true)}
                className="hidden xl:flex items-center gap-1 px-2 py-3 border-l border-[#E6E2D9] bg-white hover:bg-[#FAF9F6] text-[11px] font-medium text-[#57534E] hover:text-[#161614] transition-colors shrink-0"
                style={{ writingMode: 'vertical-rl' }}
                title="노트 도우미 패널 열기"
              >
                노트 도우미
              </button>
            )}
          </div>
        )}

        {loadState === 'ready' && view === 'gallery' && (
          <div className="flex-1 flex min-h-0">
            <InsightMasonryGrid
              notes={filtered}
              selectedId={selectedNote?.id || null}
              onSelect={(n) => setSelectedNote(n)}
              onStar={toggleStar}
              onPin={togglePin}
              onDelete={handleDelete}
            />
          </div>
        )}

        {loadState === 'ready' && view === 'summary' && (
          <NotesSummary
            notes={notes}
            onSelectNote={(id) => {
              const n = notes.find((x) => x.id === id)
              if (n) {
                setSelectedNote(n)
                setView('atelier')
              }
            }}
          />
        )}
      </div>

      {selectedNote && (
        <NoteDetailPanel
          note={selectedNote}
          relatedNotes={relatedNotes}
          onClose={() => setSelectedNote(null)}
          onStar={toggleStar}
          onPin={togglePin}
          onNavigate={(id) => {
            const n = notes.find((x) => x.id === id)
            if (n) setSelectedNote(n)
          }}
          onSendToPrepare={() => {}}
          onAddToSeries={() => {}}
          onReflectInManuscript={() => {}}
          onViewInGraph={() => router.push(`/advanced/graph?focus=${selectedNote.id}`)}
          onDelete={selectedNote ? () => handleDelete(selectedNote.id) : undefined}
          projectLookup={projectLookup}
          seriesLookup={seriesLookup}
          onInsightUpdated={(updated) => {
            setNotes((prev) => prev.map((n) => (n.id === updated.id ? { ...n, ...updated } : n)))
            setSelectedNote((prev) => (prev?.id === updated.id ? { ...prev, ...updated } : prev))
            // Note: the modal already PATCHes the server; we only sync local state here.
            // We re-fetch the single updated note (not the full list) to pick up server-side normalization.
            if (updated.id && !updated.id.startsWith('temp-')) {
              fetch(`/api/insights/${updated.id}`)
                .then((r) => r.json())
                .then((json) => {
                  if (json?.success && json.data) {
                    const fresh = json.data
                    setNotes((prev) => prev.map((n) => (n.id === fresh.id ? fresh : n)))
                    setSelectedNote((prev) => (prev?.id === fresh.id ? fresh : prev))
                  }
                })
                .catch(() => {})
            }
          }}
        />
      )}

      {selectedNote && passagePanelOpen && (selectedNote.connections || []).some((c) => c.type === 'passage') && (
        <PassageSidePanel
          note={selectedNote}
          onClose={() => setPassagePanelOpen(false)}
        />
      )}

      {selectedNote && !passagePanelOpen && (selectedNote.connections || []).some((c) => c.type === 'passage') && (
        <button
          onClick={() => setPassagePanelOpen(true)}
          className="fixed right-[20.5rem] top-1/2 -translate-y-1/2 z-30 w-8 h-12 rounded-l-xl bg-white hover:bg-[#F4F1EA] border border-r-0 border-[#E6E2D9] text-[#2F483B] hover:text-[#161614] shadow-sm flex items-center justify-center transition-colors"
          title="본문 패널 열기"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      <QuickActionChips
        note={actionTarget}
        onDismiss={() => setActionTarget(null)}
        onSendToPrepare={() => {
          router.push('/advanced/projects')
          setActionTarget(null)
        }}
        onAddToSeries={() => {
          router.push('/advanced/series')
          setActionTarget(null)
        }}
        onReflectInManuscript={() => {
          router.push('/advanced/manuscript')
          setActionTarget(null)
        }}
        onViewInGraph={() => {
          router.push('/advanced/graph')
          setActionTarget(null)
        }}
      />

      {toast && (
        <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-md border shadow-md text-xs font-medium transition-all ${
          toast.kind === 'success'
            ? 'bg-[#F2F6F4] border-[#CFE0D6] text-[#2F483B]'
            : 'bg-[#FCF5F4] border-[#F2D2CD] text-[#B44332]'
        }`}>
          {toast.text}
        </div>
      )}

      {saving && (
        <div className="fixed top-4 right-4 z-50 px-3 py-1.5 rounded-md bg-white border border-[#E6E2D9] shadow-sm text-[11px] text-[#2F483B] font-medium flex items-center gap-1.5">
          저장 중...
        </div>
      )}
    </div>
  )
}
