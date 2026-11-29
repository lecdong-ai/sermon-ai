'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCenter,
  forceCollide,
  type Simulation,
} from 'd3-force'
import { Settings, RotateCcw, Plus, Minus, Maximize2 } from 'lucide-react'
import { NOTE_TYPE_LABELS, type NoteType, type NoteEntry } from '@/lib/advanced/notesData'

type FilterableNodeType = 'note' | 'scripture' | 'tag'

interface ConstellationNode {
  id: string
  label: string
  type: 'draft' | FilterableNodeType
  noteType?: NoteType
  r: number
  degree: number
  x?: number
  y?: number
  vx?: number
  vy?: number
  fx?: number | null
  fy?: number | null
}

interface ConstellationLink {
  source: string
  target: string
  weight: number
  reason: string
}

interface ConstellationGraphProps {
  notes: NoteEntry[]
  draftText: string
  draftType: NoteType
  draftTags: string[]
  draftScripture: string[]
  onSelectNote: (id: string) => void
}

const TYPE_COLOR: Record<ConstellationNode['type'], string> = {
  draft: '#2F483B',     // 포레스트 세이지 (현재 작성 중)
  note: '#B44332',      // 테라코타 브릭 (저장된 노트)
  scripture: '#B45309', // 딥 앰버 (성경 본문)
  tag: '#24407A',       // 클래식 네이비 (태그)
}

const TYPE_RADIUS: Record<ConstellationNode['type'], number> = {
  draft: 6.2,
  note: 4.2,
  scripture: 4.6,
  tag: 3.5,
}

const FILTER_OPTIONS: { id: 'all' | FilterableNodeType; label: string; color?: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'note', label: '노트', color: TYPE_COLOR.note },
  { id: 'scripture', label: '본문', color: TYPE_COLOR.scripture },
  { id: 'tag', label: '태그', color: TYPE_COLOR.tag },
]

const STOPWORDS = new Set([
  '그리고', '그러나', '하지만', '그래서', '또한', '대한', '통해', '위해', '있는', '없는',
  '하는', '되는', '이다', '입니다', '것이다', '수있는', '때문', '우리', '하나님', '예수님',
])

