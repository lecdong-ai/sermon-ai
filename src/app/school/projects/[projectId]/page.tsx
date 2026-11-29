'use client'

import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useRef, useState } from 'react'
import {
  Eye,
  BookOpen,
  AlignLeft,
  Pen,
  Network,
  History,
  AlertTriangle,
  Loader2,
} from 'lucide-react'
import { useProjectDetail } from '@/lib/school/project/useProjectDetail'
import { detectCurrentStage } from '@/lib/school/project/stageChecker'
import { PROJECT_STATUS_ORDER, type ProjectStatus } from '@/lib/school/project/types'
import ProjectHeader from '@/components/school/project/ProjectHeader'
import RightPanel from '@/components/school/project/RightPanel'
import OverviewTab from '@/components/school/project/OverviewTab'
import BibleStudyTab from '@/components/school/project/BibleStudyTab'
import PrepTab from '@/components/school/project/PrepTab'
import ManuscriptTab from '@/components/school/project/ManuscriptTab'
import ConnectionsTab from '@/components/school/project/ConnectionsTab'
import VersionsTab from '@/components/school/project/VersionsTab'
import LinkedInsightBanner from '@/components/school/project/LinkedInsightBanner'

const TABS = [
  { key: 'overview', label: '개요', icon: Eye },
  { key: 'study', label: '성경 연구', icon: BookOpen },
  { key: 'prep', label: '설교 준비', icon: AlignLeft },
  { key: 'manuscript', label: '설교 작성', icon: Pen },
  { key: 'connections', label: '연결 보기', icon: Network },
  { key: 'versions', label: '버전 기록', icon: History },
]

function ProjectContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const currentTab = searchParams?.get('tab') || 'overview'
  const insightParam = searchParams?.get('insight')
  const [showInsightBanner, setShowInsightBanner] = useState(!!insightParam)
  const [detectedStage, setDetectedStage] = useState<ProjectStatus | null>(null)
  const [syncing, setSyncing] = useState(false)
  const autoSyncAttempted = useRef(false)

  const { project, loading, error, refetch, updateStatus } = useProjectDetail(
    params.projectId as string
  )

  useEffect(() => {
    if (!project || !detectedStage || syncing || autoSyncAttempted.current) return
    if (detectedStage === project.status) return

    const currentIdx = PROJECT_STATUS_ORDER.indexOf(project.status)
    const detectedIdx = PROJECT_STATUS_ORDER.indexOf(detectedStage)
    if (currentIdx === -1 || detectedIdx === -1) return

    if (detectedIdx > currentIdx) {
      autoSyncAttempted.current = true
      setSyncing(true)
      updateStatus(detectedStage)
      fetch(`/school/api/sermons/${params.projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: detectedStage }),
      })
        .then(async (res) => {
          if (!res.ok) {
            const json = await res.json().catch(() => ({}))
            if (!json?.error?.includes('찾을 수 없습니다')) {
              updateStatus(project.status)
            }
          }
          setTimeout(() => refetch(), 500)
        })
        .catch(() => {})
        .finally(() => setSyncing(false))
    }
  }, [project?.status, detectedStage])

  useEffect(() => {
    if (project && typeof window !== 'undefined') {
      try {
        const detected = detectCurrentStage(params.projectId as string)
        setDetectedStage(detected)
      } catch {}
    }
  }, [project, params.projectId])

  const handleTabChange = (tab: string) => {
    router.push(`/school/projects/${params.projectId}?tab=${tab}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6]">
        <div className="text-center space-y-3">
          <Loader2 className="w-7 h-7 text-[#161614] animate-spin mx-auto" />
          <p className="text-[13.5px] text-[#57534E] font-medium">프로젝트 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] px-5">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8 text-center max-w-sm w-full space-y-4">
          <div className="w-12 h-12 rounded-md bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6 text-[#991B1B]" />
          </div>
          <p className="font-editorial text-[1.15rem] font-semibold text-[#161614]">
            {error || '프로젝트를 찾을 수 없습니다'}
          </p>
          <button
            type="button"
            onClick={() => router.push('/school/projects')}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
          >
            프로젝트 목록으로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] break-keep">
      <ProjectHeader project={project} />

      <div className="flex flex-col lg:flex-row flex-1 min-h-0">
        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Tab Bar */}
          <div className="sticky top-[72px] z-10 bg-white/95 backdrop-blur-sm border-b border-[#E6E2D9]">
            <div className="max-w-6xl mx-auto px-5 sm:px-6">
              <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
                {TABS.map((tab) => {
                  const Icon = tab.icon
                  const isActive = currentTab === tab.key
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleTabChange(tab.key)}
                      className={`flex items-center gap-2 min-h-[48px] py-3 text-[13.5px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                        isActive
                          ? 'border-[#161614] text-[#161614] font-medium'
                          : 'border-transparent text-[#57534E] hover:text-[#161614]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${isActive ? 'text-[#161614]' : 'text-[#8C877E]'}`}
                        strokeWidth={1.75}
                      />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className="max-w-6xl mx-auto p-5 sm:p-6">
            {currentTab === 'manuscript' && showInsightBanner && (
              <LinkedInsightBanner
                insightId={insightParam}
                onClose={() => {
                  setShowInsightBanner(false)
                  const next = new URLSearchParams(searchParams.toString())
                  next.delete('insight')
                  router.replace(`/school/projects/${params.projectId}?${next.toString()}`)
                }}
              />
            )}
            {currentTab === 'overview' && (
              <OverviewTab
                project={project}
                onProjectUpdated={refetch}
                updateStatus={updateStatus}
              />
            )}
            {currentTab === 'study' && (
              <BibleStudyTab project={project} passages={project.passages} />
            )}
            {currentTab === 'prep' && <PrepTab project={project} />}
            {currentTab === 'manuscript' && (
              <ManuscriptTab project={project} onStatusUpdate={updateStatus} />
            )}
            {currentTab === 'connections' && <ConnectionsTab project={project} />}
            {currentTab === 'versions' && <VersionsTab project={project} />}
          </div>
        </div>

        {/* Right Panel */}
        <RightPanel
          project={project}
          activeTab={currentTab}
          onProjectUpdated={refetch}
          updateStatus={updateStatus}
        />
      </div>
    </div>
  )
}

export default function ProjectDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-7 h-7 text-[#161614] animate-spin" />
            <p className="text-[13px] text-[#57534E] font-medium">로딩 중...</p>
          </div>
        </div>
      }
    >
      <ProjectContent />
    </Suspense>
  )
}
