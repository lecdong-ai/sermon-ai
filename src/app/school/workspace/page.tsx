'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  AlertCircle,
  RefreshCw,
  Menu,
  LayoutGrid,
  List,
  Upload,
  Presentation,
  ChevronLeft,
  Share2,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import ResultTabs from '@/components/school/workspace/ResultTabs'
import GenerateButton from '@/components/school/workspace/GenerateButton'
import Toast from '@/components/school/workspace/Toast'
import UploadModal from '@/components/school/workspace/UploadModal'
import WorkspaceDashboard from '@/components/school/workspace/WorkspaceDashboard'
import type { SermonRecord, GenerationItem, GenerationState } from '@/types/school/workspace'

const SummarySection = dynamic(() => import('@/components/school/workspace/SummarySection'), { ssr: false })
const GroupDiscussionSection = dynamic(() => import('@/components/school/workspace/GroupDiscussionSection'), { ssr: false })
const CardNewsSection = dynamic(() => import('@/components/school/CardNewsSection'), { ssr: false })
const SermonScriptSection = dynamic(() => import('@/components/school/workspace/SermonScriptSection'), { ssr: false })
const ShortsScriptSection = dynamic(() => import('@/components/school/workspace/ShortsScriptSection'), { ssr: false })
const WorkspaceSidebar = dynamic(() => import('@/components/school/workspace/WorkspaceSidebar'), { ssr: false })

const TABS = [
  { id: 'summary', label: '설교 요약' },
  { id: 'groupDiscussion', label: '나눔 자료' },
  { id: 'cardNews', label: '카드뉴스' },
  { id: 'sermonScript', label: '설교대본' },
  { id: 'shortsScript', label: '쇼츠대본' },
]