export default function ConstellationGraph({
  notes,
  draftText,
  draftType,
  draftTags,
  draftScripture,
  onSelectNote,
}: ConstellationGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const settingsRef = useRef<HTMLDivElement>(null)

  const nodesRef = useRef<ConstellationNode[]>([])
  const linksRef = useRef<ConstellationLink[]>([])
  const simRef = useRef<Simulation<ConstellationNode, ConstellationLink> | null>(null)
  const nodeMapRef = useRef<Map<string, ConstellationNode>>(new Map())
  const sizeRef = useRef({ w: 340, h: 400 })
  const dragRef = useRef<{
    kind: 'node' | 'pan'
    id?: string
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)

  const [, force] = useState(0)
  const [size, setSize] = useState({ w: 340, h: 400 })
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; node: ConstellationNode } | null>(null)
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 })
  const transformRef = useRef(transform)
  transformRef.current = transform

  // Filter state: all 3 types active by default
  const [visibleTypes, setVisibleTypes] = useState<Set<FilterableNodeType>>(
    () => new Set<FilterableNodeType>(['note', 'scripture', 'tag'])
  )

  // Obsidian-style Graph Settings popover state
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [nodeScale, setNodeScale] = useState(1.0)
  const [repelForce, setRepelForce] = useState(115)
  const [linkDistance, setLinkDistance] = useState(52)
  const [showAllLabels, setShowAllLabels] = useState(false)

  // Debounce draftText (350ms) so typing feels calm and doesn't thrash physics
  const [debouncedText, setDebouncedText] = useState(draftText)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedText(draftText), 350)
    return () => clearTimeout(t)
  }, [draftText])

  // Build semantic graph
  const { rawNodes, rawLinks } = useMemo(() => {
    const { nodes, links } = buildGraph(notes, debouncedText, draftType, draftTags, draftScripture)
    return { rawNodes: nodes, rawLinks: links }
  }, [notes, debouncedText, draftType, draftTags, draftScripture])

  // Apply type filters cleanly while keeping draft-current anchored
  const { graphNodes, graphLinks } = useMemo(() => {
    const allowedIds = new Set<string>()
    const filteredNodes = rawNodes.filter((n) => {
      if (n.type === 'draft' || visibleTypes.has(n.type)) {
        allowedIds.add(n.id)
        return true
      }
      return false
    })
    const filteredLinks = rawLinks.filter(
      (l) => allowedIds.has(l.source) && allowedIds.has(l.target)
    )
    return { graphNodes: filteredNodes, graphLinks: filteredLinks }
  }, [rawNodes, rawLinks, visibleTypes])

  // Resize observer
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      const w = Math.max(240, rect.width)
      const h = Math.max(240, rect.height)
      if (sizeRef.current.w !== w || sizeRef.current.h !== h) {
        sizeRef.current = { w, h }
        setSize({ w, h })
      }
    }
    const ro = new ResizeObserver(updateSize)
    ro.observe(el)
    updateSize()
    return () => ro.disconnect()
  }, [])

  // Close settings popover on outside click or Escape
  useEffect(() => {
    if (!settingsOpen) return
    const onDocDown = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false)
    }
    document.addEventListener('mousedown', onDocDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [settingsOpen])

  const fitView = useCallback((simNodes: ConstellationNode[], w: number, h: number) => {
    if (simNodes.length === 0) return
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    simNodes.forEach((n) => {
      const x = n.x ?? 0
      const y = n.y ?? 0
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    })
    const pad = 52
    const bw = Math.max(90, maxX - minX + pad * 2)
    const bh = Math.max(90, maxY - minY + pad * 2)
    const k = Math.max(0.5, Math.min(1.25, Math.min(w / bw, h / bh)))
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    setTransform({
      x: w / 2 - cx * k,
      y: h / 2 - cy * k,
      k,
    })
  }, [])

  // Initialize / rebuild simulation when graph topology or panel dimensions change
  useEffect(() => {
    simRef.current?.stop()

    const centerX = sizeRef.current.w / 2
    const centerY = sizeRef.current.h / 2
    const prevMap = nodeMapRef.current

    const simNodes: ConstellationNode[] = graphNodes.map((n, i) => {
      const prev = prevMap.get(n.id)
      const angle = (2 * Math.PI * i) / Math.max(1, graphNodes.length)
      const ring = n.type === 'draft' ? 0 : n.type === 'scripture' || n.type === 'tag' ? 62 : 118
      return {
        ...n,
        x: prev?.x ?? centerX + ring * Math.cos(angle),
        y: prev?.y ?? centerY + ring * Math.sin(angle),
        vx: 0,
        vy: 0,
        fx: null,
        fy: null,
      }
    })

    const nodeMap = new Map<string, ConstellationNode>()
    simNodes.forEach((n) => nodeMap.set(n.id, n))

    const simLinks: ConstellationLink[] = graphLinks.map((l) => ({ ...l }))

    nodesRef.current = simNodes
    linksRef.current = simLinks
    nodeMapRef.current = nodeMap

    if (simNodes.length === 0) {
      force((x) => x + 1)
      return
    }

    const sim = forceSimulation<ConstellationNode, ConstellationLink>(simNodes)
      .force('charge', forceManyBody<ConstellationNode>().strength(-repelForce))
      .force('center', forceCenter(centerX, centerY).strength(0.14))
      .force(
        'link',
        forceLink<ConstellationNode, ConstellationLink>(simLinks)
          .id((d) => d.id)
          .distance((l) => linkDistance + (1 - Math.min(1, l.weight)) * 32)
          .strength(0.72)
      )
      .force('collide', forceCollide<ConstellationNode>().radius((d) => d.r * nodeScale + 12))
      .alpha(0.65)
      .alphaDecay(0.05)

    // Pre-settle 80 ticks synchronously + auto-fitView so graph opens calm and centered
    sim.stop()
    for (let i = 0; i < 80; i++) sim.tick()
    fitView(simNodes, sizeRef.current.w, sizeRef.current.h)
    force((x) => x + 1)

    sim.on('tick', () => force((x) => x + 1))
    simRef.current = sim
    return () => {
      sim.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphNodes, graphLinks, size.w, size.h, fitView])

  // Live-update physics parameters from Graph Settings sliders without resetting positions
  useEffect(() => {
    const sim = simRef.current
    if (!sim) return
    const chargeForce = sim.force('charge') as ReturnType<typeof forceManyBody<ConstellationNode>> | undefined
    if (chargeForce) chargeForce.strength(-repelForce)

    const linkForce = sim.force('link') as ReturnType<typeof forceLink<ConstellationNode, ConstellationLink>> | undefined
    if (linkForce) linkForce.distance((l) => linkDistance + (1 - Math.min(1, l.weight)) * 32)

    const collideForce = sim.force('collide') as ReturnType<typeof forceCollide<ConstellationNode>> | undefined
    if (collideForce) collideForce.radius((d) => d.r * nodeScale + 12)

    sim.alpha(0.35).restart()
  }, [repelForce, linkDistance, nodeScale])

  const reheatLayout = useCallback(() => {
    const sim = simRef.current
    if (!sim) return
    nodesRef.current.forEach((n) => {
      n.fx = null
      n.fy = null
    })
    sim.alpha(0.85).restart()
  }, [])

  // Native wheel listener with passive: false for smooth cursor-centered zoom
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = svg.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      const factor = e.deltaY < 0 ? 1.12 : 0.89
      setTransform((prev) => {
        const nextK = Math.max(0.38, Math.min(2.8, prev.k * factor))
        const ratio = nextK / prev.k
        return {
          x: mx - (mx - prev.x) * ratio,
          y: my - (my - prev.y) * ratio,
          k: nextK,
        }
      })
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [])

  // Pan, elastic node drag, hover, and click-to-select
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const onMove = (e: MouseEvent) => {
      const drag = dragRef.current
      if (drag) {
        if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 3) {
          drag.moved = true
        }
        if (drag.kind === 'node' && drag.id) {
          const rect = svg.getBoundingClientRect()
          const t = transformRef.current
          const node = nodeMapRef.current.get(drag.id)
          if (node) {
            node.fx = (e.clientX - rect.left - t.x) / t.k - drag.origX
            node.fy = (e.clientY - rect.top - t.y) / t.k - drag.origY
          }
          setTooltip(null)
        } else if (drag.kind === 'pan') {
          const dx = e.clientX - drag.startX
          const dy = e.clientY - drag.startY
          setTransform((prev) => ({ ...prev, x: drag.origX + dx, y: drag.origY + dy }))
        }
        return
      }

      const target = (e.target as Element).closest('[data-node-id]') as Element | null
      if (target) {
        const id = target.getAttribute('data-node-id') || ''
        const rect = svg.getBoundingClientRect()
        setHoveredId(id)
        const node = nodeMapRef.current.get(id)
        if (node) {
          setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, node })
        }
      } else {
        setHoveredId(null)
        setTooltip(null)
      }
    }

    const onUp = () => {
      const drag = dragRef.current
      if (!drag) return
      if (drag.kind === 'node' && drag.id) {
        const node = nodeMapRef.current.get(drag.id)
        if (node) {
          node.fx = null
          node.fy = null
        }
        simRef.current?.alphaTarget(0)
        if (!drag.moved) {
          setSelectedId(drag.id)
          if (node && node.type === 'note') {
            onSelectNote(drag.id)
          }
        }
      } else if (drag.kind === 'pan' && !drag.moved) {
        setSelectedId(null)
      }
      dragRef.current = null
    }

    const onDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      const target = (e.target as Element).closest('[data-node-id]') as Element | null
      if (target) {
        const id = target.getAttribute('data-node-id') || ''
        const node = nodeMapRef.current.get(id)
        if (!node) return
        const rect = svg.getBoundingClientRect()
        const t = transformRef.current
        const gx = (e.clientX - rect.left - t.x) / t.k
        const gy = (e.clientY - rect.top - t.y) / t.k
        dragRef.current = {
          kind: 'node',
          id,
          startX: e.clientX,
          startY: e.clientY,
          origX: gx - (node.x || 0),
          origY: gy - (node.y || 0),
          moved: false,
        }
        node.fx = node.x
        node.fy = node.y
        // Keep alphaTarget active during drag so connected neighbors follow elastically
        simRef.current?.alphaTarget(0.28).restart()
        return
      }

      dragRef.current = {
        kind: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        origX: transformRef.current.x,
        origY: transformRef.current.y,
        moved: false,
      }
    }

    svg.addEventListener('mousemove', onMove)
    svg.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    return () => {
      svg.removeEventListener('mousemove', onMove)
      svg.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
    }
  }, [onSelectNote])

  const zoomBy = (factor: number) => {
    const cx = sizeRef.current.w / 2
    const cy = sizeRef.current.h / 2
    setTransform((prev) => {
      const nextK = Math.max(0.38, Math.min(2.8, prev.k * factor))
      const ratio = nextK / prev.k
      return {
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
        k: nextK,
      }
    })
  }

  const toggleFilter = (id: 'all' | FilterableNodeType) => {
    if (id === 'all') {
      setVisibleTypes(new Set<FilterableNodeType>(['note', 'scripture', 'tag']))
      return
    }
    setVisibleTypes((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        // Keep at least one filterable type or reset to all if last one toggled off
        if (next.size <= 1) {
          return new Set<FilterableNodeType>(['note', 'scripture', 'tag'])
        }
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const nodes = nodesRef.current
  const links = linksRef.current
  const centerX = size.w / 2
  const centerY = size.h / 2
  const focusId = hoveredId ?? selectedId
  const allTypesActive = visibleTypes.size === 3

  const neighborSet = useMemo(() => {
    const s = new Set<string>()
    if (!focusId) return s
    links.forEach((l: any) => {
      const sid = typeof l.source === 'object' ? l.source.id : l.source
      const tid = typeof l.target === 'object' ? l.target.id : l.target
      if (sid === focusId) s.add(tid)
      if (tid === focusId) s.add(sid)
    })
    return s
  }, [focusId, links])

  return (
    <div ref={containerRef} className="relative w-full h-full bg-[#FAF9F6] select-none overflow-hidden">
      {/* Subtle Obsidian dot grid on editorial paper */}
      <div
        className="absolute inset-0 pointer-events-none opacity-55"
        style={{
          backgroundImage: 'radial-gradient(#D5CFC3 0.75px, transparent 0.75px)',
          backgroundSize: '18px 18px',
        }}
      />

      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        className="block relative z-10 cursor-grab active:cursor-grabbing"
      >
        <g transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}>
          {/* Crisp 0.85px Obsidian Filament Edges */}
          <g>
            {links.map((l: any, i) => {
              const s = typeof l.source === 'object' ? l.source : nodeMapRef.current.get(l.source)
              const t = typeof l.target === 'object' ? l.target : nodeMapRef.current.get(l.target)
              if (!s || !t) return null
              const isConnected = Boolean(focusId && (s.id === focusId || t.id === focusId))
              const dim = Boolean(focusId && !isConnected)
              return (
                <line
                  key={`${s.id}-${t.id}-${i}`}
                  x1={s.x || 0}
                  y1={s.y || 0}
                  x2={t.x || 0}
                  y2={t.y || 0}
                  stroke={isConnected ? '#2F483B' : '#C8C3B8'}
                  strokeWidth={isConnected ? 1.5 : 0.85}
                  strokeOpacity={dim ? 0.14 : isConnected ? 0.95 : 0.82}
                  style={{ transition: 'stroke-opacity 150ms ease, stroke 150ms ease' }}
                />
              )
            })}
          </g>

          {/* Crisp Solid Circular Nodes (3.5px-7.5px scaled by degree) & Centered Halo Labels */}
          <g>
            {nodes.map((n) => {
              const isFocused = focusId === n.id
              const isNeighbor = neighborSet.has(n.id)
              const dim = Boolean(focusId && !isFocused && !isNeighbor)

              const scaledR = Math.min(9.5, Math.max(3.0, n.r * nodeScale))

              // Smart label opacity based on zoom scale, degree, and hover/selection focus
              let labelOpacity = 0
              if (dim) {
                labelOpacity = 0
              } else if (showAllLabels || n.type === 'draft' || isFocused || isNeighbor) {
                labelOpacity = 1
              } else if (n.degree >= 3) {
                labelOpacity = Math.min(1, Math.max(0, (transform.k - 0.55) / 0.35))
              } else if (n.degree >= 2) {
                labelOpacity = Math.min(1, Math.max(0, (transform.k - 0.8) / 0.35))
              } else {
                labelOpacity = Math.min(1, Math.max(0, (transform.k - 1.08) / 0.35))
              }

              return (
                <g
                  key={n.id}
                  data-node-id={n.id}
                  transform={`translate(${n.x || 0},${n.y || 0})`}
                  style={{
                    cursor: n.type === 'note' ? 'pointer' : 'grab',
                    opacity: dim ? 0.25 : 1,
                    transition: 'opacity 150ms ease',
                  }}
                >
                  {/* Invisible hit area for comfortable dragging & hovering on small pips */}
                  <circle r={Math.max(11, scaledR + 5)} fill="transparent" />

                  {/* Static subtle anchor ring for draft-current */}
                  {n.type === 'draft' && (
                    <circle
                      r={scaledR + 3}
                      fill="none"
                      stroke="#2F483B"
                      strokeWidth={0.9}
                      strokeOpacity={0.55}
                    />
                  )}

                  {/* Crisp solid circular node */}
                  <circle
                    r={scaledR}
                    fill={TYPE_COLOR[n.type]}
                    stroke={isFocused ? '#161614' : '#FAF9F6'}
                    strokeWidth={isFocused ? 1.4 : 0.9}
                  />

                  {labelOpacity > 0.04 && (
                    <text
                      textAnchor="middle"
                      dy={scaledR + 11}
                      fill={n.type === 'draft' || isFocused ? '#161614' : '#57534E'}
                      fillOpacity={labelOpacity}
                      fontSize={n.type === 'draft' || isFocused ? 9.5 : 8.5}
                      fontWeight={n.type === 'draft' || isFocused ? 650 : 500}
                      paintOrder="stroke"
                      stroke="#FAF9F6"
                      strokeOpacity={labelOpacity}
                      strokeWidth={3.2}
                      strokeLinejoin="round"
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {n.label.length > 15 ? n.label.slice(0, 15) + '…' : n.label}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        </g>

        {nodes.length === 0 && (
          <g transform={`translate(${centerX}, ${centerY})`}>
            <text textAnchor="middle" fontSize={11} fill="#8C877E" fontWeight={500}>
              <tspan x={0} dy={-4}>노트를 작성하면</tspan>
              <tspan x={0} dy={16} fill="#161614" fontWeight={600}>연결 그래프가 그려집니다</tspan>
            </text>
          </g>
        )}
      </svg>

      {/* Top-Left Compact Filter Pills (전체 / 노트 / 본문 / 태그) */}
      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1 flex-wrap">
        {FILTER_OPTIONS.map((opt) => {
          const isActive =
            opt.id === 'all' ? allTypesActive : !allTypesActive && visibleTypes.has(opt.id)
          const isIncluded = opt.id === 'all' ? allTypesActive : visibleTypes.has(opt.id)

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleFilter(opt.id)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium border transition-colors shadow-xs ${
                isActive
                  ? 'bg-[#2F483B] text-white border-[#2F483B]'
                  : isIncluded
                    ? 'bg-white text-[#161614] border-[#E6E2D9] hover:border-[#C8C3B8]'
                    : 'bg-[#FAF9F6] text-[#9A948A] border-[#E6E2D9] opacity-70 hover:opacity-100'
              }`}
            >
              {opt.color && (
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isActive ? '#FFFFFF' : opt.color }}
                />
              )}
              <span>{opt.label}</span>
            </button>
          )
        })}
      </div>

      {/* Top-Right Obsidian Graph Settings Gear + Zoom Controls */}
      <div ref={settingsRef} className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1">
        <div className="flex items-center bg-white border border-[#E6E2D9] rounded-md p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className={`p-1 rounded transition-colors ${
              settingsOpen
                ? 'bg-[#2F483B] text-white'
                : 'text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6]'
            }`}
            title="그래프 설정"
            aria-label="그래프 설정"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <span className="w-px h-3.5 bg-[#E6E2D9] mx-0.5" />
          <button
            type="button"
            onClick={() => zoomBy(1.18)}
            className="p-1 text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] rounded transition-colors"
            title="확대"
            aria-label="확대"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.85)}
            className="p-1 text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] rounded transition-colors"
            title="축소"
            aria-label="축소"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-px h-3.5 bg-[#E6E2D9] mx-0.5" />
          <button
            type="button"
            onClick={() => fitView(nodesRef.current, sizeRef.current.w, sizeRef.current.h)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] rounded transition-colors"
            title="전체 맞춤"
          >
            <Maximize2 className="w-3 h-3" />
            <span>맞춤</span>
          </button>
        </div>

        {/* Obsidian-style Graph Settings Popover */}
        {settingsOpen && (
          <div className="absolute top-9 right-0 w-56 bg-white border border-[#E6E2D9] rounded-lg shadow-lg p-3 z-30 space-y-2.5 text-[11px] text-[#161614]">
            <div className="flex items-center justify-between border-b border-[#E6E2D9] pb-1.5">
              <span className="font-semibold text-[11px] tracking-tight">그래프 설정</span>
              <span className="text-[10px] text-[#8C877E]">{nodes.length}개 노드</span>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-[10.5px] text-[#57534E]">
                <span>노드 크기</span>
                <span className="font-mono text-[#161614]">{nodeScale.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.6}
                step={0.1}
                value={nodeScale}
                onChange={(e) => setNodeScale( parseFloat(e.target.value) )}
                className="w-full h-1 accent-[#2F483B] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-[10.5px] text-[#57534E]">
                <span>반발력</span>
                <span className="font-mono text-[#161614]">{repelForce}</span>
              </div>
              <input
                type="range"
                min={40}
                max={260}
                step={5}
                value={repelForce}
                onChange={(e) => setRepelForce(parseInt(e.target.value, 10))}
                className="w-full h-1 accent-[#2F483B] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-[10.5px] text-[#57534E]">
                <span>연결선 거리</span>
                <span className="font-mono text-[#161614]">{linkDistance}px</span>
              </div>
              <input
                type="range"
                min={28}
                max={110}
                step={4}
                value={linkDistance}
                onChange={(e) => setLinkDistance(parseInt(e.target.value, 10))}
                className="w-full h-1 accent-[#2F483B] cursor-pointer"
              />
            </label>

            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[10.5px] text-[#57534E]">모든 라벨 표시</span>
              <button
                type="button"
                role="switch"
                aria-checked={showAllLabels}
                onClick={() => setShowAllLabels((v) => !v)}
                className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                  showAllLabels ? 'bg-[#2F483B]' : 'bg-[#D5CFC3]'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    showAllLabels ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={reheatLayout}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F2EFE8] text-[10.5px] font-medium text-[#161614] transition-colors"
            >
              <RotateCcw className="w-3 h-3 text-[#2F483B]" />
              <span>물리 재정렬</span>
            </button>
          </div>
        )}
      </div>

      {/* Hover Tooltip */}
      {tooltip && (
        <div
          className="absolute pointer-events-none z-30 bg-white border border-[#E6E2D9] rounded-md px-2.5 py-1.5 shadow-md"
          style={{
            left: Math.min(Math.max(8, size.w - 196), Math.max(8, tooltip.x + 12)),
            top: Math.min(Math.max(8, size.h - 60), Math.max(8, tooltip.y + 12)),
            maxWidth: 190,
          }}
        >
          <p className="text-[11px] font-semibold text-[#161614] truncate">{tooltip.node.label}</p>
          <p className="text-[10px] text-[#57534E] mt-0.5">
            {tooltip.node.type === 'draft'
              ? `작성 중 · 연결 ${tooltip.node.degree}개`
              : tooltip.node.type === 'note'
                ? `${tooltip.node.noteType ? NOTE_TYPE_LABELS[tooltip.node.noteType] : '저장된 노트'} · 클릭해 열기`
                : tooltip.node.type === 'scripture'
                  ? `성경 본문 · 연결 ${tooltip.node.degree}개`
                  : `태그 · 연결 ${tooltip.node.degree}개`}
          </p>
        </div>
      )}

      {/* Minimal Editorial Legend */}
      <div className="absolute bottom-2.5 left-2.5 z-20 flex flex-wrap gap-1 text-[10px]">
        {(['draft', 'note', 'scripture', 'tag'] as const).map((t) => (
          <span
            key={t}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/95 border border-[#E6E2D9] text-[#57534E]"
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: TYPE_COLOR[t] }} />
            {t === 'note' ? '노트' : t === 'scripture' ? '본문' : t === 'tag' ? '태그' : '작성중'}
          </span>
        ))}
      </div>
    </div>
  )
}

function buildGraph(
  notes: NoteEntry[],
  draftText: string,
  draftType: NoteType,
  draftTags: string[],
  draftScripture: string[],
): { nodes: ConstellationNode[]; links: ConstellationLink[] } {
  const nodes: ConstellationNode[] = []
  const links: ConstellationLink[] = []
  const seen = new Set<string>()
  const linkSeen = new Set<string>()

  const addNode = (n: Omit<ConstellationNode, 'degree'>) => {
    if (seen.has(n.id)) return
    seen.add(n.id)
    nodes.push({ ...n, degree: 0 })
  }

  const addLink = (source: string, target: string, weight: number, reason: string) => {
    if (source === target) return
    const k1 = `${source}::${target}`
    const k2 = `${target}::${source}`
    if (linkSeen.has(k1) || linkSeen.has(k2)) return
    linkSeen.add(k1)
    links.push({ source, target, weight, reason })
  }

  // 1. Central hub: draft-current
  const draftId = 'draft-current'
  const firstLine = draftText.trim().split('\n')[0]?.trim() || ''
  const draftTitle = firstLine ? firstLine.slice(0, 26) : '작성 중인 노트'
  addNode({ id: draftId, label: draftTitle, type: 'draft', noteType: draftType, r: TYPE_RADIUS.draft })

  draftScripture.forEach((s) => {
    const clean = s.trim()
    if (!clean) return
    const id = `scripture-${clean}`
    addNode({ id, label: clean, type: 'scripture', r: TYPE_RADIUS.scripture })
    addLink(draftId, id, 1, '작성 중')
  })

  draftTags.forEach((t) => {
    const clean = t.trim()
    if (!clean) return
    const id = `tag-${clean}`
    addNode({ id, label: '#' + clean, type: 'tag', r: TYPE_RADIUS.tag })
    addLink(draftId, id, 0.75, '작성 중')
  })

  const draftTokens = new Set(
    draftText
      .toLowerCase()
      .replace(/[^\w가-힣\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !STOPWORDS.has(w))
  )

  // 2. Saved notes + shared passages, shared tags, and live keyword matches
  const related = notes.slice(0, 28)
  related.forEach((n) => {
    addNode({ id: n.id, label: n.title, type: 'note', noteType: n.type, r: TYPE_RADIUS.note })

    const passages = (n.connections || []).filter((c) => c.type === 'passage')
    passages.forEach((p) => {
      const pid = `scripture-${p.label}`
      addNode({ id: pid, label: p.label, type: 'scripture', r: TYPE_RADIUS.scripture })
      addLink(n.id, pid, draftScripture.includes(p.label) ? 0.95 : 0.65, '본문')
    })

    const sharedTags = (n.tags || []).filter((t) => draftTags.includes(t))
    sharedTags.forEach((t) => {
      const tid = `tag-${t}`
      addNode({ id: tid, label: '#' + t, type: 'tag', r: TYPE_RADIUS.tag })
      addLink(n.id, tid, 0.85, '공통 태그')
    })

    const extraTags = (n.tags || []).filter((t) => !draftTags.includes(t)).slice(0, 2)
    extraTags.forEach((t) => {
      const tid = `tag-${t}`
      addNode({ id: tid, label: '#' + t, type: 'tag', r: TYPE_RADIUS.tag })
      addLink(n.id, tid, 0.48, '태그')
    })

    // Live keyword match between draftText and saved note title/tags/summary
    if (draftTokens.size > 0) {
      const noteTextTokens = `${n.title} ${n.summary || ''} ${(n.tags || []).join(' ')}`
        .toLowerCase()
        .replace(/[^\w가-힣\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2)
      const matchCount = noteTextTokens.reduce((acc, w) => (draftTokens.has(w) ? acc + 1 : acc), 0)
      if (matchCount > 0) {
        addLink(draftId, n.id, Math.min(0.9, 0.45 + matchCount * 0.15), '키워드')
      }
    }
  })

  // 3. Fallback noteType clustering so notes form meaningful clusters rather than isolated dots
  for (let i = 0; i < related.length; i++) {
    const a = related[i]
    const hasLink = links.some((l) => l.source === a.id || l.target === a.id)
    if (!hasLink) {
      if (a.type === draftType) {
        addLink(draftId, a.id, 0.35, '같은 유형')
      } else {
        const peer = related.find((b, j) => j !== i && b.type === a.type)
        if (peer) {
          addLink(a.id, peer.id, 0.35, '같은 유형')
        } else {
          addLink(draftId, a.id, 0.25, '연결')
        }
      }
    }
  }

  // 4. Compute degrees and scale node radius within 3.5px - 7.5px
  const deg = new Map<string, number>()
  links.forEach((l) => {
    deg.set(l.source, (deg.get(l.source) || 0) + 1)
    deg.set(l.target, (deg.get(l.target) || 0) + 1)
  })
  nodes.forEach((n) => {
    const d = deg.get(n.id) || 0
    n.degree = d
    if (n.type === 'draft') {
      n.r = Math.min(7.5, Math.max(5.8, TYPE_RADIUS.draft + Math.min(1.3, d * 0.2)))
    } else {
      n.r = Math.min(7.5, Math.max(3.5, TYPE_RADIUS[n.type] + Math.min(2.8, d * 0.45)))
    }
  })

  return { nodes, links }
}
