'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  AlertCircle,
  RefreshCw,
  Menu,
  LayoutGrid,
  List,
  Plus,
  Presentation,
  Sparkles,
  X,
  UploadCloud,
  ArrowLeft,
  BookOpen,
  Share2,
  FolderOpen,
  CheckCircle2,
  FileText,
  MessageSquare,
  Image as ImageIcon,
  Mic,
  Smartphone,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import ResultTabs from '@/components/ResultTabs'
import GenerateButton from '@/components/GenerateButton'
import Toast from '@/components/Toast'
import FileUpload from '@/components/FileUpload'
import type { SermonRecord, GenerationItem, GenerationState } from '@/types'

const SummarySection = dynamic(() => import('@/components/SummarySection'), { ssr: false })
const GroupDiscussionSection = dynamic(() => import('@/components/GroupDiscussionSection'), { ssr: false })
const CardNewsSection = dynamic(() => import('@/components/CardNewsSection'), { ssr: false })
const SermonScriptSection = dynamic(() => import('@/components/SermonScriptSection'), { ssr: false })
const ShortsScriptSection = dynamic(() => import('@/components/ShortsScriptSection'), { ssr: false })
const PPTSection = dynamic(() => import('@/components/PPTSection'), { ssr: false })
const WorkspaceSidebar = dynamic(() => import('@/components/WorkspaceSidebar'), { ssr: false })

const TABS = [
  { id: 'summary', label: '📄 요약' },
  { id: 'groupDiscussion', label: '💬 나눔' },
  { id: 'cardNews', label: '🎴 카드뉴스' },
  { id: 'sermonScript', label: '🎙️ 유튜브 설교대본' },
  { id: 'shortsScript', label: '📱 유튜브 쇼츠대본' },
]

const WORKFLOW_PREVIEWS = [
  { icon: FileText, title: '설교 핵심 요약', desc: '주제·대지·적용을 한눈에 정리' },
  { icon: MessageSquare, title: '소그룹 나눔 질문', desc: '구역·셀모임용 연령별 나눔지' },
  { icon: ImageIcon, title: 'SNS 카드뉴스', desc: '주중 묵상 공유용 슬라이드 기획' },
  { icon: Mic, title: '유튜브 설교대본', desc: '온라인 설교·영상 메시지 대본' },
  { icon: Smartphone, title: '유튜브 쇼츠대본', desc: '1분 핵심 요약 쇼츠 스크립트' },
  { icon: Presentation, title: '예배 PPT 스튜디오', desc: '16:9 예배용 슬라이드 자동 제작' },
]

type ViewMode = 'tabs' | 'all'

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-[#FAF9F6] px-4">
          <div className="bg-white border border-[#E6E2D9] p-8 rounded-md text-center max-w-xs w-full shadow-[0_1px_3px_rgba(22,22,20,0.04)]">
            <div className="relative w-10 h-10 mx-auto mb-4">
              <div className="absolute inset-0 rounded-full border-2 border-[#E6E2D9]" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#161614] animate-spin" />
            </div>
            <p className="text-[14px] font-medium text-[#57534E] break-keep">
              설교 워크스페이스를 준비하고 있습니다...
            </p>
          </div>
        </div>
      }
    >
      <WorkspacePage />
    </Suspense>
  )
}

function WorkspacePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sermonId = searchParams.get('id')

  const [sermon, setSermon] = useState<SermonRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('summary')
  const [viewMode, setViewMode] = useState<ViewMode>('tabs')
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)

  const [generationStates, setGenerationStates] = useState<Record<string, GenerationState>>({})
  const [generatingItem, setGeneratingItem] = useState<string | null>(null)
  const [kakaoLoaded, setKakaoLoaded] = useState(false)

  useEffect(() => {
    const loadKakao = async () => {
      if (typeof window !== 'undefined' && !(window as any).Kakao) {
        const script = document.createElement('script')
        script.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js'
        script.integrity = 'sha384-TiCUE00h649CAMonG018J2ujOgDKW/kVWlChEuu4jK2vxfAAD0eZxzCKakxg55G4'
        script.crossOrigin = 'anonymous'
        script.onload = () => {
          const key = process.env.NEXT_PUBLIC_KAKAO_KEY
          if (key && !(window as any).Kakao.isInitialized()) {
            ;(window as any).Kakao.init(key)
          }
          setKakaoLoaded(true)
        }
        document.head.appendChild(script)
      } else {
        setKakaoLoaded(true)
      }
    }
    loadKakao()
  }, [])

  useEffect(() => {
    if (!showUploadModal) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUploadModal(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [showUploadModal])

  const loadSermon = useCallback(async () => {
    if (!sermonId) {
      setSermon(null)
      setError(null)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 15000)
      const res = await fetch(`/api/sermons/${sermonId}`, { signal: controller.signal })
      clearTimeout(timeout)
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || '데이터를 불러올 수 없습니다.')
      }
      const data = await res.json()
      setSermon(data.data)
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError('요청 시간이 초과되었습니다. 서버 연결을 확인해주세요.')
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }, [sermonId])

  useEffect(() => {
    loadSermon()
  }, [loadSermon])

  const tabDoneCount = TABS.filter((tab) => (sermon?.result as any)?.[tab.id]).length

  const handleGenerate = async (item: GenerationItem) => {
    if (!sermonId || generatingItem) return
    setGeneratingItem(item)
    setGenerationStates((prev) => ({ ...prev, [item]: { status: 'generating' } }))
    try {
      const res = await fetch('/api/upload', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sermonId,
          text: sermon?.raw_text,
          item,
          idempotency_key: crypto.randomUUID(),
        }),
      })
      const data = await res.json()
      if (!data.success) {
        if (data.block_reason) {
          setToast({ visible: true, message: data.error + ' 요금제를 확인해주세요.', type: 'error' })
        }
        throw new Error(data.error || '생성 실패')
      }
      const { success: _s, deduction, remaining, ...newResult } = data
      setSermon((prev) => (prev ? { ...prev, result: { ...prev.result, ...newResult } } : prev))
      setGenerationStates((prev) => ({ ...prev, [item]: { status: 'done' } }))
      if (deduction && remaining !== undefined) {
        setToast({ visible: true, message: `분석 완료! (남은 횟수: ${remaining}회)`, type: 'success' })
      }
    } catch (err: any) {
      setGenerationStates((prev) => ({
        ...prev,
        [item]: { status: 'error', error: err.message },
      }))
    } finally {
      setGeneratingItem(null)
    }
  }

  const handleShare = async () => {
    const url = `${window.location.origin}/share/${sermonId}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: sermon?.title || '설교 콘텐츠',
          text: sermon?.result?.summary?.intro || '설교 콘텐츠를 확인해보세요',
          url,
        })
        return
      }
      if (kakaoLoaded && (window as any).Kakao?.Share) {
        ;(window as any).Kakao.Share.sendDefault({
          objectType: 'feed',
          content: {
            title: sermon?.title || '설교 콘텐츠',
            description: sermon?.result?.summary?.intro || '',
            imageUrl: `${window.location.origin}/og-image.png`,
            link: { mobileWebUrl: url, webUrl: url },
          },
        })
        return
      }
      await navigator.clipboard.writeText(url)
      setToast({ visible: true, message: '공유 링크가 복사되었습니다.', type: 'success' })
    } catch {}
  }

  const handleDownloadPPT = async () => {
    if (!sermonId) return
    try {
      const res = await fetch(`/api/ppt/${sermonId}`)
      if (!res.ok) throw new Error('PPT 생성 실패')
      const blob = await res.blob()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `sermon-${sermonId}.pptx`
      link.click()
      URL.revokeObjectURL(link.href)
    } catch (err: any) {
      setToast({ visible: true, message: err.message || 'PPT 다운로드 실패', type: 'error' })
    }
  }

  const handleUploadSuccess = (newSermonId: string) => {
    setShowUploadModal(false)
    router.push(`/workspace?id=${newSermonId}`)
  }

  const uploadModal = showUploadModal ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161614]/40 backdrop-blur-[2px] px-4"
      onClick={() => setShowUploadModal(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
        className="w-full max-w-2xl bg-white border border-[#E6E2D9] rounded-md shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
          <div>
            <h2 id="upload-modal-title" className="font-editorial text-[16px] font-semibold text-[#161614] break-keep">
              새 설교 원고 업로드
            </h2>
            <p className="text-[12.5px] text-[#57534E] mt-0.5 break-keep">
              PDF, TXT, DOCX 파일을 업로드하면 6종 사역 콘텐츠를 자동 구성합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowUploadModal(false)}
            aria-label="업로드 창 닫기"
            className="w-9 h-9 rounded-md text-[#57534E] hover:text-[#161614] hover:bg-white border border-transparent hover:border-[#E6E2D9] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 sm:p-6">
          <FileUpload onSuccess={handleUploadSuccess} />
        </div>
      </div>
    </div>
  ) : null

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-[#FAF9F6] px-4">
        <div className="bg-white border border-[#E6E2D9] p-8 rounded-md text-center max-w-xs w-full shadow-[0_1px_3px_rgba(22,22,20,0.04)]">
          <div className="relative w-10 h-10 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-2 border-[#E6E2D9]" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#161614] animate-spin" />
          </div>
          <p className="text-[14px] font-medium text-[#57534E] break-keep">
            설교 콘텐츠를 불러오는 중...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white border border-[#E6E2D9] p-7 sm:p-9 rounded-md shadow-[0_2px_12px_rgba(22,22,20,0.04)] text-center">
          <div className="w-12 h-12 rounded-md bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-5">
            <AlertCircle className="w-5 h-5 text-rose-700" aria-hidden="true" />
          </div>
          <h2 className="font-editorial font-semibold text-[20px] text-[#161614] mb-2 break-keep">
            설교를 불러올 수 없습니다
          </h2>
          <p className="text-[14.5px] text-[#57534E] mb-6 leading-relaxed break-keep">
            {error}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={loadSermon}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2.5 text-[14px] font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              다시 불러오기
            </button>
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] px-5 py-2.5 text-[14px] font-medium transition-colors"
            >
              <Plus className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
              새 설교 업로드
            </button>
            <Link
              href="/dashboard/sermons/uploaded"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-white hover:bg-[#F4F1EA] text-[#57534E] hover:text-[#161614] border border-[#E6E2D9] px-5 py-2.5 text-[14px] font-medium transition-colors"
            >
              <FolderOpen className="w-4 h-4" aria-hidden="true" />
              보관함
            </Link>
          </div>
        </div>
        {uploadModal}
      </div>
    )
  }

  if (!sermon) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] text-[#161614] px-4 py-10 sm:py-16 break-keep">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white border border-[#E6E2D9] rounded-md p-6 sm:p-10 shadow-[0_2px_12px_rgba(22,22,20,0.03)] text-center">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E] mb-3">
              SERMON STUDIO · 6-IN-1 WORKSPACE
            </p>

            <h1 className="font-editorial text-[22px] sm:text-[28px] font-medium text-[#161614] tracking-[-0.02em]">
              설교 원고 하나로 사역 자료를 완성하세요
            </h1>
            <p className="text-[14.5px] sm:text-[15.5px] text-[#57534E] mt-3 max-w-xl mx-auto leading-[1.75]">
              설교 원고(PDF · DOCX · TXT)를 올리시면 요약, 소그룹 나눔 질문, 카드뉴스, 유튜브 대본, 쇼츠, 예배 PPT까지 한 공간에서 정리하고 노션으로 바로 복사할 수 있습니다.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowUploadModal(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-6 py-3 text-[14.5px] font-medium transition-colors"
              >
                <UploadCloud className="w-4 h-4" aria-hidden="true" />
                새 설교 원고 업로드
              </button>
              <Link
                href="/dashboard/sermons/uploaded"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] px-5 py-3 text-[14.5px] font-medium transition-colors"
              >
                <FolderOpen className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                업로드된 설교 열기
              </Link>
              <Link
                href="/ppt-studio"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-white hover:bg-[#F4F1EA] text-[#57534E] hover:text-[#161614] border border-[#E6E2D9] px-5 py-3 text-[14.5px] font-medium transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                AI PPT 스튜디오
              </Link>
            </div>
          </div>

          {/* 6-in-1 Workflow Overview */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {WORKFLOW_PREVIEWS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#E6E2D9] rounded-md p-4 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-editorial text-[14px] font-semibold text-[#161614]">{item.title}</h3>
                    <p className="text-[12px] text-[#57534E] mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>설교 대시보드로 돌아가기</span>
            </Link>
          </div>
        </div>

        {uploadModal}
      </div>
    )
  }

  const result = sermon.result as any

  const renderSection = (tabId: string) => {
    const state = generationStates[tabId as GenerationItem]
    const status = state?.status || (result?.[tabId] ? 'done' : 'idle')

    if (status === 'idle' || status === 'generating' || status === 'error') {
      return (
        <GenerateButton
          itemId={tabId as GenerationItem}
          label={TABS.find((t) => t.id === tabId)?.label.replace(/^[^\s]+\s/, '') || ''}
          status={status}
          error={state?.error}
          onGenerate={handleGenerate}
          onRetry={handleGenerate}
        />
      )
    }

    switch (tabId) {
      case 'summary':
        return result.summary ? <SummarySection data={result.summary} /> : null
      case 'groupDiscussion':
        return result.groupDiscussion ? (
          <GroupDiscussionSection data={result.groupDiscussion} passageText={result.summary?.passage_text || ''} />
        ) : null
      case 'cardNews':
        return result.cardNews ? <CardNewsSection data={result.cardNews} /> : null
      case 'sermonScript':
        return result.sermonScript ? <SermonScriptSection data={result.sermonScript} /> : null
      case 'shortsScript':
        return result.shortsScript ? <ShortsScriptSection data={result.shortsScript} /> : null
      case 'pptData':
        return result.pptData ? <PPTSection data={result.pptData} sermonId={sermonId || ''} /> : null
      default:
        return null
    }
  }

  return (
    <div className="flex justify-center min-h-[calc(100vh-4rem)] relative bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="flex w-full max-w-7xl z-10 min-w-0">
        {/* 사이드바 */}
        <WorkspaceSidebar
          sermon={sermon}
          sermonId={sermonId || undefined}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onShare={handleShare}
          onDownloadPPT={handleDownloadPPT}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* 메인 컨텐츠 */}
        <div className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {/* 상단 유틸리티 경로 */}
            <div className="flex items-center justify-between gap-2 mb-4 text-[12.5px] text-[#57534E]">
              <Link
                href="/dashboard/sermons/uploaded"
                className="inline-flex items-center gap-1.5 font-medium hover:text-[#161614] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>업로드된 설교 목록</span>
              </Link>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E6E2D9] text-[12px] font-medium text-[#57534E]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2F483B]" aria-hidden="true" />
                <span>
                  생성 완료 <strong className="text-[#161614] tabular-nums">{tabDoneCount}</strong> / {TABS.length}
                </span>
              </div>
            </div>

            {/* 상단 설교 헤더 카드 */}
            <div className="mb-6 p-5 sm:p-7 bg-white border border-[#E6E2D9] rounded-md shadow-[0_1px_3px_rgba(22,22,20,0.03)] animate-in">
              <div className="flex items-start gap-3">
                {/* 모바일 햄버거 */}
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="워크스페이스 메뉴 열기"
                  className="w-10 h-10 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] flex items-center justify-center hover:bg-[#F4F1EA] transition-colors lg:hidden shrink-0"
                >
                  <Menu className="w-5 h-5 text-[#161614]" />
                </button>

                <div className="flex-1 min-w-0">
                  <h1 className="font-editorial text-[20px] sm:text-[24px] font-medium text-[#161614] tracking-[-0.02em] leading-snug">
                    {sermon.title || '설교 워크스페이스'}
                  </h1>
                  {sermon.passage && (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[12.5px] font-medium text-[#2F483B] select-all">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{sermon.passage}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 액션 버튼 바 */}
              <div className="mt-5 pt-4 border-t border-[#E6E2D9] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/ppt-studio${sermonId ? `?id=${sermonId}` : ''}`}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#2F483B] hover:bg-[#253A2F] text-white text-[13px] font-medium transition-colors"
                    title="AI PPT 스튜디오에서 예배용 슬라이드 제작"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>AI PPT 만들기</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(true)}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>새 원고</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-[13px] font-medium transition-colors"
                    title="설교 콘텐츠 링크 공유"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                    <span>공유</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === 'tabs' ? 'all' : 'tabs')}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
                  title={viewMode === 'tabs' ? '모든 섹션 한 번에 보기' : '탭으로 나누어 보기'}
                >
                  {viewMode === 'tabs' ? (
                    <>
                      <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>전체 보기</span>
                    </>
                  ) : (
                    <>
                      <List className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>탭 보기</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 탭 */}
            {viewMode === 'tabs' && (
              <div className="mb-6 animate-in" style={{ animationDelay: '0.05s' }}>
                <ResultTabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
              </div>
            )}

            {/* 컨텐츠 */}
            <div className="animate-in" style={{ animationDelay: '0.1s' }}>
              {viewMode === 'tabs' ? (
                <div key={activeTab}>{renderSection(activeTab)}</div>
              ) : (
                <div className="space-y-6">
                  {TABS.map((tab) => (
                    <div key={tab.id}>{renderSection(tab.id)}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 토스트 */}
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
        />

        {/* 업로드 모달 */}
        {uploadModal}
      </div>
    </div>
  )
}
