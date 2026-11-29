'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import type { SheetProject, SheetOrientation, SheetPage, UploadedImage, CanvasElementData, ContiSet, ContiItem } from '@/types/conti'
import { loadMockSheetProject, saveMockSheetProject } from '@/lib/conti/mockStorage'
import { saveImageBlob, loadImageBlob, deleteImageBlob } from '@/lib/conti/imageStorage'
import A4Canvas, { SCALE_FACTOR } from './A4Canvas'
import WorshipTypeBadge from './WorshipTypeBadge'
import {
  ArrowLeft, Download, RotateCcw, ZoomIn, ZoomOut,
  FolderOpen, Plus, Trash2, Scissors,
  LayoutGrid, Type, Music, FileText, Users,
} from 'lucide-react'
import NotionCopyButton from '@/components/NotionCopyButton'
import { formatContiForNotion } from '@/lib/notionClipboard'

interface Props {
  conti: ContiSet
  items: ContiItem[]
  onClose: () => void
}

function generateId(): string {
  return `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export default function ContiSheetEditor({ conti, items, onClose }: Props) {
  const [project, setProject] = useState<SheetProject | null>(null)
  const [currentPageIdx, setCurrentPageIdx] = useState(0)
  const [zoom, setZoom] = useState(70)
  const [mobilePane, setMobilePane] = useState<'tools' | 'canvas' | 'pages'>('canvas')
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null)
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([])
  const [cropMode, setCropMode] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)
  const imageUrlsRef = useRef<Record<string, string>>({})

  useEffect(() => {
    const saved = loadMockSheetProject(conti.id)
    if (saved) {
      const metaImages: UploadedImage[] = (saved.uploadedImages || []).map(
        ({ dataUrl: _d, ...rest }) => rest, // strip any leftover dataUrl
      )
      setUploadedImages(metaImages)
      setProject({
        ...saved,
        uploadedImages: metaImages,
        marginMm: saved.marginMm ?? 3,
      })
      // load blobs from IndexedDB → create object URLs
      loadBlobUrls(metaImages)
      return
    }
    const firstPage: SheetPage = { id: `page-1`, elements: [] }
    setProject({
      orientation: 'portrait',
      pages: [firstPage],
      uploadedImages: [],
      marginMm: 3,
    })
  }, [conti.id])

  async function loadBlobUrls(images: UploadedImage[]) {
    const urls: Record<string, string> = {}
    for (const img of images) {
      try {
        const blob = await loadImageBlob(img.id)
        if (blob) urls[img.id] = URL.createObjectURL(blob)
      } catch { /* blob missing — ignore */ }
    }
    // apply to state using the original images array
    setUploadedImages(
      images.map((u) => (urls[u.id] ? { ...u, dataUrl: urls[u.id] } : u)),
    )
    // store for cleanup
    imageUrlsRef.current = { ...imageUrlsRef.current, ...urls }
  }

  // unmount cleanup: revoke all object URLs
  useEffect(() => {
    return () => {
      Object.values(imageUrlsRef.current).forEach(URL.revokeObjectURL)
    }
  }, [])

  useEffect(() => {
    if (!project) return
    // strip dataUrl before persisting (images live in IndexedDB)
    const strippedImages = uploadedImages.map(
      ({ dataUrl: _d, ...rest }) => rest,
    )
    saveMockSheetProject(conti.id, { ...project, uploadedImages: strippedImages })
  }, [project, uploadedImages, conti.id])

  const currentPage = project?.pages[currentPageIdx]
  const selectedElement = currentPage?.elements.find((el) => el.id === selectedElementId)

  function pageOrientation(page: SheetPage): SheetOrientation {
    return page.orientation ?? project!.orientation
  }

  function handleOrientationChange(newOrientation: SheetOrientation) {
    if (!project || !currentPage || pageOrientation(currentPage) === newOrientation) return

    const oldW = (pageOrientation(currentPage) === 'portrait' ? 210 : 297) * SCALE_FACTOR
    const oldH = (pageOrientation(currentPage) === 'portrait' ? 297 : 210) * SCALE_FACTOR
    const newW = (newOrientation === 'portrait' ? 210 : 297) * SCALE_FACTOR
    const newH = (newOrientation === 'portrait' ? 297 : 210) * SCALE_FACTOR

    const sx = newW / oldW
    const sy = newH / oldH

    setProject((prev) => {
      if (!prev) return prev
      const pages = [...prev.pages]
      pages[currentPageIdx] = {
        ...pages[currentPageIdx],
        orientation: newOrientation,
        elements: pages[currentPageIdx].elements.map((el) => ({
          ...el,
          x: el.x * sx,
          y: el.y * sy,
          width: el.width * sx,
          height: el.height * sy,
        })),
      }
      return { ...prev, pages }
    })
    setTimeout(() => handleAutoArrange(), 0)
  }

  function handleMarginChange(delta: number) {
    if (!project) return
    const newMargin = Math.max(1, Math.min(10, (project.marginMm ?? 3) + delta))
    setProject({ ...project, marginMm: newMargin })
    setTimeout(() => handleAutoArrange(), 0)
  }

  function addPage() {
    if (!project) return
    const newPage: SheetPage = {
      id: `page-${project.pages.length + 1}`,
      elements: [],
      orientation: currentPage ? pageOrientation(currentPage) : undefined,
    }
    setProject({ ...project, pages: [...project.pages, newPage] })
    setCurrentPageIdx(project.pages.length)
  }

  function deletePage(idx: number) {
    if (!project || project.pages.length <= 1) return
    const next = project.pages.filter((_, i) => i !== idx)
    setProject({ ...project, pages: next })
    setCurrentPageIdx(Math.min(idx, next.length - 1))
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    const useIndexedDB = typeof window !== 'undefined' && window.indexedDB
    files.forEach((file) => {
      const id = generateId()
      // save raw blob to IndexedDB
      if (useIndexedDB) {
        saveImageBlob(id, file).catch(() => {})
      }

      // read as dataUrl for Image() to get natural dimensions
      const reader = new FileReader()
      reader.onload = () => {
        const img = new Image()
        img.onload = () => {
          const objectUrl = useIndexedDB ? URL.createObjectURL(file) : (reader.result as string)
          const newImage: UploadedImage = {
            id,
            name: file.name,
            dataUrl: objectUrl,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
          }
          if (useIndexedDB) {
            imageUrlsRef.current[id] = objectUrl
          }
          setUploadedImages((prev) => [...prev, newImage])
        }
        img.src = reader.result as string
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  function addImageToCanvas(imageId: string) {
    if (!project || !currentPage) return
    const img = uploadedImages.find((i) => i.id === imageId)
    if (!img) return

    const isPortrait = pageOrientation(currentPage) === 'portrait'
    const canvasW = (isPortrait ? 210 : 297) * SCALE_FACTOR
    const canvasH = (isPortrait ? 297 : 210) * SCALE_FACTOR

    const maxW = canvasW * 0.88
    const maxH = canvasH * 0.78
    const aspect = img.naturalWidth / img.naturalHeight

    let w = maxW
    let h = w / aspect
    if (h > maxH) {
      h = maxH
      w = h * aspect
    }

    const newEl: CanvasElementData = {
      id: generateId(),
      type: 'image',
      x: (canvasW - w) / 2,
      y: (canvasH - h) / 2,
      width: w,
      height: h,
      rotation: 0,
      imageId,
    }

    const updatedPages = [...project.pages]
    updatedPages[currentPageIdx] = {
      ...currentPage,
      elements: [...currentPage.elements, newEl],
    }
    setProject({ ...project, pages: updatedPages })
    setSelectedElementId(newEl.id)
  }

  function handleAddText() {
    if (!project || !currentPage) return
    const isPortrait = pageOrientation(currentPage) === 'portrait'
    const canvasW = (isPortrait ? 210 : 297) * SCALE_FACTOR
    const canvasH = (isPortrait ? 297 : 210) * SCALE_FACTOR
    const w = 200
    const h = 50
    const newEl: CanvasElementData = {
      id: generateId(),
      type: 'text',
      x: (canvasW - w) / 2,
      y: (canvasH - h) / 2,
      width: w,
      height: h,
      rotation: 0,
      text: '텍스트 입력',
      fontSize: 16,
    }
    const updatedPages = [...project.pages]
    updatedPages[currentPageIdx] = {
      ...currentPage,
      elements: [...currentPage.elements, newEl],
    }
    setProject({ ...project, pages: updatedPages })
    setSelectedElementId(newEl.id)
  }

  function handleGenerateChordChart(item: ContiItem) {
    if (!project || !currentPage) return
    const song = item.song
    if (!song?.lyrics) return

    const lyricLines = song.lyrics.split('\n')
    const chordLines = song.chords?.split('\n') || []
    const isPortrait = pageOrientation(currentPage) === 'portrait'
    const canvasW = (isPortrait ? 210 : 297) * SCALE_FACTOR
    const margin = (project.marginMm ?? 3) * SCALE_FACTOR
    const contentW = canvasW - margin * 2

    let chartText = `${song.title}`
    if (song.original_key) chartText += `  ·  ${song.original_key}`
    chartText += '\n\n'

    for (let i = 0; i < lyricLines.length; i++) {
      const lyric = lyricLines[i]
      const chord = chordLines[i] || ''
      if (!lyric && !chord) { chartText += '\n'; continue }
      if (chord) chartText += chord + '\n'
      chartText += lyric + '\n'
    }

    const lineCount = chartText.split('\n').length
    const lineHeight = 11 * 1.5
    const estHeight = Math.min(lineCount * lineHeight + 40, (isPortrait ? 297 : 210) * SCALE_FACTOR - margin * 2)

    const newEl: CanvasElementData = {
      id: generateId(),
      type: 'text',
      x: margin,
      y: margin + (currentPage.elements.length * 20),
      width: contentW,
      height: estHeight,
      rotation: 0,
      text: chartText,
      fontSize: 11,
      songId: song.id,
    }

    const updatedPages = [...project.pages]
    updatedPages[currentPageIdx] = {
      ...currentPage,
      elements: [...currentPage.elements, newEl],
    }
    setProject({ ...project, pages: updatedPages })
    setSelectedElementId(newEl.id)
  }

  function updateElement(id: string, updates: Partial<CanvasElementData>) {
    if (!project || !currentPage) return
    const updated = currentPage.elements.map((el) =>
      el.id === id ? { ...el, ...updates } : el
    )
    const pages = [...project.pages]
    pages[currentPageIdx] = { ...currentPage, elements: updated }
    setProject({ ...project, pages })
  }

  function deleteElement(id: string) {
    if (!project || !currentPage) return
    const updated = currentPage.elements.filter((el) => el.id !== id)
    const pages = [...project.pages]
    pages[currentPageIdx] = { ...currentPage, elements: updated }
    setProject({ ...project, pages })
    if (selectedElementId === id) setSelectedElementId(null)
  }

  // 이미지 클릭 시 그 위치에서 즉시 분할
  function handleSplit(id: string, splitAt: number) {
    if (!project || !currentPage) return
    const el = currentPage.elements.find((e) => e.id === id)
    if (!el || el.type !== 'image') return
    const cropTop = el.cropTop || 0
    const cropBottom = el.cropBottom || 0
    const visibleRange = 100 - cropTop - cropBottom
    if (visibleRange <= 0) return
    const relSplit = Math.min(Math.max((splitAt - cropTop) / visibleRange, 0.05), 0.95)

    const topPart: CanvasElementData = {
      ...el,
      id: generateId(),
      height: el.height * relSplit,
    }

    const botPart: CanvasElementData = {
      ...el,
      id: generateId(),
      y: el.y + topPart.height + 2,
      cropTop: splitAt,
      height: el.height * (1 - relSplit),
    }

    const updated = currentPage.elements.map((e) =>
      e.id === el.id ? topPart : e
    )
    updated.push(botPart)

    const pages = [...project.pages]
    pages[currentPageIdx] = { ...currentPage, elements: updated }
    setProject({ ...project, pages })
    setSelectedElementId(topPart.id)
    setCropMode(false)
  }

  function handleAutoArrange() {
    if (!project || !currentPage) return
    const imgEls = currentPage.elements.filter((el) => el.type === 'image')
    if (imgEls.length === 0) return

    const isPortrait = pageOrientation(currentPage) === 'portrait'
    const canvasW = (isPortrait ? 210 : 297) * SCALE_FACTOR
    const canvasH = (isPortrait ? 297 : 210) * SCALE_FACTOR
    const margin = (project.marginMm ?? 3) * SCALE_FACTOR
    const availableW = canvasW - margin * 2
    const availableH = canvasH - margin * 2
    const gap = (project.marginMm ?? 3) * 0.5 * SCALE_FACTOR

    function getBestFit(slotW: number, slotH: number) {
      return (el: CanvasElementData) => {
        const img = uploadedImages.find((i) => i.id === el.imageId)
        const aspect = img && img.naturalWidth && img.naturalHeight
          ? img.naturalWidth / img.naturalHeight : 1
        let w = slotW, h = w / aspect
        if (h > slotH) {
          h = slotH
          w = h * aspect
        }
        return { ...el, calcW: w, calcH: h }
      }
    }

    if (isPortrait) {
      const cols = imgEls.length <= 2 ? 1 : 2
      const colW = (availableW - gap * (cols - 1)) / cols
      const sized = imgEls.map(getBestFit(colW, availableH))
      let totalH = 0
      for (let i = 0; i < sized.length; i += cols) {
        const rowH = Math.max(...sized.slice(i, i + cols).map((e) => e.calcH))
        totalH += (i > 0 ? gap : 0) + rowH
      }
      const scale = totalH > availableH ? availableH / totalH : 1

      // Pre-calculate row Y positions and item sizes
      const rowLayouts: { y: number; ids: string[] }[] = []
      const itemSizes = new Map<string, { w: number; h: number }>()
      let yPos = margin, ri = 0

      while (ri < sized.length) {
        const rowItems = sized.slice(ri, ri + cols)
        const rowY = yPos
        const rowIds: string[] = []
        let rowItemH = 0
        for (const item of rowItems) {
          const w = item.calcW * scale
          const h = item.calcH * scale
          itemSizes.set(item.id, { w, h })
          rowIds.push(item.id)
          rowItemH = Math.max(rowItemH, h)
        }
        rowLayouts.push({ y: rowY, ids: rowIds })
        yPos += rowItemH + gap * scale
        ri += cols
      }

      const updated = currentPage.elements.map((el) => {
        if (el.type !== 'image') return el
        const size = itemSizes.get(el.id)
        if (!size) return el
        const row = rowLayouts.find((r) => r.ids.includes(el.id))
        if (!row) return el
        const rowW = row.ids.reduce((sum, id, i) => {
          const s = itemSizes.get(id)!
          return sum + (i > 0 ? gap * scale : 0) + s.w
        }, 0)
        let sx = (canvasW - rowW) / 2
        for (const id of row.ids) {
          if (id === el.id) break
          sx += itemSizes.get(id)!.w + gap * scale
        }
        return {
          ...el, x: sx, y: row.y,
          width: size.w, height: size.h,
          cropTop: 0, cropBottom: 0, rotation: 0,
        }
      })

      setProject((prev) => {
        if (!prev) return prev
        const pages = [...prev.pages]
        pages[currentPageIdx] = { ...pages[currentPageIdx], elements: updated }
        return { ...prev, pages }
      })
    } else {
      const colW = (availableW - gap) / 2
      const sized = imgEls.map(getBestFit(colW, availableH))
      const nonImages = currentPage.elements.filter((el) => el.type !== 'image')

      const placePair = (pairItems: Array<CanvasElementData & { calcW: number; calcH: number }>) => {
        const rowH = Math.max(...pairItems.map((e) => e.calcH), 0)
        const scale = rowH > availableH ? availableH / rowH : 1
        const totalW = pairItems.reduce((sum, item, i) => sum + (i > 0 ? gap * scale : 0) + item.calcW * scale, 0)
        let x = (canvasW - totalW) / 2
        return pairItems.map((item) => {
          const w = item.calcW * scale
          const h = item.calcH * scale
          const result: CanvasElementData = {
            ...item, x, y: margin, width: w, height: h,
            cropTop: 0, cropBottom: 0, rotation: 0,
          }
          x += w + gap * scale
          return result
        })
      }

      const pages = [...project.pages]

      const firstPair = sized.slice(0, 2)
      const firstPlaced = placePair(firstPair)
      pages[currentPageIdx] = { ...pages[currentPageIdx], elements: [...nonImages, ...firstPlaced] }

      for (let i = 2; i < sized.length; i += 2) {
        const pair = sized.slice(i, i + 2)
        const placed = placePair(pair)
        pages.push({ id: `page-${pages.length + 1}`, elements: placed })
      }

      setProject((prev) => prev ? { ...prev, pages } : prev)
    }
  }

  function exportPdf() {
    if (!canvasRef.current) return
    setCropMode(false)
    setTimeout(() => {
      import('html2canvas').then(({ default: html2canvas }) => {
        import('jspdf').then(({ jsPDF }) => {
          const pages = project!.pages
          const firstOrient = pageOrientation(pages[0]) === 'landscape' ? 'l' : 'p'
          const pdf = new jsPDF(firstOrient, 'mm', 'a4')

          const renderNext = (idx: number) => {
            if (idx >= pages.length) {
              pdf.save(`${conti.title}_악보.pdf`)
              return
            }
            setCurrentPageIdx(idx)
            setTimeout(() => {
              if (!canvasRef.current) { renderNext(idx + 1); return }
              html2canvas(canvasRef.current, {
                scale: 2, useCORS: true, backgroundColor: '#ffffff',
              }).then((canvas) => {
                const imgData = canvas.toDataURL('image/png')
                if (idx > 0) {
                  const orient = pageOrientation(pages[idx]) === 'landscape' ? 'l' : 'p'
                  pdf.addPage([297, 210], orient)
                }
                const orient = pageOrientation(pages[idx]) === 'landscape' ? 'l' : 'p'
                const pdfW = orient === 'l' ? 297 : 210
                const pdfH = orient === 'l' ? 210 : 297
                pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH)
                renderNext(idx + 1)
              })
            }, 400)
          }
          renderNext(0)
        })
      })
    }, 100)
  }

  function deleteUploadedImage(id: string) {
    setUploadedImages((prev) => prev.filter((img) => img.id !== id))
    // clean up IndexedDB
    deleteImageBlob(id).catch(() => {})
    // revoke object URL
    const url = imageUrlsRef.current[id]
    if (url) {
      URL.revokeObjectURL(url)
      delete imageUrlsRef.current[id]
    }
    // also remove from canvas elements
    if (!project || !currentPage) return
    const filtered = currentPage.elements.filter((el) => el.imageId !== id)
    const pages = [...project.pages]
    pages[currentPageIdx] = { ...currentPage, elements: filtered }
    setProject({ ...project, pages })
  }

  function exitCropMode() {
    setCropMode(false)
  }

  if (!project) return null

  const lyricSongs = items.filter((item) => item.song?.lyrics)

  return (
    <div className="flex flex-col w-full h-full bg-[#090D18] text-[#F8F6F1] relative">
      {/* ─── 상단 편집 툴바 ─── */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.08] bg-[#101626] flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl bg-[#131B2E] hover:bg-[#18223A] border border-white/[0.08] text-[#A3ADC2] hover:text-[#F8F6F1] text-[12.5px] font-semibold transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">목록</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <WorshipTypeBadge type={conti.worship_type} size="xs" className="hidden sm:inline-flex" />
            <h1 className="text-[14.5px] font-bold text-[#F8F6F1] truncate max-w-[160px] sm:max-w-xs md:max-w-md break-keep">
              {conti.title}
            </h1>
            {conti.date && (
              <span className="hidden lg:inline text-[11.5px] text-[#6C768D] font-medium tabular-nums shrink-0">
                {conti.date}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* 자르기 모드 토글 (이미지 요소 선택 시 활성화) */}
          {selectedElement?.type === 'image' && !cropMode && (
            <button
              type="button"
              onClick={() => setCropMode(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#F5B942]/15 hover:bg-[#F5B942]/25 text-[#F5B942] text-[12px] font-semibold transition-colors border border-[#F5B942]/30"
            >
              <Scissors className="w-3.5 h-3.5" />
              자르기
            </button>
          )}
          {cropMode && (
            <button
              type="button"
              onClick={exitCropMode}
              className="px-3 py-1.5 min-h-[36px] rounded-xl bg-[#131B2E] hover:bg-[#18223A] text-[#F8F6F1] text-[12px] font-semibold transition-colors border border-white/[0.12]"
            >
              자르기 취소
            </button>
          )}

          {!cropMode && (
            <button
              type="button"
              onClick={handleAutoArrange}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#131B2E] hover:bg-[#18223A] text-[#A3ADC2] hover:text-[#F8F6F1] text-[12px] font-semibold transition-colors border border-white/[0.08]"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#F5B942]" />
              <span className="hidden sm:inline">자동 배열</span>
            </button>
          )}

          {/* 줌 컨트롤 */}
          <div className="flex items-center gap-0.5 bg-[#131B2E] rounded-xl px-1.5 py-1 border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(30, z - 10))}
              aria-label="축소"
              className="p-1 rounded-lg hover:bg-white/[0.08] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11.5px] font-semibold text-[#F8F6F1] w-10 text-center tabular-nums">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(200, z + 10))}
              aria-label="확대"
              className="p-1 rounded-lg hover:bg-white/[0.08] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(80)}
              aria-label="기본 배율"
              className="p-1 rounded-lg hover:bg-white/[0.08] text-[#6C768D] hover:text-[#F8F6F1] transition-colors"
              title="원래대로 (80%)"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* 팀 배정 */}
          <Link
            href="/conti/teams"
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#131B2E] hover:bg-[#18223A] text-[#A3ADC2] hover:text-[#F8F6F1] text-[12px] font-semibold transition-colors border border-white/[0.08]"
          >
            <Users className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">팀 배정</span>
          </Link>

          {/* 노션 세컨드 브레인 복사 */}
          <NotionCopyButton
            data={() => formatContiForNotion(conti, items)}
            variant="compact"
            className="!bg-[#131B2E] hover:!bg-[#18223A] !text-[#D6DCE8] hover:!text-[#F8F6F1] !border-white/[0.1] hover:!border-white/[0.18] !text-[12px] !py-1.5 !px-3 !rounded-xl [&_span]:!text-current"
          />

          {/* PDF 내보내기 */}
          <button
            type="button"
            onClick={exportPdf}
            className="flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] text-[12px] font-bold transition-colors shadow-[0_2px_12px_rgba(245,185,66,0.28)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF 내보내기</span>
          </button>
        </div>
      </div>

      {/* ─── 모바일 패널 전환 탭 ─── */}
      <div className="md:hidden flex items-center gap-1 px-3 py-2 bg-[#FAF9F6] border-b border-[#E6E2D9]">
        {(
          [
            { id: 'tools', label: '악보 도구' },
            { id: 'canvas', label: 'A4 편집기' },
            { id: 'pages', label: `페이지 (${project?.pages.length || 1})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobilePane(tab.id)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mobilePane === tab.id
                ? 'bg-[#2F483B] text-white'
                : 'bg-white text-[#57534E] border border-[#E6E2D9]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── 본문 ─── */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* 왼쪽: 악보 이미지 & 텍스트 도구 */}
        <div className={`${mobilePane === 'tools' ? 'flex w-full' : 'hidden'} md:flex md:w-56 lg:w-60 flex-shrink-0 border-r border-white/[0.08] bg-[#101626] flex-col`}>
          <div className="p-3 border-b border-white/[0.08] space-y-2">
            <label className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-dashed border-white/[0.18] bg-[#131B2E]/60 hover:bg-[#18223A] hover:border-[#F5B942]/50 cursor-pointer transition-all text-[#A3ADC2] hover:text-[#F5B942]">
              <FolderOpen className="w-4 h-4" />
              <span className="text-[12px] font-semibold">악보 이미지 불러오기</span>
              <input type="file" accept="image/*" multiple onChange={handleImport} className="hidden" />
            </label>

            <button
              type="button"
              onClick={handleAddText}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#131B2E] hover:bg-[#18223A] border border-white/[0.08] hover:border-[#F5B942]/40 cursor-pointer transition-all text-[#A3ADC2] hover:text-[#F8F6F1] w-full"
            >
              <Type className="w-4 h-4 text-[#F5B942]" />
              <span className="text-[12px] font-semibold">텍스트 박스 추가</span>
            </button>
          </div>

          {lyricSongs.length > 0 && (
            <div className="px-3 py-2.5 border-b border-white/[0.08] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#6C768D]">
                <Music className="w-3 h-3 text-[#F5B942]" />
                <span>코드 악보 생성</span>
              </div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {lyricSongs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGenerateChordChart(item)}
                    className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#131B2E] hover:bg-[#18223A] border border-white/[0.06] text-left text-[11.5px] text-[#D6DCE8] hover:text-[#F5B942] transition-colors truncate"
                  >
                    <FileText className="w-3 h-3 shrink-0 text-[#6C768D]" />
                    <span className="truncate">{item.song?.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {uploadedImages.length === 0 ? (
              <div className="text-center py-8 px-3 rounded-xl bg-[#0D1322]/60 border border-white/[0.05]">
                <FolderOpen className="w-6 h-6 text-[#6C768D] mx-auto mb-2" />
                <p className="text-[11.5px] text-[#6C768D] leading-relaxed break-keep">
                  불러온 악보가 없습니다.<br />
                  위 버튼으로 악보 이미지를<br />
                  추가해 캔버스에 배치하세요.
                </p>
              </div>
            ) : (
              uploadedImages.map((img) => (
                <div
                  key={img.id}
                  className="group relative rounded-xl overflow-hidden border border-white/[0.08] hover:border-[#F5B942]/40 bg-[#131B2E] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => addImageToCanvas(img.id)}
                    className="w-full aspect-[3/4] overflow-hidden block bg-white/5"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </button>
                  <div className="px-2 py-1.5 flex items-center justify-between gap-1 bg-[#0D1322]/80">
                    <span className="text-[10.5px] text-[#A3ADC2] truncate flex-1">{img.name}</span>
                    <button
                      type="button"
                      onClick={() => deleteUploadedImage(img.id)}
                      aria-label="이미지 삭제"
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-white/[0.08] text-[#6C768D] hover:text-rose-400 transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 중앙: A4 캔버스 스테이지 */}
        <div
          className={`${mobilePane === 'canvas' ? 'block' : 'hidden'} md:block flex-1 min-w-0 overflow-auto bg-[#F4F1EA] p-4 sm:p-8`}
          style={{
            backgroundImage: 'radial-gradient(rgba(22,22,20,0.06) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <div className="min-h-full flex items-start justify-center">
            {currentPage && (
              <A4Canvas
                ref={canvasRef}
                page={currentPage}
                orientation={pageOrientation(currentPage)}
                zoom={zoom}
                selectedElementId={selectedElementId}
                uploadedImages={uploadedImages}
                cropMode={cropMode}
                onSelectElement={setSelectedElementId}
                onUpdateElement={updateElement}
                onDeleteElement={deleteElement}
                onSplitElement={cropMode ? handleSplit : undefined}
              />
            )}
          </div>
        </div>

        {/* 오른쪽: 페이지 네비게이터 */}
        <div className={`${mobilePane === 'pages' ? 'flex w-full' : 'hidden'} md:flex md:w-48 lg:w-52 flex-shrink-0 border-l border-white/[0.08] bg-[#101626] flex-col`}>
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/[0.08]">
            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] font-bold text-[#F8F6F1]">페이지</span>
              <div className="flex items-center gap-0.5 bg-[#0D1322] rounded-lg p-0.5 border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => handleOrientationChange('portrait')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    currentPage && pageOrientation(currentPage) === 'portrait'
                      ? 'bg-[#F5B942] text-[#0B1020] shadow-sm'
                      : 'text-[#A3ADC2] hover:text-[#F8F6F1]'
                  }`}
                >
                  세로
                </button>
                <button
                  type="button"
                  onClick={() => handleOrientationChange('landscape')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    currentPage && pageOrientation(currentPage) === 'landscape'
                      ? 'bg-[#F5B942] text-[#0B1020] shadow-sm'
                      : 'text-[#A3ADC2] hover:text-[#F8F6F1]'
                  }`}
                >
                  가로
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={addPage}
              className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-[#F5B942]/[0.12] hover:bg-[#F5B942]/20 border border-[#F5B942]/25 text-[#F5B942] text-[10.5px] font-bold transition-colors"
            >
              <Plus className="w-2.5 h-2.5" /> 추가
            </button>
          </div>

          <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.08]">
            <span className="text-[11px] font-medium text-[#A3ADC2]">여백</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMarginChange(-1)}
                className="w-6 h-6 rounded-lg flex items-center justify-center text-[12px] font-bold bg-[#131B2E] hover:bg-[#18223A] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors border border-white/[0.08]"
              >
                −
              </button>
              <span className="text-[11.5px] font-semibold text-[#F8F6F1] w-9 text-center tabular-nums">
                {project.marginMm ?? 3}mm
              </span>
              <button
                type="button"
                onClick={() => handleMarginChange(1)}
                className="w-6 h-6 rounded-lg flex items-center justify-center text-[12px] font-bold bg-[#131B2E] hover:bg-[#18223A] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors border border-white/[0.08]"
              >
                +
              </button>
            </div>
          </div>

          {selectedElement?.type === 'text' && (
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.08]">
              <span className="text-[11px] font-medium text-[#A3ADC2]">글자 크기</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const fs = Math.max(8, (selectedElement.fontSize || 16) - 2)
                    updateElement(selectedElement.id, { fontSize: fs })
                  }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[12px] font-bold bg-[#131B2E] hover:bg-[#18223A] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors border border-white/[0.08]"
                >
                  −
                </button>
                <span className="text-[11.5px] font-semibold text-[#F8F6F1] w-9 text-center tabular-nums">
                  {selectedElement.fontSize || 16}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const fs = Math.min(72, (selectedElement.fontSize || 16) + 2)
                    updateElement(selectedElement.id, { fontSize: fs })
                  }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[12px] font-bold bg-[#131B2E] hover:bg-[#18223A] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors border border-white/[0.08]"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
            {project.pages.map((page, idx) => {
              const isActive = idx === currentPageIdx
              return (
                <div
                  key={page.id}
                  onClick={() => setCurrentPageIdx(idx)}
                  className={`cursor-pointer rounded-xl border overflow-hidden transition-all group ${
                    isActive
                      ? 'border-[#F5B942]/70 ring-1 ring-[#F5B942]/30 shadow-[0_4px_14px_rgba(245,185,66,0.12)]'
                      : 'border-white/[0.08] hover:border-white/[0.22]'
                  }`}
                >
                  <div className={`${pageOrientation(page) === 'portrait' ? 'aspect-[210/297]' : 'aspect-[297/210]'} bg-white relative overflow-hidden`}>
                    {(() => {
                      const cw = (pageOrientation(page) === 'portrait' ? 210 : 297) * SCALE_FACTOR
                      const ch = (pageOrientation(page) === 'portrait' ? 297 : 210) * SCALE_FACTOR
                      const images = page.elements.filter(el => el.type === 'image')
                      if (images.length === 0) {
                        return (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-[9px] text-slate-400 font-medium">빈 페이지</span>
                          </div>
                        )
                      }
                      return (
                        <svg viewBox={`0 0 ${cw} ${ch}`} preserveAspectRatio="xMidYMid meet" className="w-full h-full">
                          {images.map(el => {
                            const imgData = el.imageId ? uploadedImages.find(i => i.id === el.imageId)?.dataUrl : undefined
                            if (!imgData) return null
                            return <image key={el.id} href={imgData} x={el.x} y={el.y} width={el.width} height={el.height} preserveAspectRatio="xMidYMid slice" />
                          })}
                        </svg>
                      )
                    })()}
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 bg-[#131B2E]">
                    <span className={`text-[10px] font-semibold truncate ${isActive ? 'text-[#F5B942]' : 'text-[#A3ADC2]'}`}>
                      {(() => {
                        const songEl = page.elements.find(el => el.songId)
                        const songItem = songEl ? items.find(i => i.song?.id === songEl.songId) : undefined
                        if (songItem?.song) return `${items.indexOf(songItem) + 1}. ${songItem.song.title}`
                        return `${idx + 1}페이지`
                      })()}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); deletePage(idx) }}
                      className={`flex items-center gap-0.5 p-0.5 rounded transition-all ${
                        project.pages.length <= 1
                          ? 'opacity-0 pointer-events-none'
                          : 'opacity-0 group-hover:opacity-100 text-rose-400/80 hover:text-rose-300'
                      }`}
                      disabled={project.pages.length <= 1}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span className="text-[9px]">삭제</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 분할 모드 안내 */}
      {cropMode && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#131B2E]/95 border border-[#F5B942]/45 text-[#F5B942] text-[12px] font-semibold backdrop-blur-md shadow-2xl">
          원하는 위치에 마우스를 올리고 클릭하면 그 자리에서 분할됩니다
        </div>
      )}
    </div>
  )
}