type ViewMode = 'tabs' | 'all'

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[70vh] bg-[#FAF9F6]">
          <div className="bg-white border border-[#E6E2D9] p-8 rounded-md text-center max-w-xs w-full">
            <div className="w-8 h-8 mx-auto mb-3 rounded-full border-2 border-[#E6E2D9] border-t-[#161614] animate-spin" />
            <p className="text-[13.5px] font-medium text-[#57534E]">워크스페이스 준비 중...</p>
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
  const sermonId = searchParams?.get('id')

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

  const loadSermon = useCallback(async () => {
    if (!sermonId) {
      setLoading(false)
      setError(null)
      setSermon(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 15000)
      const res = await fetch(`/school/api/sermons/${sermonId}`, { signal: controller.signal })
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

  const handleGenerate = async (item: GenerationItem) => {
    if (!sermonId || generatingItem) return
    setGeneratingItem(item)
    setGenerationStates((prev) => ({ ...prev, [item]: { status: 'generating' } }))
    try {
      const res = await fetch('/school/api/upload', {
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
        throw new Error(data.error || '생성 실패')
      }
      const { success, ...newResult } = data
      setSermon((prev) => (prev ? { ...prev, result: { ...prev.result, ...newResult } } : prev))
      setGenerationStates((prev) => ({ ...prev, [item]: { status: 'done' } }))
      setToast({ visible: true, message: '정리가 완료되었습니다.', type: 'success' })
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
    const url = `${window.location.origin}/school/workspace?id=${sermonId}`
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
      setToast({ visible: true, message: '링크가 복사되었습니다.', type: 'success' })
    } catch {}
  }

  const handleUploadSuccess = (newSermonId: string) => {
    setShowUploadModal(false)
    router.push(`/school/workspace?id=${newSermonId}`)
  }

  if (!sermonId) {
    return (
      <>
        <WorkspaceDashboard onUpload={() => setShowUploadModal(true)} />
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
        />
        <UploadModal
          showUploadModal={showUploadModal}
          setShowUploadModal={setShowUploadModal}
          handleUploadSuccess={handleUploadSuccess}
        />
      </>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] bg-[#FAF9F6]">
        <div className="bg-white border border-[#E6E2D9] p-8 rounded-md text-center max-w-xs w-full">
          <div className="w-8 h-8 mx-auto mb-3 rounded-full border-2 border-[#E6E2D9] border-t-[#161614] animate-spin" />
          <p className="text-[13.5px] font-medium text-[#57534E]">콘텐츠를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto px-5 py-16 text-center">
        <div className="bg-white border border-[#E6E2D9] p-8 sm:p-10 rounded-md space-y-5">
          <div className="w-12 h-12 rounded-md bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6 text-[#991B1B]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-[1.25rem] font-semibold text-[#161614]">
              설교를 불러올 수 없습니다
            </h2>
            <p className="text-[14px] text-[#57534E] leading-relaxed">{error}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => router.push('/school/workspace')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-md bg-white border border-[#E6E2D9] text-[#161614] px-4 py-2 text-[13.5px] font-medium hover:bg-[#F4F1EA] transition-colors"
            >
              목록으로
            </button>
            <button
              type="button"
              onClick={loadSermon}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-md bg-[#161614] text-white px-5 py-2 text-[13.5px] font-medium hover:bg-[#2C2C28] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>다시 불러오기</span>
            </button>
            <Link
              href="/school/ppt-studio"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-md border border-[#E6E2D9] bg-[#F4F1EA] text-[#161614] px-4 py-2 text-[13.5px] font-medium hover:bg-[#E6E2D9]/60 transition-colors"
            >
              <Presentation className="w-4 h-4" />
              <span>PPT 스튜디오</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!sermon) {
    return (
      <>
        <WorkspaceDashboard onUpload={() => setShowUploadModal(true)} />
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
        />
        <UploadModal
          showUploadModal={showUploadModal}
          setShowUploadModal={setShowUploadModal}
          handleUploadSuccess={handleUploadSuccess}
        />
      </>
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
          label={TABS.find((t) => t.id === tabId)?.label || ''}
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
          <GroupDiscussionSection
            data={result.groupDiscussion}
            passageText={result.summary?.passage_text || ''}
          />
        ) : null
      case 'cardNews':
        return result.cardNews ? <CardNewsSection data={result.cardNews} /> : null
      case 'sermonScript':
        return result.sermonScript ? <SermonScriptSection data={result.sermonScript} /> : null
      case 'shortsScript':
        return result.shortsScript ? <ShortsScriptSection data={result.shortsScript} /> : null
      default:
        return null
    }
  }

  return (
    <div className="flex justify-center min-h-[calc(100vh-4.5rem)] relative bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="flex w-full max-w-7xl">
        <WorkspaceSidebar
          sermon={sermon}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto px-5 py-8">
            {/* 상단 헤더 */}
            <div className="flex items-start sm:items-center gap-3.5 mb-8 p-5 sm:p-6 bg-white border border-[#E6E2D9] rounded-md">
              <button
                type="button"
                onClick={() => router.push('/school/workspace')}
                className="w-11 h-11 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center hover:bg-[#FAF9F6] transition-colors shrink-0"
                title="워크스페이스 목록"
                aria-label="워크스페이스 목록으로"
              >
                <ChevronLeft className="w-5 h-5 text-[#161614]" />
              </button>

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="w-11 h-11 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center hover:bg-[#FAF9F6] transition-colors lg:hidden shrink-0"
                aria-label="사이드바 열기"
              >
                <Menu className="w-5 h-5 text-[#161614]" />
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="font-editorial text-[1.25rem] sm:text-[1.45rem] font-semibold text-[#161614] truncate">
                      {sermon.title || '설교 워크스페이스'}
                    </h1>
                    {sermon.passage && (
                      <p className="text-[13px] text-[#57534E] mt-1 select-all">{sermon.passage}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/school/ppt-studio${sermonId ? `?id=${sermonId}` : ''}`}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md border border-[#E6E2D9] bg-[#F4F1EA] hover:bg-[#E6E2D9]/60 text-[#161614] text-[13px] font-medium transition-colors"
                    >
                      <Presentation className="w-4 h-4 text-[#2F483B]" />
                      <span className="hidden sm:inline">PPT 만들기</span>
                      <span className="sm:hidden">PPT</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-md bg-white border border-[#E6E2D9] text-[#161614] text-[13px] font-medium hover:bg-[#FAF9F6] transition-colors"
                    >
                      <Share2 className="w-4 h-4 text-[#57534E]" />
                      <span>공유</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowUploadModal(true)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      <span>원고 업로드</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewMode(viewMode === 'tabs' ? 'all' : 'tabs')}
                      className="w-11 h-11 rounded-md bg-white border border-[#E6E2D9] hover:bg-[#FAF9F6] flex items-center justify-center transition-colors"
                      title={viewMode === 'tabs' ? '전체 보기' : '탭으로 보기'}
                      aria-label={viewMode === 'tabs' ? '전체 보기' : '탭으로 보기'}
                    >
                      {viewMode === 'tabs' ? (
                        <LayoutGrid className="w-4 h-4 text-[#57534E]" />
                      ) : (
                        <List className="w-4 h-4 text-[#57534E]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {viewMode === 'tabs' && (
              <div className="mb-6">
                <ResultTabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
              </div>
            )}

            <div>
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

        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
        />

        <UploadModal
          showUploadModal={showUploadModal}
          setShowUploadModal={setShowUploadModal}
          handleUploadSuccess={handleUploadSuccess}
        />
      </div>
    </div>
  )
}
