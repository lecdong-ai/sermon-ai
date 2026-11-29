'use client'

import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AppSectionHeader } from '@/components/advanced/shared'
import { NODE_COLORS, NODE_COLORS_BG, NODE_LABELS, EDGE_STYLES, getEdgeType, getNodeConnections, getNeighborIds, getConnectionCount, isRecentNode } from '@/lib/advanced/graphData'
import type { GraphNode, GraphEdge, NodeType, EdgeType } from '@/lib/advanced/graphData'
import { getCustomProjects } from '@/lib/advanced/customProjects'
import { getStorageItem } from '@/lib/storage'
import { readProjectCore } from '@/lib/advanced/projectStorage'
import { NOTE_TYPE_LABELS } from '@/lib/advanced/notesData'

const NODE_TYPES: NodeType[] = ['sermon', 'passage', 'theme', 'word', 'note', 'series']

type FocusMode = 'full' | 'project' | 'passage' | 'theme' | 'note'

const FOCUS_MODE_LABELS: Record<FocusMode, string> = {
  full: '전체 그래프',
  project: '프로젝트 중심',
  passage: '본문 중심',
  theme: '주제 중심',
  note: '통찰 중심',
}

const FOCUS_MODE_DESCRIPTIONS: Record<FocusMode, string> = {
  full: '모든 연결을 표시합니다',
  project: '현재 작업 중인 설교와 연결된 항목만 표시합니다',
  passage: '선택한 본문과 연결된 항목만 표시합니다',
  theme: '선택한 주제와 연결된 항목만 표시합니다',
  note: '선택한 통찰과 직접 연결된 항목만 표시합니다',
}

/* ─── Helpers ─── */

function getExplanation(source: GraphNode, target: GraphNode, edge: GraphEdge): string {
  const labelMap: Record<string, string> = {
    '본문': '이 설교의 본문으로 사용됩니다',
    '연결': '개념적으로 연결됩니다',
    '강조': '이 주제를 강조합니다',
    '관련': '관련된 주제입니다',
    '원어': '이 본문에 등장하는 원어입니다',
    '평행': '평행 본문으로 연결됩니다',
    '소속': '이 시리즈에 속한 설교입니다',
    '범위': '이 시리즈가 다루는 본문입니다',
    '참조': '참조하는 관계입니다',
  }
  return labelMap[edge.label] || `${edge.label} 관계로 연결됩니다`
}

function getSuggestedConnections(nodes: GraphNode[], edges: GraphEdge[], maxResults = 6): { source: GraphNode; target: GraphNode; sharedNeighbors: string[] }[] {
  const nodeIds = new Set(nodes.map(n => n.id))
  const edgeSet = new Set(edges.map(e => `${e.source}-${e.target}`))
  const neighborMap = new Map<string, Set<string>>()
  nodes.forEach(n => {
    neighborMap.set(n.id, new Set(getNeighborIds(n.id, edges)))
  })

  const suggestions: { source: GraphNode; target: GraphNode; sharedNeighbors: string[] }[] = []
  const seen = new Set<string>()

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j]
      if (a.type === b.type) continue
      const key = `${a.id}-${b.id}`
      if (seen.has(key)) continue
      seen.add(key)
      seen.add(`${b.id}-${a.id}`)

      const hasDirect = edgeSet.has(`${a.id}-${b.id}`) || edgeSet.has(`${b.id}-${a.id}`)
      if (hasDirect) continue

      const neighborsA = neighborMap.get(a.id) || new Set()
      const neighborsB = neighborMap.get(b.id) || new Set()
      const shared = Array.from(neighborsA).filter(n => neighborsB.has(n))

      if (shared.length >= 2) {
        suggestions.push({ source: a, target: b, sharedNeighbors: shared })
      }
    }
  }

  suggestions.sort((a, b) => b.sharedNeighbors.length - a.sharedNeighbors.length)
  return suggestions.slice(0, maxResults)
}

