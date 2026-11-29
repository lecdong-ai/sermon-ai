'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  forceSimulation, forceManyBody, forceLink, forceCenter, forceCollide,
  type Simulation,
} from 'd3-force'
import { getCustomProjects } from '@/lib/advanced/customProjects'
import { readProjectCore } from '@/lib/advanced/projectStorage'

interface GraphNode {
  id: string
  label: string
  type: string
  subtitle?: string
  detail?: string
  size?: number
  updatedAt?: string
  sermonCount?: number
}

interface GraphEdge {
  source: string
  target: string
  label?: string
  weight?: number
}

interface SimNode {
  id: string
  label: string
  type: string
  subtitle: string
  updatedAt: string
  refValue: string
  r: number
  recency: number
  conns: number
  x: number
  y: number
  vx?: number
  vy?: number
  fx?: number | null
  fy?: number | null
}

// ─── Editorial Archive Knowledge Graph Color Palette ───
const TYPE_COLOR: Record<string, string> = {
  sermon: '#2F483B',  // Forest Sage (설교)
  passage: '#B45309', // Warm Amber (본문)
  theme: '#6D28D9',   // Deep Plum (주제)
  word: '#0369A1',    // Classic Slate Blue (원어)
  note: '#BE123C',    // Burgundy Rose (통찰)
  series: '#4338CA',  // Editorial Indigo (시리즈)
}

const TYPE_LABEL: Record<string, string> = {
  sermon: '설교',
  passage: '본문',
  theme: '주제',
  word: '원어',
  note: '통찰',
  series: '시리즈',
}

interface MinistryConstellationProps {
  onSelectNode?: (searchTerm: string) => void
  height?: number
}