export default function GraphPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 })
  const [filterTypes, setFilterTypes] = useState<Set<NodeType>>(new Set<NodeType>(['sermon', 'passage', 'theme', 'word', 'note', 'series']))
  const [focusMode, setFocusMode] = useState<FocusMode>('full')
  const [focusCenterId, setFocusCenterId] = useState('')
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [realNodes, setRealNodes] = useState<GraphNode[]>([])
  const [realEdges, setRealEdges] = useState<GraphEdge[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'graph' | 'reading'>('graph')
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null)
  const isDark = false

  // Fetch graph data: API + localStorage (notes/insights from /advanced/notes are intentionally excluded)
  const fetchGraphData = useCallback(() => {
    setLoading(true)
    Promise.all([
      fetch('/api/graph').then(r => r.json()).catch(() => ({ success: false })),
      Promise.resolve(getCustomProjects()),
    ]).then(([json, customProjects]) => {
      const apiNodes: GraphNode[] = json.success && json.data ? json.data.nodes : []
      const apiEdges: GraphEdge[] = json.success && json.data ? json.data.edges : []
      const nodesMap = new Map<string, GraphNode>()
      const edges: GraphEdge[] = []
      const edgeSet = new Set<string>()

      const addNode = (n: GraphNode) => { if (!nodesMap.has(n.id)) nodesMap.set(n.id, n) }
      const addEdge = (source: string, target: string, label: string, weight = 1) => {
        const key = `${source}::${target}`
        const rev = `${target}::${source}`
        if (!edgeSet.has(key) && !edgeSet.has(rev)) {
          edgeSet.add(key)
          const type = getEdgeType(label)
          edges.push({ source, target, label, weight, type })
        }
      }

      // API data first
      apiNodes.forEach(addNode)
      apiEdges.forEach(e => addEdge(e.source, e.target, e.label || '', e.weight || 1))

      // localStorage projects
      for (const p of customProjects) {
        const sid = `sermon-${p.id}`
        addNode({ id: sid, label: p.title || '(제목 없음)', type: 'sermon', subtitle: p.passage || '', detail: p.coreMessage || '', size: 5, createdAt: p.createdAt })

        if (p.book && p.chapter) {
          const pid = `passage-${p.book}-${p.chapter}`
          if (!nodesMap.has(pid)) {
            const plabel = p.passage || `${p.book} ${p.chapter}:${p.verseStart}${p.verseEnd && p.verseEnd !== p.verseStart ? '-' + p.verseEnd : ''}`
            addNode({ id: pid, label: plabel, type: 'passage', subtitle: p.book, detail: `${p.book} ${p.chapter}장`, size: 4 })
          }
          addEdge(sid, pid, '본문', 2)
        }

        if (p.seriesName) {
          const sId = `series-${p.seriesName}`
          if (!nodesMap.has(sId)) {
            addNode({ id: sId, label: p.seriesName, type: 'series', subtitle: '', detail: '시리즈', size: 4 })
          }
          addEdge(sid, sId, '소속', 1)
        }

        for (const t of (p.themeNames || [])) {
          if (!t) continue
          const tid = `theme-${t}`
          if (!nodesMap.has(tid)) {
            addNode({ id: tid, label: t, type: 'theme', subtitle: '주제', detail: '연결된 설교: 1개', size: 4 })
          }
          addEdge(sid, tid, '관련', 1)
        }

        // Prep + manuscript data (unified read)
        const { prep: prepRaw, manuscript: msRaw } = readProjectCore(p.id)
        if (prepRaw) {
          if (!p.themeNames || p.themeNames.length === 0) {
            for (const t of (prepRaw.themes || [])) {
              if (!t.name) continue
              const tid = `theme-${t.name}`
              if (!nodesMap.has(tid)) {
                addNode({ id: tid, label: t.name, type: 'theme', subtitle: '주제', detail: '연결된 설교: 1개', size: 4 })
              }
              addEdge(sid, tid, '관련', 1)
            }
          }
          for (const kw of (prepRaw.keyWords || [])) {
            const wordLabel = kw.word || ''
            if (!wordLabel) continue
            const wid = `word-${p.id}-${wordLabel.replace(/[^a-zA-Z0-9가-힣]/g, '_')}`
            if (!nodesMap.has(wid)) {
              addNode({ id: wid, label: wordLabel, type: 'word', subtitle: kw.meaning || '', detail: kw.note || kw.contextualMeaning || kw.simpleExplanation || '', size: 3 })
            }
            addEdge(sid, wid, '원어', 1)
          }
        }

        if (msRaw) {
          for (const gw of (msRaw.greekWords || [])) {
            const wordLabel = gw.greek || gw.word || ''
            if (!wordLabel) continue
            const wid = `word-${p.id}-${wordLabel.replace(/[^a-zA-Z0-9가-힣]/g, '_')}`
            if (!nodesMap.has(wid)) {
              addNode({ id: wid, label: wordLabel, type: 'word', subtitle: gw.meaning || '', detail: gw.note || '', size: 3 })
            }
            addEdge(sid, wid, '원어', 1)
          }
        }
      }

      // Compute connection count for each node
      const allEdgesArr = edges
      const finalNodes = Array.from(nodesMap.values()).map(n => ({
        ...n,
        connectionCount: getConnectionCount(n.id, allEdgesArr),
      }))

      setRealNodes((prev) => {
        // Detect new items (after first load)
        if (prev.length > 0) {
          const prevIds = new Set(prev.map(n => n.id))
          const newCount = finalNodes.filter(n => !prevIds.has(n.id)).length
          if (newCount > 0) {
            setRefreshNotice(`새로운 항목 ${newCount}개가 추가되었습니다`)
            setTimeout(() => setRefreshNotice(null), 3500)
          }
        }
        return finalNodes
      })
      setRealEdges(edges)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchGraphData()

    // Refresh on window focus — 다른 탭에서 설교/노트 생성 시 자동 반영
    const onFocus = () => fetchGraphData()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [fetchGraphData])

  // Auto-select node from ?focus= query param (링크로 들어온 경우)
  // 노트 타입이면 자동으로 'note' focus mode 활성화
  const focusId = searchParams.get('focus')
  useEffect(() => {
    if (!focusId || realNodes.length === 0) return
    const node = realNodes.find((n) => n.id === focusId)
    if (!node) return
    setSelectedNode(node)
    if (node.type === 'note') {
      setFocusMode('note')
      setFocusCenterId(node.id)
    } else if (node.type === 'sermon') {
      setFocusMode('project')
      setFocusCenterId(node.id)
    } else if (node.type === 'passage') {
      setFocusMode('passage')
      setFocusCenterId(node.id)
    } else if (node.type === 'theme') {
      setFocusMode('theme')
      setFocusCenterId(node.id)
    }
  }, [focusId, realNodes])

  // All data comes from the API; no mock fallback
  const allNodes = realNodes
  const allEdges = realEdges

  // Set first real sermon as default for 'project' focus
  const firstRealSermonId = useMemo(() => {
    const sermon = allNodes.find(n => n.type === 'sermon')
    return sermon?.id || null
  }, [allNodes])

  // Reset focusCenterId when focusMode changes
  const handleFocusMode = useCallback((mode: FocusMode) => {
    setFocusMode(mode)
    if (mode === 'project' && firstRealSermonId) {
      setFocusCenterId(firstRealSermonId)
    } else if (mode === 'passage') {
      const firstPassage = allNodes.find(n => n.type === 'passage')
      setFocusCenterId(firstPassage?.id || '')
    } else if (mode === 'theme') {
      const firstTheme = allNodes.find(n => n.type === 'theme')
      setFocusCenterId(firstTheme?.id || '')
    } else if (mode === 'note') {
      const firstNote = allNodes.find(n => n.type === 'note')
      setFocusCenterId(firstNote?.id || '')
    }
  }, [firstRealSermonId, allNodes])

  const focusCenterNode = useMemo(() => {
    if (focusMode === 'project' || focusMode === 'passage' || focusMode === 'theme' || focusMode === 'note') {
      return allNodes.find(n => n.id === focusCenterId) || null
    }
    return null
  }, [focusMode, focusCenterId, allNodes])

  const filteredNodes = useMemo(() => {
    let nodes = allNodes.filter(n => filterTypes.has(n.type))

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      nodes = nodes.filter(n =>
        n.label.toLowerCase().includes(q) ||
        n.subtitle.toLowerCase().includes(q) ||
        n.detail.toLowerCase().includes(q)
      )
    }

    if (focusMode === 'project') {
      const centerId = focusCenterId || (allNodes.find(n => n.type === 'sermon')?.id || '')
      if (centerId) {
        const neighbors = new Set(getNeighborIds(centerId, allEdges))
        neighbors.add(centerId)
        nodes = nodes.filter(n => neighbors.has(n.id))
      }
    } else if ((focusMode === 'passage' || focusMode === 'theme' || focusMode === 'note') && focusCenterId) {
      const neighbors = new Set(getNeighborIds(focusCenterId, allEdges))
      neighbors.add(focusCenterId)
      nodes = nodes.filter(n => neighbors.has(n.id))
    }

    return nodes
  }, [filterTypes, focusMode, focusCenterId, searchQuery, allNodes, allEdges])

  const filteredEdges = useMemo(() => {
    const ids = new Set(filteredNodes.map(n => n.id))
    return allEdges.filter(e => ids.has(e.source) && ids.has(e.target))
  }, [filteredNodes, allEdges])

  // Resize observer
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect
      if (width > 0 && height > 0) setContainerSize({ width, height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const toggleFilter = useCallback((type: NodeType) => {
    setFilterTypes(prev => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })
  }, [])

  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    NODE_TYPES.forEach(t => { c[t] = allNodes.filter(n => n.type === t).length })
    return c
  }, [allNodes])

  const neighborIds = useMemo(() => {
    if (!selectedNode) return new Set<string>()
    return new Set(getNeighborIds(selectedNode.id, filteredEdges))
  }, [selectedNode, filteredEdges])

  const focusCenterOptions = useMemo(() => {
    if (focusMode === 'passage') {
      return allNodes.filter(n => n.type === 'passage')
    }
    if (focusMode === 'theme') {
      return allNodes.filter(n => n.type === 'theme')
    }
    if (focusMode === 'project') {
      return allNodes.filter(n => n.type === 'sermon')
    }
    if (focusMode === 'note') {
      return allNodes.filter(n => n.type === 'note')
    }
    return []
  }, [focusMode, allNodes])

  return (
    <div className="flex h-full">
      {/* Left: Filter Panel */}
      <aside className={`w-56 shrink-0 border-r flex flex-col overflow-y-auto scrollbar-thin ${isDark ? 'border-white/5 bg-[#111118]' : 'border-paper-200 bg-paper-50/50'}`}>
        <div className={`p-4 border-b ${isDark ? 'border-white/5' : 'border-paper-200'}`}>
          <div className={`flex items-center gap-1 text-[10px] mb-3 ${isDark ? 'text-white/25' : 'text-paper-400'}`}>
            <button onClick={() => router.push('/advanced')} className={`${isDark ? 'hover:text-green-400' : 'hover:text-green-600'} transition-colors`}>지식 연결</button>
            <span className={isDark ? 'text-white/15' : 'text-paper-300'}>/</span>
            <span className={`font-medium ${isDark ? 'text-white/50' : 'text-paper-600'}`}>그래프</span>
          </div>
          <h3 className={`text-[10px] font-semibold uppercase tracking-widest mb-3 ${isDark ? 'text-white/25' : 'text-paper-400'}`}>노드 필터</h3>
          <div className="space-y-1.5">
            {NODE_TYPES.map(type => (
              <label key={type} className={`flex items-center gap-2.5 cursor-pointer group px-2 py-1.5 rounded-lg ${isDark ? 'hover:bg-white/5' : 'hover:bg-paper-100'} transition-colors`}>
                <input type="checkbox" checked={filterTypes.has(type)}
                  onChange={() => toggleFilter(type)}
                  className="w-3.5 h-3.5 rounded border-paper-300 focus:ring-0 focus:ring-offset-0"
                  style={{ accentColor: NODE_COLORS[type] }} />
                <span className={`w-2.5 h-2.5 rounded-full ${NODE_COLORS_BG[type]}`} />
                <span className={`text-xs flex-1 ${isDark ? 'text-white/60' : 'text-paper-700'}`}>{NODE_LABELS[type]}</span>
                <span className={`text-[10px] ${isDark ? 'text-white/25' : 'text-paper-400'}`}>{counts[type]}</span>
              </label>
            ))}
          </div>
        </div>

        <div className={`p-4 border-b ${isDark ? 'border-white/5' : 'border-paper-200'}`}>
          <h3 className={`text-[10px] font-semibold uppercase tracking-widest mb-2 ${isDark ? 'text-white/25' : 'text-paper-400'}`}>집중 모드</h3>
          <div className="space-y-1">
            {(Object.keys(FOCUS_MODE_LABELS) as FocusMode[]).map(mode => (
              <button key={mode} onClick={() => handleFocusMode(mode)}
                className={`w-full text-xs px-3 py-2 rounded-lg transition-colors text-left ${
                  focusMode === mode ? (isDark ? 'bg-green-900/30 text-green-400 font-medium' : 'bg-green-100 text-green-700 font-medium') : (isDark ? 'text-white/50 hover:bg-white/5' : 'text-paper-600 hover:bg-paper-100')
                }`}>
                {focusMode === mode && '✓ '}{FOCUS_MODE_LABELS[mode]}
              </button>
            ))}
          </div>
        </div>

        {/* Focus center selector */}
        {(focusMode === 'project' || focusMode === 'passage' || focusMode === 'theme' || focusMode === 'note') && (
          <div className={`p-4 border-b ${isDark ? 'border-white/5' : 'border-paper-200'}`}>
            <h3 className={`text-[10px] font-semibold uppercase tracking-widest mb-2 ${isDark ? 'text-white/25' : 'text-paper-400'}`}>
              {focusMode === 'project' ? '프로젝트 선택' : focusMode === 'passage' ? '본문 선택' : focusMode === 'theme' ? '주제 선택' : '통찰 선택'}
            </h3>
            {focusCenterOptions.length > 0 ? (
              <select value={focusCenterId} onChange={e => setFocusCenterId(e.target.value)}
                className={`w-full text-xs border rounded-lg px-2.5 py-2 focus:outline-none focus:ring-1 focus:ring-green-400 ${isDark ? 'border-white/10 bg-[#1a1a28] text-white/60' : 'border-paper-200 bg-white text-paper-700'}`}>
                {focusCenterOptions.map(n => (
                  <option key={n.id} value={n.id}>{n.label}</option>
                ))}
              </select>
            ) : (
              <p className={`text-xs ${isDark ? 'text-white/25' : 'text-paper-400'}`}>표시할 항목이 없습니다</p>
            )}
            {focusCenterNode && (
              <p className={`text-[10px] mt-1.5 leading-relaxed ${isDark ? 'text-white/25' : 'text-paper-400'}`}>{focusCenterNode.detail.slice(0, 60)}…</p>
            )}
          </div>
        )}

        <div className="p-4">
          <h3 className={`text-[10px] font-semibold uppercase tracking-widest mb-2 ${isDark ? 'text-white/25' : 'text-paper-400'}`}>범례</h3>
          <div className="space-y-1.5">
            {NODE_TYPES.map(type => (
              <div key={type} className={`flex items-center gap-2 text-[11px] ${isDark ? 'text-white/40' : 'text-paper-500'}`}>
                <span className={`w-2 h-2 rounded-full ${NODE_COLORS_BG[type]}`} />
                <span>{NODE_LABELS[type]}</span>
                <span className={isDark ? 'text-white/15' : 'text-paper-300'}>·</span>
                <span className={isDark ? 'text-white/25' : 'text-paper-400'}>{counts[type]}개</span>
              </div>
            ))}
          </div>
          <div className={`mt-3 pt-3 border-t ${isDark ? 'border-white/5' : 'border-paper-200'}`}>
            <h4 className={`text-[9px] font-semibold uppercase tracking-widest mb-1.5 ${isDark ? 'text-white/20' : 'text-paper-400'}`}>연결 유형</h4>
            <div className="space-y-1">
              {Object.entries(EDGE_STYLES).filter(([k]) => k !== 'other').map(([key, style]) => (
                <div key={key} className={`flex items-center gap-2 text-[10px] ${isDark ? 'text-white/35' : 'text-paper-500'}`}>
                  <svg width="20" height="6"><line x1="0" y1="3" x2="20" y2="3" stroke={style.color} strokeWidth="2" /></svg>
                  <span>{style.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={`mt-3 pt-3 border-t ${isDark ? 'border-white/5' : 'border-paper-200'} text-[10px] leading-relaxed ${isDark ? 'text-white/25' : 'text-paper-400'}`}>
            <p>클릭: 노드 선택</p>
            <p>드래그: 노드 이동</p>
            <p>휠: 확대/축소</p>
            <p>배경드래그: 이동</p>
          </div>
        </div>
      </aside>

      {/* Center: Graph Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Toolbar */}
        <div className={`flex items-center gap-3 px-4 py-2 border-b shrink-0 ${isDark ? 'border-white/5 bg-[#111118]' : 'border-paper-200 bg-white'}`}>
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <svg className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${isDark ? 'text-white/20' : 'text-paper-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="노드 검색..."
              className={`w-full text-xs border rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-green-400 ${isDark ? 'border-white/10 bg-[#1a1a28] text-white/60 placeholder:text-white/20' : 'border-paper-200 bg-paper-50 text-paper-700 placeholder:text-paper-400'}`} />
          </div>

          {/* Focus mode tabs */}
          <div className={`flex items-center gap-0.5 rounded-lg p-0.5 ${isDark ? 'bg-white/5' : 'bg-paper-100'}`}>
            {(Object.keys(FOCUS_MODE_LABELS) as FocusMode[]).map(mode => (
              <button key={mode} onClick={() => handleFocusMode(mode)}
                className={`text-[10px] px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  focusMode === mode ? (isDark ? 'bg-[#1a1a28] text-green-400 font-medium shadow-sm' : 'bg-white text-green-700 font-medium shadow-sm') : (isDark ? 'text-white/35 hover:text-white/50' : 'text-paper-500 hover:text-paper-700')
                }`}>
                {FOCUS_MODE_LABELS[mode]}
              </button>
            ))}
          </div>

          <span className={`text-[10px] ${isDark ? 'text-white/20' : 'text-paper-400'}`}>·</span>
          <span className={`text-[10px] ${isDark ? 'text-white/30' : 'text-paper-400'}`}>{loading ? '로딩 중...' : `${filteredNodes.length}개 노드 · ${filteredEdges.length}개 관계`}</span>

          <div className="flex-1" />

          {refreshNotice && (
            <div className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 animate-pulse">
              {refreshNotice}
            </div>
          )}

          {/* View Mode toggle */}
          <div className={`flex items-center gap-0.5 rounded-lg p-0.5 ${isDark ? 'bg-white/5' : 'bg-paper-100'}`}>
            <button onClick={() => setViewMode('graph')}
              className={`text-[10px] px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'graph' ? (isDark ? 'bg-[#1a1a28] text-green-400 font-medium shadow-sm' : 'bg-white text-green-700 font-medium shadow-sm') : (isDark ? 'text-white/35 hover:text-white/50' : 'text-paper-500 hover:text-paper-700')
              }`}>
              그래프
            </button>
            <button onClick={() => setViewMode('reading')}
              className={`text-[10px] px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'reading' ? (isDark ? 'bg-[#1a1a28] text-green-400 font-medium shadow-sm' : 'bg-white text-green-700 font-medium shadow-sm') : (isDark ? 'text-white/35 hover:text-white/50' : 'text-paper-500 hover:text-paper-700')
              }`}>
              읽기
            </button>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1">
            <button onClick={() => { const el = containerRef.current?.querySelector('svg'); if (el) el.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 })) }}
              className="p-1 rounded transition-colors hover:bg-white/10 text-white/35">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </button>
            <button onClick={() => { const el = containerRef.current?.querySelector('svg'); if (el) el.dispatchEvent(new WheelEvent('wheel', { deltaY: 100 })) }}
              className="p-1 rounded transition-colors hover:bg-white/10 text-white/35">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
            </button>
          </div>
        </div>

        {/* Focus mode description */}
        {focusMode !== 'full' && (
          <div className={`px-4 py-1.5 border-b text-[10px] ${isDark ? 'bg-green-900/20 border-green-800/30 text-green-400' : 'bg-green-50/50 border-green-100 text-green-600'}`}>
            {FOCUS_MODE_DESCRIPTIONS[focusMode]}
            {focusCenterNode && (
              <span> 현재 중심: <strong>{focusCenterNode.label}</strong></span>
            )}
          </div>
        )}

        {/* Canvas */}
        {loading ? (
          <div className={`flex-1 flex items-center justify-center ${isDark ? 'bg-[#0d0d12]' : 'bg-paper-50/30'}`}>
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-green-500/30 border-t-green-500 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-paper-400">그래프 데이터를 불러오는 중...</p>
            </div>
          </div>
        ) : filteredNodes.length === 0 ? (
          <div className={`flex-1 flex items-center justify-center ${isDark ? 'bg-[#0d0d12]' : 'bg-paper-50/30'}`}>
            <div className="text-center">
              <p className="text-sm text-paper-400">표시할 노드가 없습니다</p>
              <button onClick={() => { setFilterTypes(new Set<NodeType>(['sermon', 'passage', 'theme', 'word', 'note', 'series'])); setSearchQuery('') }}
                className="text-xs text-green-600 hover:underline mt-2 inline-block">
                모든 필터 활성화
              </button>
            </div>
          </div>
        ) : viewMode === 'reading' ? (
          <ReadingView
            nodes={filteredNodes}
            edges={filteredEdges}
            onSelectNode={setSelectedNode}
            theme="light"
          />
        ) : (
          <GraphCanvas
            containerRef={containerRef}
            width={containerSize.width}
            height={containerSize.height}
            nodes={filteredNodes}
            edges={filteredEdges}
            selectedNodeId={selectedNode?.id || null}
            hoveredNodeId={hoveredNode}
            neighborIds={neighborIds}
            onSelectNode={setSelectedNode}
            onHoverNode={setHoveredNode}
            theme="light"
          />
        )}
      </div>

      {/* Right: Node Detail */}
      {selectedNode && (
        <NodeDetailPanel
          node={selectedNode}
          edges={filteredEdges}
          allNodes={filteredNodes}
          onClose={() => setSelectedNode(null)}
          onNavigate={(id) => {
            const n = filteredNodes.find(n => n.id === id)
            if (n) setSelectedNode(n)
          }}
          router={router}
          theme="light"
        />
      )}
    </div>
  )
}

/* ─── Reading View ─── */

const ReadingView = ({
  nodes, edges, onSelectNode, theme = 'dark',
}: {
  nodes: GraphNode[]
  edges: GraphEdge[]
  onSelectNode: (n: GraphNode | null) => void
  theme?: 'light' | 'dark'
}) => {
  const isDark = theme === 'dark'

  // Build narrative: group by sermon, show connected nodes
  const readingSections = useMemo(() => {
    const sermons = nodes.filter(n => n.type === 'sermon')
    const nodeById = new Map(nodes.map(n => [n.id, n]))
    const neighborMap = new Map<string, GraphNode[]>()
    edges.forEach(e => {
      if (!neighborMap.has(e.source)) neighborMap.set(e.source, [])
      if (!neighborMap.has(e.target)) neighborMap.set(e.target, [])
      const targetN = nodeById.get(e.target)
      const sourceN = nodeById.get(e.source)
      if (targetN) neighborMap.get(e.source)!.push(targetN)
      if (sourceN) neighborMap.get(e.target)!.push(sourceN)
    })

    // Sort sermons by createdAt if available
    const sortedSermons = [...sermons].sort((a, b) => {
      if (!a.createdAt) return 1
      if (!b.createdAt) return -1
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

    return sortedSermons.map(sermon => {
      const neighbors = neighborMap.get(sermon.id) || []
      const themes = neighbors.filter(n => n.type === 'theme')
      const notes = neighbors.filter(n => n.type === 'note')
      const series = neighbors.filter(n => n.type === 'series')
      const passages = neighbors.filter(n => n.type === 'passage')
      const words = neighbors.filter(n => n.type === 'word')

      return {
        sermon,
        themes, notes, series, passages, words,
        date: sermon.createdAt ? new Date(sermon.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' }) : '',
      }
    })
  }, [nodes, edges])

  // Cluster by theme for thematic reading
  const themeClusters = useMemo(() => {
    const themes = nodes.filter(n => n.type === 'theme')
    const nodeById = new Map(nodes.map(n => [n.id, n]))
    const sermonByTheme = new Map<string, GraphNode[]>()
    edges.forEach(e => {
      if (e.label !== '관련' && e.label !== '통찰') return
      const theme = nodeById.get(e.source)?.type === 'theme' ? nodeById.get(e.source) : nodeById.get(e.target)
      const other = theme === nodeById.get(e.source) ? nodeById.get(e.target) : nodeById.get(e.source)
      if (!theme || theme.type !== 'theme' || !other || other.type !== 'sermon') return
      if (!sermonByTheme.has(theme.id)) sermonByTheme.set(theme.id, [])
      sermonByTheme.get(theme.id)!.push(other)
    })
    return themes.map(t => ({
      theme: t,
      sermons: sermonByTheme.get(t.id) || [],
    })).filter(c => c.sermons.length > 0)
  }, [nodes, edges])

  return (
    <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-[#0d0d12]' : 'bg-paper-50/30'}`}>
      <div className="max-w-3xl mx-auto p-8 space-y-8">
        <div className={`text-xs ${isDark ? 'text-white/40' : 'text-paper-500'}`}>
          📖 강해 사상 읽기 — 총 {readingSections.length}개 설교 · {themeClusters.length}개 주제 클러스터
        </div>

        {/* Thematic clusters */}
        {themeClusters.length > 0 && (
          <section>
            <h2 className={`text-lg font-bold mb-4 ${isDark ? 'text-white' : 'text-paper-900'}`}>주제 흐름</h2>
            <div className="space-y-4">
              {themeClusters.map(({ theme, sermons }) => (
                <div key={theme.id} className={`p-4 rounded-xl border ${isDark ? 'bg-[#1a1a28]/50 border-white/5' : 'bg-white border-paper-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: NODE_COLORS.theme }} />
                    <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-paper-900'}`}>{theme.label}</h3>
                    <span className={`text-[10px] ${isDark ? 'text-white/30' : 'text-paper-400'}`}>{sermons.length}개 설교</span>
                  </div>
                  <div className="space-y-1.5 ml-4">
                    {sermons.map(s => (
                      <button key={s.id} onClick={() => onSelectNode(s)}
                        className={`block text-xs text-left ${isDark ? 'text-white/60 hover:text-green-400' : 'text-paper-600 hover:text-green-700'} transition-colors`}>
                        → {s.label}
                        {s.subtitle && <span className={`ml-2 text-[10px] ${isDark ? 'text-white/30' : 'text-paper-400'}`}>({s.subtitle})</span>}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Sermon-by-sermon narrative */}
        <section>
          <h2 className={`text-lg font-bold mb-4 ${isDark ? 'text-white' : 'text-paper-900'}`}>설교별 흐름</h2>
          <div className="space-y-6">
            {readingSections.map(({ sermon, themes, notes, series, passages, words, date }) => (
              <article key={sermon.id} className={`p-5 rounded-xl border ${isDark ? 'bg-[#1a1a28]/50 border-white/5' : 'bg-white border-paper-200'}`}>
                <header className="mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: NODE_COLORS.sermon }} />
                    <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-paper-900'}`}>{sermon.label}</h3>
                  </div>
                  <div className={`text-[10px] ml-4 ${isDark ? 'text-white/30' : 'text-paper-400'}`}>
                    {date && <span>{date}</span>}
                    {passages[0] && <span className="ml-2">· {passages[0].label}</span>}
                  </div>
                  {sermon.detail && (
                    <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-white/50' : 'text-paper-600'}`}>
                      &ldquo;{sermon.detail}&rdquo;
                    </p>
                  )}
                </header>

                {themes.length > 0 && (
                  <div className="mb-2">
                    <span className={`text-[10px] font-bold ${isDark ? 'text-white/30' : 'text-paper-400'}`}>주제 · </span>
                    {themes.map(t => (
                      <button key={t.id} onClick={() => onSelectNode(t)}
                        className={`text-[10px] px-2 py-0.5 rounded-full mr-1 ${isDark ? 'bg-violet-500/10 text-violet-300 hover:bg-violet-500/20' : 'bg-violet-50 text-violet-700 hover:bg-violet-100'} transition-colors`}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}

                {series.length > 0 && (
                  <div className="mb-2">
                    <span className={`text-[10px] font-bold ${isDark ? 'text-white/30' : 'text-paper-400'}`}>시리즈 · </span>
                    {series.map(s => (
                      <button key={s.id} onClick={() => onSelectNode(s)}
                        className={`text-[10px] px-2 py-0.5 rounded-full mr-1 ${isDark ? 'bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20' : 'bg-cyan-50 text-cyan-700 hover:bg-cyan-100'} transition-colors`}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}

                {words.length > 0 && (
                  <div className="mb-2">
                    <span className={`text-[10px] font-bold ${isDark ? 'text-white/30' : 'text-paper-400'}`}>원어 · </span>
                    {words.slice(0, 5).map(w => (
                      <button key={w.id} onClick={() => onSelectNode(w)}
                        className={`text-[10px] px-2 py-0.5 rounded-full mr-1 ${isDark ? 'bg-blue-500/10 text-blue-300 hover:bg-blue-500/20' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'} transition-colors`}>
                        {w.label}
                      </button>
                    ))}
                  </div>
                )}

                {notes.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <span className={`text-[10px] font-bold block mb-2 ${isDark ? 'text-white/30' : 'text-paper-400'}`}>📝 통찰 노트 ({notes.length}개)</span>
                    <div className="space-y-2">
                      {notes.map(n => (
                        <button key={n.id} onClick={() => onSelectNode(n)}
                          className={`block w-full text-left p-2 rounded-lg text-[11px] ${isDark ? 'bg-rose-500/5 hover:bg-rose-500/10 text-rose-200' : 'bg-rose-50/50 hover:bg-rose-50 text-rose-800'} transition-colors`}>
                          <div className="font-medium">{n.label}</div>
                          {n.subtitle && <div className={`text-[10px] mt-0.5 ${isDark ? 'text-rose-300/60' : 'text-rose-600/60'}`}>{n.subtitle}</div>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {readingSections.length === 0 && themeClusters.length === 0 && (
          <div className="text-center py-16">
            <p className={`text-sm ${isDark ? 'text-white/40' : 'text-paper-500'}`}>아직 연결된 데이터가 없습니다</p>
            <p className={`text-xs mt-2 ${isDark ? 'text-white/25' : 'text-paper-400'}`}>설교와 노트를 만들면 자동으로 서사가 생성됩니다</p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Graph Canvas ─── */

interface SimState {
  id: string
  x: number; y: number
  vx: number; vy: number
  pinned: boolean
}

const GraphCanvas = ({
  containerRef, width, height, nodes, edges, selectedNodeId, hoveredNodeId, neighborIds,
  onSelectNode, onHoverNode, theme = 'dark',
}: {
  containerRef: React.RefObject<HTMLDivElement>
  width: number; height: number
  nodes: GraphNode[]; edges: GraphEdge[]
  selectedNodeId: string | null; hoveredNodeId: string | null
  neighborIds: Set<string>
  onSelectNode: (n: GraphNode | null) => void
  onHoverNode: (id: string | null) => void
  theme?: 'light' | 'dark'
}) => {
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({})
  const simRef = useRef<Map<string, SimState>>(new Map())
  const prevNodeIds = useRef<string>('')
  const [viewTransform, setViewTransform] = useState({ x: 0, y: 0, scale: 1 })
  const svgRef = useRef<SVGSVGElement>(null)
  const dragState = useRef<{ type: 'node' | 'pan' | null; nodeId?: string; startX: number; startY: number; origX?: number; origY?: number } | null>(null)
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null)
  // Obsidian-style Graph Display & Physics Controls
  const [showSettings, setShowSettings] = useState(false)
  const [nodeScale, setNodeScale] = useState(1)
  const [repelStrength, setRepelStrength] = useState(2600)
  const [linkDistance, setLinkDistance] = useState(125)
  const [showAllLabels, setShowAllLabels] = useState(false)
  const repelRef = useRef(repelStrength)
  repelRef.current = repelStrength
  const linkDistRef = useRef(linkDistance)
  linkDistRef.current = linkDistance

  const nodeIds = nodes.map(n => n.id).sort().join(',')

  // Refs for mutable values used in continuous rAF loop
  const nodesRef = useRef(nodes)
  nodesRef.current = nodes
  const edgesRef = useRef(edges)
  edgesRef.current = edges
  const widthRef = useRef(width)
  widthRef.current = width
  const heightRef = useRef(height)
  heightRef.current = height
  const alphaRef = useRef(0.6)
  const rafRef = useRef<number>(0)

  // Initialize positions when nodes change (fixed coordinate space: 1200x800)
  // Pre-settle synchronously in type-based concentric rings so there is no initial explosion
  useEffect(() => {
    if (nodes.length === 0) return
    if (prevNodeIds.current === nodeIds) return
    prevNodeIds.current = nodeIds

    const centerX = 600
    const centerY = 400
    const ringRadiusByType: Record<string, number> = {
      series: 110,
      sermon: 190,
      theme: 260,
      passage: 290,
      word: 350,
      note: 370,
    }
    const existing = simRef.current
    const map = new Map<string, SimState>()

    nodes.forEach((node, i) => {
      const prev = existing.get(node.id)
      const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2
      const r = ringRadiusByType[node.type] ?? 260
      map.set(node.id, prev ? { ...prev, pinned: false } : {
        id: node.id,
        x: centerX + r * Math.cos(angle),
        y: centerY + r * Math.sin(angle),
        vx: 0, vy: 0,
        pinned: false,
      })
    })

    // Run 90 synchronous relaxation ticks with collision avoidance so graph opens already settled
    const entries = Array.from(map.values())
    for (let step = 0; step < 90; step++) {
      const alpha = Math.pow(0.97, step)
      entries.forEach(e => { e.vx *= 0.6; e.vy *= 0.6 })
      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          const a = entries[i], b = entries[j]
          const dx = a.x - b.x, dy = a.y - b.y
          const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 12)
          const repulsion = (2800 / (dist * dist)) * alpha
          const minDist = 46
          const collision = dist < minDist ? ((minDist - dist) / dist) * 0.45 : 0
          const fx = (dx / dist) * repulsion + dx * collision
          const fy = (dy / dist) * repulsion + dy * collision
          a.vx += fx; a.vy += fy
          b.vx -= fx; b.vy -= fy
        }
      }
      edges.forEach(edge => {
        const s = map.get(edge.source), t = map.get(edge.target)
        if (!s || !t) return
        const dx = s.x - t.x, dy = s.y - t.y
        const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 12)
        const force = (dist - 140) * 0.01 * alpha * edge.weight
        const fx = (dx / dist) * force, fy = (dy / dist) * force
        s.vx -= fx; s.vy -= fy
        t.vx += fx; t.vy += fy
      })
      entries.forEach(e => {
        e.vx += (centerX - e.x) * 0.005 * alpha
        e.vy += (centerY - e.y) * 0.005 * alpha
        e.x += e.vx
        e.y += e.vy
      })
    }

    simRef.current = map
    const initial: Record<string, { x: number; y: number }> = {}
    nodes.forEach(n => {
      const s = map.get(n.id)
      if (s) initial[n.id] = { x: s.x, y: s.y }
    })
    setPositions(initial)
    alphaRef.current = 0.05
  }, [nodeIds, nodes, edges])

  // Continuous rAF simulation — pauses when not visible
  useEffect(() => {
    const ALPHA_DECAY = 0.98
    const ALPHA_AT_REST = 0.001
    let frameCount = 0
    let visible = true

    function tick() {
      if (!visible) { rafRef.current = requestAnimationFrame(tick); return }
      frameCount++
      const currentMap = simRef.current
      if (currentMap.size === 0) {
        rafRef.current = requestAnimationFrame(tick)
        return
      }

      const alpha = alphaRef.current
      const entries = Array.from(currentMap.values())
      const cX = 600
      const cY = 400

      if (alpha > ALPHA_AT_REST) {
        entries.forEach(e => { e.vx *= 0.6; e.vy *= 0.6 })

        const REPULSION = repelRef.current
        const ATTRACTION = 0.01
        const IDEAL_LENGTH = linkDistRef.current
        const GRAVITY = 0.005

        for (let i = 0; i < entries.length; i++) {
          for (let j = i + 1; j < entries.length; j++) {
            const a = entries[i], b = entries[j]
            if (a.pinned && b.pinned) continue
            const dx = a.x - b.x, dy = a.y - b.y
            const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 10)
            const force = REPULSION / (dist * dist) * alpha
            const fx = (dx / dist) * force, fy = (dy / dist) * force
            if (!a.pinned) { a.vx += fx; a.vy += fy }
            if (!b.pinned) { b.vx -= fx; b.vy -= fy }
          }
        }

        const currentEdges = edgesRef.current
        currentEdges.forEach(edge => {
          const s = currentMap.get(edge.source), t = currentMap.get(edge.target)
          if (!s || !t || (s.pinned && t.pinned)) return
          const dx = s.x - t.x, dy = s.y - t.y
          const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 10)
          const force = (dist - IDEAL_LENGTH) * ATTRACTION * alpha * edge.weight
          const fx = (dx / dist) * force, fy = (dy / dist) * force
          if (!s.pinned) { s.vx -= fx; s.vy -= fy }
          if (!t.pinned) { t.vx += fx; t.vy += fy }
        })

        entries.forEach(e => {
          if (!e.pinned) {
            e.vx += (cX - e.x) * GRAVITY * alpha
            e.vy += (cY - e.y) * GRAVITY * alpha
          }
        })

        entries.forEach(e => {
          if (!e.pinned) { e.x += e.vx; e.y += e.vy }
        })

        alphaRef.current *= ALPHA_DECAY
        if (frameCount % 2 === 0) {
          const next: Record<string, { x: number; y: number }> = {}
          currentMap.forEach((v, k) => { next[k] = { x: v.x, y: v.y } })
          setPositions(next)
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    }, { threshold: 0.1 })

    if (svgRef.current) observer.observe(svgRef.current)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      observer.disconnect()
    }
  }, [])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const target = e.target as SVGElement
    const nodeGroup = target.closest('[data-node-id]') as SVGElement | null
    if (nodeGroup) {
      const id = nodeGroup.getAttribute('data-node-id')!
      const s = simRef.current.get(id)
      if (s) {
        dragState.current = { type: 'node', nodeId: id, startX: e.clientX, startY: e.clientY, origX: s.x, origY: s.y }
        s.pinned = true
        // Wake up physics gently — connected nodes follow smoothly
        alphaRef.current = Math.max(alphaRef.current, 0.8)
        // Reheat connected nodes' velocities slightly so they respond
        const connected = new Set<string>()
        edgesRef.current.forEach(edge => {
          if (edge.source === id) connected.add(edge.target)
          if (edge.target === id) connected.add(edge.source)
        })
        connected.forEach(cid => {
          const c = simRef.current.get(cid)
          if (c && !c.pinned) {
            c.vx += (Math.random() - 0.5) * 2
            c.vy += (Math.random() - 0.5) * 2
          }
        })
      }
      return
    }
    dragState.current = { type: 'pan', startX: e.clientX, startY: e.clientY }
    onSelectNode(null)
  }, [onSelectNode])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const d = dragState.current
    if (!d) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY

    if (d.type === 'node' && d.nodeId && d.origX !== undefined && d.origY !== undefined) {
      const s = simRef.current.get(d.nodeId)
      if (s) {
        s.x = d.origX + dx / viewTransform.scale
        s.y = d.origY + dy / viewTransform.scale
        setPositions(prev => ({ ...prev, [s.id]: { x: s.x, y: s.y } }))
      }
    } else if (d.type === 'pan') {
      setViewTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }))
      dragState.current = { ...d, startX: e.clientX, startY: e.clientY }
    }
  }, [viewTransform.scale])

  const handleMouseUp = useCallback(() => {
    if (dragState.current?.type === 'node' && dragState.current.nodeId) {
      const s = simRef.current.get(dragState.current.nodeId)
      if (s) s.pinned = false
    }
    dragState.current = null
  }, [])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const factor = e.deltaY > 0 ? 0.9 : 1.1
    setViewTransform(prev => ({ ...prev, scale: Math.max(0.2, Math.min(5, prev.scale * factor)) }))
  }, [])

  const handleNodeClick = useCallback((node: GraphNode) => {
    onSelectNode(node)
  }, [onSelectNode])

  const resetView = () => setViewTransform({ x: 0, y: 0, scale: 1 })

  // Obsidian-style focus: gentle 0.25 fade (no harsh 0.04 strobing), no size jumping
  const activeFocusId = hoveredNodeId || selectedNodeId
  const activeNeighborSet = useMemo(() => {
    if (!activeFocusId) return new Set<string>()
    const set = new Set<string>()
    edges.forEach(edge => {
      if (edge.source === activeFocusId) set.add(edge.target)
      if (edge.target === activeFocusId) set.add(edge.source)
    })
    return set
  }, [activeFocusId, edges])

  const edgeOpacity = (edge: GraphEdge) => {
    if (hoveredEdge === `${edge.source}-${edge.target}`) return 1
    if (activeFocusId) {
      const isConnected = edge.source === activeFocusId || edge.target === activeFocusId
      return isConnected ? 0.92 : 0.2
    }
    return isDark ? 0.28 : 0.6
  }

  const nodeOpacity = (nodeId: string) => {
    if (!activeFocusId) return 1
    if (nodeId === activeFocusId) return 1
    return activeNeighborSet.has(nodeId) ? 1 : 0.28
  }

  const nodeRadius = (node: GraphNode) => {
    const conn = node.connectionCount || 1
    const base = Math.max(4.5, Math.min(11, 4.2 + conn * 0.75)) * nodeScale
    if (node.id === selectedNodeId) return base * 1.15
    return base
  }

  const isDark = theme === 'dark'
  const bgClass = isDark ? 'bg-[#0B0D14]' : 'bg-[#FAF9F6]'
  const edgeColor = isDark ? '#374151' : '#D5CFC3'
  const edgeHighlight = isDark ? '#34D399' : '#2F483B'
  const EDITORIAL_NODE_COLORS: Record<string, string> = {
    sermon: '#2F483B',
    passage: '#B45309',
    theme: '#625680',
    word: '#24407A',
    note: '#B44332',
    series: '#0F766E',
  }
  const nodeFill = (node: GraphNode) => {
    if (!isDark) return EDITORIAL_NODE_COLORS[node.type] || '#2F483B'
    return NODE_COLORS[node.type] || '#A78BFA'
  }

  return (
    <div ref={containerRef} className={`flex-1 overflow-hidden ${bgClass} relative`}>
      {/* Obsidian dot grid background */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <pattern id={`dotGrid-${theme}`} x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.75" fill={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'} />
          </pattern>
        </defs>
      </svg>
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='24' height='24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='1' cy='1' r='0.75' fill='${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'}'/%3E%3C/svg%3E")` }} />
      <svg ref={svgRef} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet"
        className="w-full h-full cursor-grab active:cursor-grabbing relative z-10"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <defs>
          <filter id={`obsidianGlow-${theme}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`obsidianNeonGlow-${theme}`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComponentTransfer in="blur" result="glow">
              <feFuncA type="linear" slope="0.8" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`paperShadow-${theme}`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#161614" floodOpacity="0.14" />
          </filter>
        </defs>
        <g transform={`translate(${viewTransform.x}, ${viewTransform.y}) scale(${viewTransform.scale})`}>
          {/* Obsidian Crisp Filament Edges */}
          {edges.map(edge => {
            const s = positions[edge.source], t = positions[edge.target]
            if (!s || !t) return null
            const edgeKey = `${edge.source}-${edge.target}`
            const isHighlighted = hoveredEdge === edgeKey
            const isConnected = activeFocusId && (edge.source === activeFocusId || edge.target === activeFocusId)
            const strokeColor = isConnected || isHighlighted ? edgeHighlight : edgeColor
            const strokeWidth = isConnected ? 1.6 : (isHighlighted ? 1.5 : 0.9)
            const op = edgeOpacity(edge)

            return (
              <g key={edgeKey}>
                <line
                  x1={s.x} y1={s.y} x2={t.x} y2={t.y}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={edge.type === 'reference' ? '3,3' : undefined}
                  opacity={op}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredEdge(edgeKey)}
                  onMouseLeave={() => setHoveredEdge(null)}
                />
                {(isHighlighted || (isConnected && edge.label)) && op > 0.3 && (
                  <text
                    x={(s.x + t.x) / 2}
                    y={(s.y + t.y) / 2 - 4}
                    textAnchor="middle"
                    fill={isDark ? '#E5E7EB' : '#2F483B'}
                    fontSize={8.5}
                    stroke={isDark ? '#0B0D14' : '#FAF9F6'}
                    strokeWidth={3}
                    paintOrder="stroke"
                    className="pointer-events-none select-none font-semibold"
                    style={{ fontFamily: 'var(--font-noto-sans-kr), Pretendard, sans-serif' }}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            )
          })}

          {/* Obsidian Nodes & Centered Bottom Labels */}
          {nodes.map(node => {
            const pos = positions[node.id]
            if (!pos) return null
            const r = nodeRadius(node)
            const isSelected = node.id === selectedNodeId
            const isFocused = node.id === activeFocusId
            const isNeighbor = activeNeighborSet.has(node.id)
            const opacity = nodeOpacity(node.id)
            const fill = nodeFill(node)
            const showLabel = showAllLabels || isFocused || isNeighbor || viewTransform.scale >= 0.9 || (node.connectionCount || 0) >= 2

            return (
              <g key={node.id} data-node-id={node.id}
                onClick={() => handleNodeClick(node)}
                onMouseEnter={() => onHoverNode(node.id)}
                onMouseLeave={() => onHoverNode(null)}
                style={{ cursor: 'pointer' }}
                opacity={opacity}
              >
                {/* Selected outer ring */}
                {isSelected && (
                  <circle cx={pos.x} cy={pos.y} r={r + 4} fill="none"
                    stroke={fill} strokeWidth={1.5} opacity={0.8} />
                )}

                {/* Obsidian Solid Circle Node */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill={fill}
                  stroke={isFocused ? '#161614' : (isDark ? 'rgba(255,255,255,0.2)' : '#FAF9F6')}
                  strokeWidth={isFocused ? 2 : 1.25}
                />

                {/* Obsidian Centered Label Below Node */}
                {showLabel && (
                  <text
                    x={pos.x}
                    y={pos.y + r + 13}
                    textAnchor="middle"
                    fill={isDark ? (isFocused ? '#FFFFFF' : '#D1D5DB') : (isFocused ? '#161614' : '#57534E')}
                    stroke={isDark ? '#0B0D14' : '#FAF9F6'}
                    strokeWidth={3.5}
                    paintOrder="stroke"
                    fontSize={isFocused ? 11 : 9.5}
                    fontWeight={isFocused ? 700 : 500}
                    className="pointer-events-none select-none"
                    style={{ fontFamily: 'var(--font-noto-sans-kr), Pretendard, sans-serif' }}
                  >
                    {node.label}
                  </text>
                )}

                {/* Subtitle on focused node */}
                {isFocused && node.subtitle && (
                  <text
                    x={pos.x}
                    y={pos.y + r + 25}
                    textAnchor="middle"
                    fill={isDark ? '#9CA3AF' : '#8C877E'}
                    stroke={isDark ? '#0B0D14' : '#FAF9F6'}
                    strokeWidth={3}
                    paintOrder="stroke"
                    fontSize={8.5}
                    className="pointer-events-none select-none"
                    style={{ fontFamily: 'var(--font-noto-sans-kr), Pretendard, sans-serif' }}
                  >
                    {node.subtitle}
                  </text>
                )}
              </g>
            )
          })}
        </g>
      </svg>

      {/* Top-Right Obsidian Graph Settings Panel */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-2">
        <button
          onClick={() => setShowSettings(v => !v)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11.5px] font-medium shadow-sm transition-colors ${
            showSettings
              ? 'bg-[#161614] border-[#161614] text-white'
              : 'bg-white border-[#E6E2D9] text-[#57534E] hover:text-[#161614]'
          }`}
          title="그래프 표시 및 물리 설정"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          <span>그래프 설정</span>
        </button>

        {showSettings && (
          <div className="w-60 bg-white border border-[#E6E2D9] rounded-md shadow-lg p-4 space-y-3.5 text-[#161614]">
            <div className="flex items-center justify-between pb-2 border-b border-[#EFECE5]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8C877E]">표시 · 물리 설정</span>
              <button
                onClick={() => {
                  setNodeScale(1)
                  setRepelStrength(2600)
                  setLinkDistance(125)
                  setShowAllLabels(false)
                  alphaRef.current = 0.8
                }}
                className="text-[11px] text-[#2F483B] hover:underline font-medium"
              >
                기본값
              </button>
            </div>

            <label className="flex items-center justify-between text-[12px] cursor-pointer">
              <span className="text-[#57534E] font-medium">모든 라벨 표시</span>
              <input
                type="checkbox"
                checked={showAllLabels}
                onChange={e => setShowAllLabels(e.target.checked)}
                className="accent-[#2F483B]"
              />
            </label>

            <div className="space-y-1">
              <div className="flex justify-between text-[11.5px]">
                <span className="text-[#57534E]">노드 크기</span>
                <span className="text-[#8C877E] tabular-nums">{nodeScale.toFixed(1)}x</span>
              </div>
              <input
                type="range" min="0.7" max="1.6" step="0.1"
                value={nodeScale}
                onChange={e => setNodeScale(parseFloat(e.target.value))}
                className="w-full accent-[#2F483B]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11.5px]">
                <span className="text-[#57534E]">반발력 (간격)</span>
                <span className="text-[#8C877E] tabular-nums">{repelStrength}</span>
              </div>
              <input
                type="range" min="1200" max="5000" step="200"
                value={repelStrength}
                onChange={e => { setRepelStrength(parseInt(e.target.value, 10)); alphaRef.current = 0.6 }}
                className="w-full accent-[#2F483B]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11.5px]">
                <span className="text-[#57534E]">연결선 거리</span>
                <span className="text-[#8C877E] tabular-nums">{linkDistance}px</span>
              </div>
              <input
                type="range" min="70" max="220" step="10"
                value={linkDistance}
                onChange={e => { setLinkDistance(parseInt(e.target.value, 10)); alphaRef.current = 0.6 }}
                className="w-full accent-[#2F483B]"
              />
            </div>

            <button
              onClick={() => { alphaRef.current = 0.9 }}
              className="w-full py-1.5 rounded bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#E6E2D9] text-[12px] font-medium text-[#161614] transition-colors"
            >
              물리 배치 다시 정렬
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1.5 z-20 bg-white border border-[#E6E2D9] rounded-md p-1 shadow-sm">
        <button
          onClick={() => setViewTransform(prev => ({ ...prev, scale: Math.min(5, prev.scale * 1.15) }))}
          className="px-2 py-1 text-xs font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] rounded transition-colors"
          title="확대"
        >
          +
        </button>
        <button
          onClick={() => setViewTransform(prev => ({ ...prev, scale: Math.max(0.2, prev.scale * 0.85) }))}
          className="px-2 py-1 text-xs font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] rounded transition-colors"
          title="축소"
        >
          −
        </button>
        <div className="w-px h-4 bg-[#E6E2D9]" />
        <button
          onClick={resetView}
          className="text-[11.5px] font-medium px-2.5 py-1 rounded text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] transition-colors"
        >
          화면 맞춤
        </button>
      </div>
    </div>
  )
}

/* ─── Node Detail Panel ─── */

function NodeDetailPanel({ node, edges, allNodes, onClose, onNavigate, router, theme = 'dark' }: {
  node: GraphNode; edges: GraphEdge[]; allNodes: GraphNode[]
  onClose: () => void; onNavigate: (id: string) => void; router: ReturnType<typeof useRouter>
  theme?: 'light' | 'dark'
}) {
  const isDark = theme === 'dark'
  const textPrimary = isDark ? '#e0e0e8' : '#1f2937'
  const textSecondary = isDark ? '#8888a0' : '#6b7280'
  const textMuted = isDark ? '#555566' : '#9ca3af'
  const cardBg = isDark ? 'bg-[#1a1a28]' : 'bg-paper-50'
  const cardBorder = isDark ? 'border-white/5' : 'border-paper-200'
  const btnBg = isDark ? 'bg-green-700 hover:bg-green-600' : 'bg-green-500 hover:bg-green-600'
  const { sources, targets } = getNodeConnections(node.id, edges)

  const connectedEdges = [...sources, ...targets]
  const connectedNodeIds = Array.from(new Set(connectedEdges.map(e => e.source === node.id ? e.target : e.source)))

  const nodeMap = useMemo(() => {
    const m = new Map<string, GraphNode>()
    allNodes.forEach(n => m.set(n.id, n))
    return m
  }, [allNodes])

  const connectedNodes = connectedNodeIds.map(id => {
    const n = nodeMap.get(id)
    const edge = connectedEdges.find(e => (e.source === node.id && e.target === id) || (e.target === node.id && e.source === id))
    return { node: n, edge }
  }).filter(c => c.node)

  const grouped = useMemo(() => {
    const groups: Record<string, typeof connectedNodes> = {}
    connectedNodes.forEach(c => {
      const type = c.node!.type
      if (!groups[type]) groups[type] = []
      groups[type].push(c)
    })
    return groups
  }, [connectedNodes])

  const suggestions = useMemo(() => {
    const all = getSuggestedConnections(allNodes, edges)
    return all.filter(s => s.source.id === node.id || s.target.id === node.id)
  }, [allNodes, edges, node.id])

  const [showExplanations, setShowExplanations] = useState(false)

  return (
    <aside className={`w-80 shrink-0 border-l flex flex-col overflow-y-auto scrollbar-thin ${isDark ? 'border-white/5 bg-[#111118]' : 'border-paper-200 bg-white'}`}>
      <div className={`flex items-center justify-between px-4 py-3 border-b ${isDark ? 'border-white/5' : 'border-paper-200'}`}>
        <span className={`text-[10px] font-semibold uppercase tracking-widest ${isDark ? 'text-white/30' : 'text-paper-400'}`}>노드 상세</span>
        <button onClick={onClose} className={`${isDark ? 'text-white/30 hover:text-white/50' : 'text-paper-400 hover:text-paper-600'} transition-colors p-1`}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Type badge + title */}
        <div>
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${NODE_COLORS_BG[node.type]} ${isDark ? 'text-white/80' : 'text-white'} inline-block`}>
            {NODE_LABELS[node.type]}
          </span>
          <h3 className={`text-base font-bold mt-2 font-serif ${isDark ? 'text-white/80' : 'text-paper-800'}`}>{node.label}</h3>
          <p className={`text-xs mt-0.5 ${textSecondary}`}>{node.subtitle}</p>
        </div>

        {/* Detail */}
        <div className={`${cardBg} rounded-lg border ${cardBorder} p-3`}>
          <p className={`text-xs leading-relaxed ${textSecondary}`}>{node.detail}</p>
        </div>

        {/* Connections with explanations */}
        <div>
          <AppSectionHeader
            title="연결"
            count={connectedNodes.length}
            action={connectedNodes.length > 0 ? (
              <button onClick={() => setShowExplanations(!showExplanations)}
                className="text-[10px] text-green-600 hover:text-green-700 transition-colors">
                {showExplanations ? '간략히' : '설명 보기'}
              </button>
            ) : undefined}
          />
          <div className="space-y-2">
            {Object.entries(grouped).map(([type, items]) => (
              <div key={type}>
                <div className={`text-[10px] mb-1 ${textMuted}`}>{NODE_LABELS[type as NodeType]} ({items.length})</div>
                {items.map(({ node: n, edge }) => n && (
                  <button key={n.id} onClick={() => onNavigate(n.id)}
                    className={`w-full text-left ${cardBg} rounded-lg border ${cardBorder} p-2.5 mb-1 ${isDark ? 'hover:border-green-700' : 'hover:border-green-300'} transition-colors group`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${NODE_COLORS_BG[n.type]}`} />
                      <span className={`text-xs font-medium group-hover:text-green-600 transition-colors ${isDark ? 'text-white/70' : 'text-paper-700'}`}>{n.label}</span>
                      <span className={`text-[9px] ml-auto ${textMuted}`}>{edge?.label || ''}</span>
                    </div>
                    {showExplanations && edge && (
                      <div className="flex items-center gap-1.5 mt-1.5 ml-4">
                        <svg className={`w-3 h-3 shrink-0 ${isDark ? 'text-green-500' : 'text-green-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className={`text-[10px] leading-tight ${textMuted}`}>{getExplanation(node, n, edge)}</span>
                      </div>
                    )}
                    <p className={`text-[10px] mt-0.5 ml-4 ${textMuted}`}>{n.subtitle}</p>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Suggested Connections */}
        {suggestions.length > 0 && (
          <div className="border-t border-paper-200 pt-4">
            <AppSectionHeader
              title="발견한 연결"
              count={suggestions.length}
              action={
                <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              }
            />
            <p className={`text-[10px] mb-2 leading-relaxed ${textMuted}`}>
              이 노드와 공통 이웃을 공유하지만 아직 직접 연결되지 않은 노드입니다.
            </p>
            <div className="space-y-1.5">
              {suggestions.map((s, i) => {
                const other = s.source.id === node.id ? s.target : s.source
                const shared = s.sharedNeighbors.map(id => nodeMap.get(id)?.label).filter(Boolean)
                return (
                  <button key={`suggest-${i}`} onClick={() => onNavigate(other.id)}
                    className={`w-full text-left rounded-lg border p-2.5 transition-colors group ${isDark ? 'bg-amber-900/10 border-amber-800/20 hover:border-amber-700/40' : 'bg-amber-50/50 border-amber-200 hover:border-amber-300'}`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${NODE_COLORS_BG[other.type]}`} />
                      <span className={`text-xs font-medium transition-colors ${isDark ? 'text-white/70 group-hover:text-amber-400' : 'text-paper-700 group-hover:text-amber-700'}`}>{other.label}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 ml-4">
                      <span className={`text-[9px] ${textMuted}`}>공통:</span>
                      <span className={`text-[9px] ${textSecondary}`}>{shared.join(', ')}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer: actions */}
      {(node.type === 'sermon' || node.type === 'passage' || node.type === 'series' || node.type === 'note') && (
        <div className={`mt-auto p-4 border-t ${isDark ? 'border-white/5' : 'border-paper-200'} space-y-1.5`}>
          {node.type === 'sermon' && (
            <button onClick={() => {
              const id = node.id.replace('sermon-', '')
              router.push(`/advanced/projects/${id}`)
            }}
              className={`w-full ${btnBg} text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors`}>
              프로젝트 열기
            </button>
          )}
          {node.type === 'passage' && (
            <button onClick={() => router.push('/advanced/bible')}
              className={`w-full ${btnBg} text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors`}>
              본문 연구 보기
            </button>
          )}
          {node.type === 'series' && (
            <button onClick={() => {
              const id = node.id.replace('series-', '')
              router.push(`/advanced/series/${id}`)
            }}
              className={`w-full ${btnBg} text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors`}>
              시리즈 보기
            </button>
          )}
          {node.type === 'note' && (
            <button onClick={() => router.push('/advanced/notes')}
              className={`w-full ${btnBg} text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors`}>
              노트 보기
            </button>
          )}
          {node.type !== 'note' && (
            <button onClick={() => router.push('/advanced/notes')}
              className={`w-full text-xs ${isDark ? 'border-white/10 text-white/40 hover:border-green-700 hover:text-green-400' : 'border-paper-200 text-paper-500 hover:border-green-300 hover:text-green-600'} py-1.5 rounded-md transition-colors`}>
              관련 노트 보기
            </button>
          )}
        </div>
      )}
    </aside>
  )
}