export default function MinistryConstellation({ onSelectNode, height = 420 }: MinistryConstellationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const simRef = useRef<Simulation<SimNode, undefined> | null>(null)
  const nodesRef = useRef<SimNode[]>([])
  const edgesRef = useRef<{ source: string; target: string; weight: number }[]>([])
  const nodeMapRef = useRef<Map<string, SimNode>>(new Map())
  const animRef = useRef<number>(0)
  const sizeRef = useRef({ w: 800, h: height })
  const dragNodeRef = useRef<SimNode | null>(null)

  const [allNodes, setAllNodes] = useState<GraphNode[]>([])
  const [allEdges, setAllEdges] = useState<GraphEdge[]>([])
  const [loading, setLoading] = useState(true)
  const [size, setSize] = useState({ w: 800, h: height })
  const [, setTick] = useState(0)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; node: SimNode } | null>(null)

  // Time scrub: 0 = oldest, 100 = today
  const [timePos, setTimePos] = useState(100)
  const dateRange = useMemo(() => {
    if (allNodes.length === 0) return null
    const dates = allNodes.map((n) => new Date(n.updatedAt || 0).getTime()).filter((d) => d > 0)
    if (dates.length === 0) return null
    return { min: Math.min(...dates), max: Math.max(...dates) }
  }, [allNodes])

  // Resize observer
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        sizeRef.current = { w: rect.width, h: rect.height }
        setSize({ w: rect.width, h: rect.height })
      }
    })
    ro.observe(el)
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      sizeRef.current = { w: rect.width, h: rect.height }
      setSize({ w: rect.width, h: rect.height })
    }
    return () => ro.disconnect()
  }, [])

  // Fetch graph data
  useEffect(() => {
    const ac = new AbortController()
    setLoading(true)
    Promise.all([
      fetch('/api/graph', { signal: ac.signal }).then(r => r.json()).catch(() => ({ success: false })),
      Promise.resolve(getCustomProjects()),
      fetch('/api/insights?limit=200', { signal: ac.signal }).then(r => r.json()).catch(() => ({ success: false, data: [] })),
    ]).then(([json, customProjects, insightsJson]) => {
      const nodesMap = new Map<string, GraphNode>()
      const edgesMap = new Map<string, GraphEdge>()

      const addNode = (n: GraphNode) => { if (!nodesMap.has(n.id)) nodesMap.set(n.id, n) }
      const addEdge = (source: string, target: string, label: string, weight = 1) => {
        const key = `${source}::${target}`
        const rev = `${target}::${source}`
        if (!edgesMap.has(key) && !edgesMap.has(rev)) {
          edgesMap.set(key, { source, target, label, weight })
        }
      }

      // API nodes
      if (json.success && json.data) {
        for (const n of (json.data.nodes || [])) {
          addNode({
            id: n.id, label: n.label, type: n.type,
            subtitle: n.subtitle || '', detail: n.detail || '',
            size: n.size || 0,
            updatedAt: n.updatedAt || n.updated_at || '',
            sermonCount: n.sermonCount || 0,
          })
        }
        for (const e of (json.data.edges || [])) {
          const src = typeof e.source === 'string' ? e.source : e.source?.id
          const tgt = typeof e.target === 'string' ? e.target : e.target?.id
          if (src && tgt) addEdge(src, tgt, e.label || '', e.weight || 1)
        }
      }

      // localStorage projects
      const activeLocalProjects = customProjects.filter((p: any) => p.status !== 'archived')
      for (const p of activeLocalProjects) {
        const sid = `sermon-${p.id}`
        addNode({ id: sid, label: p.title || '(제목 없음)', type: 'sermon', subtitle: p.passage || '', detail: '', size: 5, updatedAt: p.updatedAt || p.createdAt || '' })

        if (p.book && p.chapter) {
          const pid = `passage-${p.book}-${p.chapter}`
          if (!nodesMap.has(pid)) {
            const plabel = p.passage || `${p.book} ${p.chapter}:${p.verseStart}${p.verseEnd && p.verseEnd !== p.verseStart ? '-' + p.verseEnd : ''}`
            addNode({ id: pid, label: plabel, type: 'passage', subtitle: p.book, detail: `${p.book} ${p.chapter}장`, size: 4, updatedAt: p.updatedAt || '' })
          }
          addEdge(sid, pid, '본문', 2)
        }

        for (const t of (p.themeNames || [])) {
          if (!t) continue
          const tid = `theme-${t}`
          if (!nodesMap.has(tid)) addNode({ id: tid, label: t, type: 'theme', subtitle: '주제', detail: '', size: 4, updatedAt: '' })
          addEdge(sid, tid, '관련', 1)
        }

        // Prep + manuscript core
        const { prep: prepRaw, manuscript: msRaw } = readProjectCore(p.id)
        if (prepRaw) {
          if (!p.themeNames || p.themeNames.length === 0) {
            for (const t of (prepRaw.themes || [])) {
              if (!t.name) continue
              const tid = `theme-${t.name}`
              if (!nodesMap.has(tid)) addNode({ id: tid, label: t.name, type: 'theme', subtitle: '주제', detail: '', size: 4, updatedAt: '' })
              addEdge(sid, tid, '관련', 1)
            }
          }
          for (const kw of (prepRaw.keyWords || [])) {
            const wordLabel = kw.word || ''
            if (!wordLabel) continue
            const wid = `word-${p.id}-${wordLabel.replace(/[^a-zA-Z0-9가-힣]/g, '_')}`
            if (!nodesMap.has(wid)) addNode({ id: wid, label: wordLabel, type: 'word', subtitle: kw.meaning || '', detail: '', size: 3, updatedAt: '' })
            addEdge(sid, wid, '원어', 1)
          }
        }

        if (msRaw) {
          for (const gw of (msRaw.greekWords || [])) {
            const wordLabel = gw.greek || gw.word || ''
            if (!wordLabel) continue
            const wid = `word-${p.id}-${wordLabel.replace(/[^a-zA-Z0-9가-힣]/g, '_')}`
            if (!nodesMap.has(wid)) addNode({ id: wid, label: wordLabel, type: 'word', subtitle: gw.meaning || '', detail: '', size: 3, updatedAt: '' })
            addEdge(sid, wid, '원어', 1)
          }
        }
      }

      // Insights
      if (insightsJson?.success && Array.isArray(insightsJson.data)) {
        for (const insight of insightsJson.data) {
          if (!insight.id) continue
          const nid = `note-${insight.id}`
          addNode({
            id: nid,
            label: insight.title || '통찰',
            type: 'note',
            subtitle: insight.summary?.slice(0, 60) || '',
            detail: '',
            size: 3,
            updatedAt: insight.updated_at || insight.created_at || '',
          })
          for (const c of (insight.connections || [])) {
            if (c?.id && nodesMap.has(c.id)) {
              addEdge(c.id, nid, '통찰', 1)
            }
            if (c?.type === 'sermon' && c.id) {
              addEdge(`sermon-${c.id}`, nid, '통찰', 1)
            }
          }
        }
      }

      setAllNodes(Array.from(nodesMap.values()))
      setAllEdges(Array.from(edgesMap.values()))
    })
      .catch(() => {})
      .finally(() => setLoading(false))
    return () => ac.abort()
  }, [])

  // Select top N nodes (Obsidian dense cluster: 26 nodes)
  const topNodes = useMemo(() => {
    if (allNodes.length === 0) return []
    const degree = new Map<string, number>()
    allEdges.forEach((e) => {
      degree.set(e.source, (degree.get(e.source) || 0) + 1)
      degree.set(e.target, (degree.get(e.target) || 0) + 1)
    })
    const now = Date.now()
    const scored = allNodes.map((n) => {
      const conns = degree.get(n.id) || 0
      const updatedT = new Date(n.updatedAt || 0).getTime()
      const ageDays = updatedT > 0 ? (now - updatedT) / (1000 * 60 * 60 * 24) : 999
      const recency = Math.max(0, 1 - ageDays / 90)
      const score = conns * 2.2 + recency * 1.5
      return { n, conns, recency, score }
    })
    scored.sort((a, b) => b.score - a.score)
    return scored.slice(0, 18).map((s) => ({ ...s.n, _conns: s.conns, _recency: s.recency }))
  }, [allNodes, allEdges])

  const topNodeIds = useMemo(() => new Set(topNodes.map((t) => t.id)), [topNodes])
  const topEdges = useMemo(() => {
    return allEdges.filter((e) => topNodeIds.has(e.source) && topNodeIds.has(e.target))
  }, [allEdges, topNodeIds])

  // Build Adjacency map for fast O(1) neighbor highlight
  const adjMap = useMemo(() => {
    const map = new Map<string, Set<string>>()
    topEdges.forEach((e) => {
      if (!map.has(e.source)) map.set(e.source, new Set())
      if (!map.has(e.target)) map.set(e.target, new Set())
      map.get(e.source)!.add(e.target)
      map.get(e.target)!.add(e.source)
    })
    return map
  }, [topEdges])

  // D3 force simulation setup
  useEffect(() => {
    simRef.current?.stop()
    nodesRef.current = []
    nodeMapRef.current = new Map()

    if (topNodes.length === 0) return

    const centerX = sizeRef.current.w / 2
    const centerY = sizeRef.current.h / 2

    const now = Date.now()
    const simNodes: SimNode[] = topNodes.map((n: any, i) => {
      const updatedT = new Date(n.updatedAt || 0).getTime()
      const ageDays = updatedT > 0 ? (now - updatedT) / (1000 * 60 * 60 * 24) : 999
      const recency = Math.max(0, 1 - ageDays / 90)
      const conns = n._conns || 0
      // Obsidian pip radius: 4.5px ~ 9px
      const r = Math.max(4.5, Math.min(9.5, 4.5 + conns * 0.75 + recency * 1.5))
      const angle = (i / topNodes.length) * Math.PI * 2
      const dist = 70 + (i % 3) * 35
      return {
        id: n.id,
        label: n.label,
        type: n.type,
        subtitle: n.subtitle || '',
        updatedAt: n.updatedAt || '',
        refValue: getRefValue(n),
        r,
        recency,
        conns,
        x: centerX + Math.cos(angle) * dist + (Math.random() - 0.5) * 20,
        y: centerY + Math.sin(angle) * dist + (Math.random() - 0.5) * 20,
        vx: 0,
        vy: 0,
        fx: null,
        fy: null,
      }
    })

    const nodeMap = new Map<string, SimNode>()
    simNodes.forEach((n) => nodeMap.set(n.id, n))

    const simEdges = topEdges.map((e) => ({ source: e.source, target: e.target, weight: e.weight || 1 }))

    nodesRef.current = simNodes
    edgesRef.current = simEdges
    nodeMapRef.current = nodeMap

    // Editorial Cartography Physics: generous repulsion & collision so labels never overlap
    const sim = forceSimulation<SimNode>(simNodes)
      .force('charge', forceManyBody<SimNode>().strength(-320))
      .force('center', forceCenter(centerX, centerY).strength(0.06))
      .force('link', forceLink<SimNode, { source: string; target: string; weight: number }>(simEdges as any)
        .id((d: any) => d.id)
        .distance(105)
        .strength(0.3))
      .force('collide', forceCollide<SimNode>().radius((d) => d.r + 34).strength(0.9))
      .alpha(0.95)
      .alphaDecay(0.025)
      .on('tick', () => {
        const w = sizeRef.current.w
        const h = sizeRef.current.h
        simNodes.forEach((n) => {
          n.x = Math.max(44, Math.min(w - 135, n.x))
          n.y = Math.max(54, Math.min(h - 54, n.y))
        })
        setTick((t) => (t + 1) % 1000000)
      })

    simRef.current = sim

    return () => { sim.stop() }
  }, [topNodes, topEdges, size.w, size.h])

  // Continuous micro-breathing (Obsidian organic life feel)
  useEffect(() => {
    let last = performance.now()
    const animate = (now: number) => {
      last = now
      const t = now * 0.0008
      nodesRef.current.forEach((n, i) => {
        if (n.fx !== null && n.fy !== null) return
        if (dragNodeRef.current?.id === n.id) return
        const baseX = n.x || 0
        const baseY = n.y || 0
        const phase = i * 0.85
        const amp = 0.5 + (n.recency * 0.5)
        n.x = baseX + Math.sin(t * 0.8 + phase) * amp * 0.3
        n.y = baseY + Math.cos(t * 0.7 + phase * 1.2) * amp * 0.3
      })
      setTick((x) => (x + 1) % 1000000)
      animRef.current = requestAnimationFrame(animate)
    }
    animRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animRef.current)
  }, [])

  // Restart physics on demand
  const handleReheat = useCallback(() => {
    if (!simRef.current) return
    simRef.current.alpha(0.8).restart()
  }, [])

  // Interactive Drag & Hover Listeners
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    let isDragging = false

    const getSvgCoords = (e: MouseEvent) => {
      const rect = svg.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const onMouseDown = (e: MouseEvent) => {
      const target = (e.target as Element).closest('[data-node-id]') as Element | null
      if (!target) return
      const id = target.getAttribute('data-node-id') || ''
      const node = nodeMapRef.current.get(id)
      if (!node) return

      isDragging = true
      dragNodeRef.current = node
      const { x, y } = getSvgCoords(e)
      node.fx = x
      node.fy = y
      simRef.current?.alpha(0.3).restart()
    }

    const onMouseMove = (e: MouseEvent) => {
      const { x, y } = getSvgCoords(e)

      if (isDragging && dragNodeRef.current) {
        dragNodeRef.current.fx = x
        dragNodeRef.current.fy = y
        simRef.current?.alpha(0.3).restart()
        return
      }

      const target = (e.target as Element).closest('[data-node-id]') as Element | null
      if (target) {
        const id = target.getAttribute('data-node-id') || ''
        setHoveredId(id)
        const node = nodeMapRef.current.get(id)
        if (node) setTooltip({ x, y, node })
      } else {
        setHoveredId(null)
        setTooltip(null)
      }
    }

    const onMouseUp = () => {
      if (isDragging && dragNodeRef.current) {
        dragNodeRef.current.fx = null
        dragNodeRef.current.fy = null
        dragNodeRef.current = null
        isDragging = false
        simRef.current?.alpha(0.2).restart()
      }
    }

    const onClick = (e: MouseEvent) => {
      const target = (e.target as Element).closest('[data-node-id]') as Element | null
      if (!target) return
      const id = target.getAttribute('data-node-id') || ''
      const node = nodeMapRef.current.get(id)
      if (!node) return
      setSelectedId(id)
      onSelectNode?.(node.refValue)
    }

    const onLeave = () => {
      onMouseUp()
      setHoveredId(null)
      setTooltip(null)
    }

    svg.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    svg.addEventListener('click', onClick)
    svg.addEventListener('mouseleave', onLeave)

    return () => {
      svg.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      svg.removeEventListener('click', onClick)
      svg.removeEventListener('mouseleave', onLeave)
    }
  }, [onSelectNode])

  // Time scrubber opacity
  const getNodeOpacity = useCallback((n: SimNode) => {
    if (!dateRange) return 1
    const updatedT = new Date(n.updatedAt || 0).getTime()
    if (updatedT === 0) return 0.5
    const cutoff = dateRange.min + (dateRange.max - dateRange.min) * (timePos / 100)
    const baseOpacity = updatedT >= cutoff ? 1 : 0.15
    return baseOpacity * (n.recency * 0.4 + 0.6)
  }, [dateRange, timePos])

  // Active neighborhood calculation
  const activeNeighbors = useMemo(() => {
    if (!hoveredId) return null
    const set = new Set<string>()
    set.add(hoveredId)
    const nbrs = adjMap.get(hoveredId)
    if (nbrs) nbrs.forEach((id) => set.add(id))
    return set
  }, [hoveredId, adjMap])

  return (
    <div className="space-y-2.5">
      {/* ─── Editorial Knowledge Map Container ─── */}
      <div
        ref={containerRef}
        className="relative rounded-xl border border-[#E6E2D9] bg-white overflow-hidden shadow-xs select-none"
        style={{ height }}
      >
        {/* Subtle Editorial Paper Dot Grid */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(22, 22, 20, 0.085) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#FAF9F6]/60">
            <div className="w-6 h-6 rounded-full border-2 border-[#E6E2D9] border-t-[#2F483B] animate-spin" />
            <span className="text-xs text-[#57534E] font-medium">지식 연결망을 불러오는 중...</span>
          </div>
        ) : topNodes.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#FAF9F6]/40">
            <div className="text-center px-6">
              <div className="w-10 h-10 mx-auto mb-2.5 rounded-xl bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center text-sm text-[#2F483B] font-editorial font-semibold">
                §
              </div>
              <p className="text-xs text-[#161614] font-semibold">아직 연결된 지식 노드가 없습니다</p>
              <p className="text-[11px] text-[#57534E] mt-1">설교 연구를 시작하면 성경 본문과 신학 주제가 자동으로 연결됩니다</p>
            </div>
          </div>
        ) : null}

        {/* ─── SVG Canvas ─── */}
        <svg ref={svgRef} width={size.w} height={size.h} className="block relative z-10 w-full h-full cursor-grab active:cursor-grabbing">
          <defs>
            {Object.entries(TYPE_COLOR).map(([t, c]) => (
              <radialGradient key={t} id={`editorialHalo-${t}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={c} stopOpacity="0.22" />
                <stop offset="70%" stopColor={c} stopOpacity="0.06" />
                <stop offset="100%" stopColor={c} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>

          {/* ─── Editorial Filament Edges ─── */}
          <g className="edges-layer">
            {edgesRef.current.map((e, i) => {
              const sourceId = typeof e.source === 'string' ? e.source : (e.source as unknown as SimNode).id
              const targetId = typeof e.target === 'string' ? e.target : (e.target as unknown as SimNode).id
              const s = typeof e.source === 'object' ? (e.source as unknown as SimNode) : nodeMapRef.current.get(sourceId)
              const t = typeof e.target === 'object' ? (e.target as unknown as SimNode) : nodeMapRef.current.get(targetId)
              if (!s || !t) return null

              const isConnectedToHover = hoveredId && (sourceId === hoveredId || targetId === hoveredId)
              const isConnectedToSelected = selectedId && (sourceId === selectedId || targetId === selectedId)
              const isHighlight = isConnectedToHover || isConnectedToSelected

              const sourceColor = TYPE_COLOR[s.type] || '#2F483B'
              const timeOpacity = (getNodeOpacity(s) + getNodeOpacity(t)) / 2

              let edgeOpacity = timeOpacity * 0.72
              let strokeColor = '#CFC9BD'
              let strokeWidth = 1.1

              if (isHighlight) {
                edgeOpacity = 0.9
                strokeColor = sourceColor
                strokeWidth = 1.75
              } else if (hoveredId || selectedId) {
                edgeOpacity = 0.08
              }

              return (
                <line
                  key={`edge-${i}`}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  opacity={edgeOpacity}
                  style={{ transition: 'opacity 180ms ease, stroke 180ms ease, stroke-width 180ms ease' }}
                />
              )
            })}
          </g>

          {/* ─── Editorial Cartography Nodes & Typography ─── */}
          <g className="nodes-layer">
            {nodesRef.current.map((n) => {
              const baseOpacity = getNodeOpacity(n)
              const color = TYPE_COLOR[n.type] || '#57534E'
              const isHover = hoveredId === n.id
              const isSelected = selectedId === n.id
              const isConnected = activeNeighbors ? activeNeighbors.has(n.id) : true

              const nodeOpacity = baseOpacity * (isConnected ? 1 : 0.16)
              const labelOpacity = isHover || isSelected ? 1 : (isConnected ? 0.88 : 0.14)

              return (
                <g
                  key={n.id}
                  data-node-id={n.id}
                  transform={`translate(${n.x},${n.y})`}
                  style={{ cursor: 'pointer', transition: 'opacity 180ms ease' }}
                  opacity={nodeOpacity}
                >
                  {/* Soft Tint Halo */}
                  <circle
                    r={n.r * 2.2}
                    fill={`url(#editorialHalo-${n.type})`}
                    opacity={isHover || isSelected ? 1 : 0.5}
                    style={{ transition: 'opacity 180ms ease' }}
                  />

                  {/* Selected / Hover Focus Ring */}
                  {(isHover || isSelected) && (
                    <circle
                      r={n.r + 4}
                      fill="none"
                      stroke={color}
                      strokeWidth={1.5}
                      strokeDasharray={isSelected ? '3 3' : undefined}
                      opacity={0.85}
                    />
                  )}

                  {/* Core Pip Dot */}
                  <circle
                    r={n.r}
                    fill={color}
                    fillOpacity={1}
                    stroke="#FFFFFF"
                    strokeWidth={isHover || isSelected ? 2 : 1.5}
                    style={{ transition: 'transform 180ms ease, stroke-width 180ms ease' }}
                  />

                  {/* Crisp Ink Label with White Paper Halo */}
                  <text
                    x={n.r + 7}
                    y={3.5}
                    fill={isHover || isSelected ? '#161614' : '#3F3D38'}
                    fontSize={10.5}
                    fontWeight={isHover || isSelected ? 700 : 500}
                    letterSpacing="-0.015em"
                    paintOrder="stroke"
                    stroke="#FFFFFF"
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={labelOpacity}
                    style={{
                      userSelect: 'none',
                      pointerEvents: 'none',
                      fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
                      transition: 'opacity 180ms ease, fill 180ms ease',
                    }}
                  >
                    {n.label.length > 14 ? n.label.slice(0, 14) + '…' : n.label}
                  </text>
                </g>
              )
            })}
          </g>
        </svg>

        {/* ─── Editorial Floating Tooltip ─── */}
        {tooltip && (
          <div
            className="absolute pointer-events-none z-30 bg-white/95 backdrop-blur-md border border-[#E6E2D9] rounded-lg px-3.5 py-2.5 shadow-lg"
            style={{
              left: Math.min(tooltip.x + 14, size.w - 230),
              top: Math.min(tooltip.y + 14, size.h - 96),
              maxWidth: 230,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: TYPE_COLOR[tooltip.node.type] }} />
                <span className="text-[10px] text-[#57534E] font-semibold uppercase tracking-wider">{TYPE_LABEL[tooltip.node.type] || tooltip.node.type}</span>
              </div>
              <span className="text-[10px] font-mono text-[#8C877E]">{tooltip.node.conns}개 연결</span>
            </div>
            <p className="text-xs text-[#161614] font-semibold leading-snug mt-1 truncate">{tooltip.node.label}</p>
            {tooltip.node.subtitle && (
              <p className="text-[11px] text-[#57534E] mt-0.5 truncate">{tooltip.node.subtitle}</p>
            )}
            <div className="flex items-center gap-1 mt-2 pt-1.5 border-t border-[#E6E2D9] text-[10px] text-[#2F483B] font-semibold">
              <span>클릭하여 관련 설교 필터링</span>
              <span>→</span>
            </div>
          </div>
        )}

        {/* ─── Top-Right Minimal Control Bar ─── */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
          <div className="flex items-center gap-2 text-[11px] text-[#57534E] font-medium bg-[#FAF9F6]/95 px-3 py-1 rounded-lg border border-[#E6E2D9] backdrop-blur-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2F483B]" />
              <span>{topNodes.length}개 노드</span>
            </span>
            <span className="text-[#D5CFC4]">·</span>
            <span>{edgesRef.current.length}개 연결</span>
          </div>

          <button
            onClick={handleReheat}
            className="flex items-center justify-center px-2.5 h-7 rounded-lg bg-[#FAF9F6]/95 hover:bg-[#F4F1EA] text-[#57534E] hover:text-[#161614] border border-[#E6E2D9] backdrop-blur-xs text-[11px] font-medium transition-colors"
            title="노드 배치 새로고침"
          >
            재배치
          </button>
        </div>

        {/* ─── Bottom-Left Category Legend ─── */}
        <div className="absolute bottom-3 left-3 flex items-center gap-3 flex-wrap text-[11px] text-[#57534E] font-medium bg-[#FAF9F6]/95 px-3.5 py-1.5 rounded-lg border border-[#E6E2D9] backdrop-blur-xs z-20">
          {Object.entries(TYPE_COLOR).map(([t, c]) => (
            <span key={t} className="flex items-center gap-1.5 cursor-default">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c }} />
              <span>{TYPE_LABEL[t]}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ─── Editorial Time Scrubber (연대기 탐색) ─── */}
      {dateRange && (
        <div className="rounded-xl border border-[#E6E2D9] bg-white px-4 py-2.5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#57534E] shrink-0">
              <span>연대기 탐색</span>
            </div>
            <div className="flex-1 flex items-center gap-2.5">
              <span className="text-[11px] text-[#8C877E] font-mono shrink-0 tabular-nums">
                {new Date(dateRange.min + (dateRange.max - dateRange.min) * (timePos / 100)).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short' })}
              </span>
              <div className="flex-1 relative h-1.5 group">
                <div className="absolute inset-0 rounded-full bg-[#F4F1EA]" />
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[#2F483B]"
                  style={{ width: `${timePos}%` }}
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={timePos}
                  onChange={(e) => setTimePos(Number(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#2F483B] shadow-xs pointer-events-none transition-transform group-hover:scale-110"
                  style={{ left: `calc(${timePos}% - 7px)` }}
                />
              </div>
              <span className="text-[11px] text-[#2F483B] font-semibold shrink-0 tabular-nums">오늘</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {timePos < 100 && (
                <button
                  onClick={() => setTimePos(100)}
                  className="text-[11px] text-[#2F483B] hover:underline font-medium px-2 py-0.5 rounded hover:bg-[#F4F1EA] transition-colors"
                >
                  오늘로 리셋
                </button>
              )}
              {selectedId && (
                <button
                  onClick={() => { setSelectedId(null); onSelectNode?.('') }}
                  className="text-[11px] text-[#57534E] hover:text-[#161614] font-medium px-2 py-0.5 rounded hover:bg-[#F4F1EA] transition-colors"
                >
                  선택 해제
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function getRefValue(n: GraphNode): string {
  if (n.type === 'passage') return n.label
  if (n.type === 'theme') return n.label
  if (n.type === 'series') return n.label
  if (n.type === 'note' && n.subtitle) return n.subtitle
  return n.label
}
