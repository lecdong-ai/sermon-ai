'use client'

import { useState } from 'react'
import {
  ProjectDetail,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_ORDER,
  type ProjectStatus,
} from '@/lib/school/project/types'
import { useRouter } from 'next/navigation'
import { BookOpen, AlignLeft, Pen, Network, History, Check, Archive } from 'lucide-react'
import { AppSectionHeader } from '@/components/school/project/shared'
import StatusTimeline from '@/components/school/project/shared/StatusTimeline'
import VersionHistoryDrawer from '@/components/school/project/shared/VersionHistoryDrawer'
import RecentChangesPanel from '@/components/school/project/shared/RecentChangesPanel'
import { MOCK_VERSIONS, MOCK_RECENT_CHANGES } from '@/lib/school/project/statusData'

interface Props {
  project: ProjectDetail
  onProjectUpdated?: () => void
  updateStatus?: (status: ProjectStatus) => void
}

export default function OverviewTab({ project, onProjectUpdated, updateStatus }: Props) {
  const router = useRouter()
  const [showVersions, setShowVersions] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const statusIndex = PROJECT_STATUS_ORDER.indexOf(project.status)
  const totalSteps = PROJECT_STATUS_ORDER.length - 1
  const progressPercent = Math.round((statusIndex / totalSteps) * 100)

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text })
    setTimeout(() => setToast(null), 2500)
  }

  const handleManualTransition = async (to: ProjectStatus) => {
    if (transitioning) return
    setTransitioning(true)
    updateStatus?.(to)
    showToast('success', `${PROJECT_STATUS_LABELS[to]}(으)로 표시했습니다`)
    try {
      const res = await fetch(`/school/api/sermons/${project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: to }),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        if (!json?.error?.includes('찾을 수 없습니다')) {
          throw new Error(json?.error || '상태 변경 실패')
        }
      }
      onProjectUpdated?.()
    } catch (e: any) {
      showToast('error', e?.message || '상태 변경 실패')
    } finally {
      setTransitioning(false)
    }
  }

  return (
    <>
      <VersionHistoryDrawer
        isOpen={showVersions}
        onClose={() => setShowVersions(false)}
        versions={MOCK_VERSIONS}
        projectId={project.id}
      />

      <div className="space-y-6">
        {project.coreMessage && (
          <div className="bg-[#F4F1EA] border border-[#E6E2D9] rounded-md p-6">
            <div className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest mb-2">
              중심명제
            </div>
            <p className="font-editorial text-[1.15rem] text-[#161614] leading-relaxed">
              &ldquo;{project.coreMessage}&rdquo;
            </p>
          </div>
        )}

        <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
          <AppSectionHeader
            title="진행 단계"
            action={
              <span className="text-[11.5px] text-[#57534E]">
                {PROJECT_STATUS_LABELS[project.status]} · 자동 계산됨
              </span>
            }
          />
          <div className="mt-3">
            <StatusTimeline currentStatus={project.status} />
          </div>
          {(project.status === 'review' || project.status === 'completed') && (
            <div className="mt-4 pt-4 border-t border-[#E6E2D9] flex items-center gap-2">
              {project.status === 'review' && (
                <button
                  type="button"
                  onClick={() => handleManualTransition('completed')}
                  disabled={transitioning}
                  className="flex items-center gap-1.5 min-h-[40px] text-[12.5px] px-3.5 py-1.5 rounded-md bg-[#2F483B] text-white hover:bg-[#24382E] transition-colors disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>설교 완료로 표시</span>
                </button>
              )}
              {project.status === 'completed' && (
                <button
                  type="button"
                  onClick={() => handleManualTransition('archived')}
                  disabled={transitioning}
                  className="flex items-center gap-1.5 min-h-[40px] text-[12.5px] px-3.5 py-1.5 rounded-md bg-[#FAF9F6] text-[#161614] border border-[#E6E2D9] hover:bg-[#F4F1EA] transition-colors disabled:opacity-50"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>보관하기</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <OverviewStatCard
            value={`${progressPercent}%`}
            label="진행률"
            subtitle={PROJECT_STATUS_LABELS[project.status]}
          />
          <OverviewStatCard
            value={`${project.wordCount.toLocaleString()}`}
            label="원고 분량"
            subtitle="자"
          />
          <OverviewStatCard
            value={`v${project.version}`}
            label="현재 버전"
            subtitle={MOCK_VERSIONS.length > 0 ? `${MOCK_VERSIONS.length}개 기록` : ''}
          />
          <OverviewStatCard
            value={`${project.studyCount}회`}
            label="본문 연구"
            subtitle={`${project.outlinePoints.length}개 대지`}
          />
        </div>

        <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
          <AppSectionHeader title="작업 영역" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 mb-5">
            <QuickNavButton
              label="성경 연구"
              icon={BookOpen}
              onClick={() => router.push(`/school/projects/${project.id}?tab=study`)}
            />
            <QuickNavButton
              label="설교 준비"
              icon={AlignLeft}
              onClick={() => router.push(`/school/projects/${project.id}?tab=prep`)}
            />
            <QuickNavButton
              label="설교 작성"
              icon={Pen}
              onClick={() => router.push(`/school/projects/${project.id}?tab=manuscript`)}
            />
            <QuickNavButton
              label="연결 보기"
              icon={Network}
              onClick={() => router.push(`/school/projects/${project.id}?tab=connections`)}
            />
            <QuickNavButton
              label="버전 기록"
              icon={History}
              onClick={() => setShowVersions(true)}
            />
          </div>
          <div className="border-t border-[#E6E2D9] pt-4">
            <AppSectionHeader
              title="최근 변경"
              action={
                <button
                  type="button"
                  onClick={() => setShowVersions(true)}
                  className="text-[12px] text-[#2F483B] hover:underline font-medium"
                >
                  전체 버전 보기 →
                </button>
              }
            />
            <RecentChangesPanel changes={MOCK_RECENT_CHANGES} maxItems={4} />
          </div>
        </div>

        <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
          <AppSectionHeader title="본문 정보" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-[12px] text-[#8C877E] block mb-1">본문</span>
              <div className="flex flex-wrap gap-1.5">
                {project.passages && project.passages.length > 0 ? (
                  project.passages.map((p, i) => (
                    <span
                      key={i}
                      className="text-[13.5px] font-medium text-[#2F483B] bg-[#F4F1EA] border border-[#E6E2D9] px-3 py-1 rounded-sm inline-block"
                    >
                      {p.passage}
                    </span>
                  ))
                ) : (
                  <span className="text-[13.5px] font-medium text-[#2F483B] bg-[#F4F1EA] border border-[#E6E2D9] px-3 py-1 rounded-sm inline-block">
                    {project.passage}
                  </span>
                )}
              </div>
            </div>
            <div>
              <span className="text-[12px] text-[#8C877E] block mb-1">설교일</span>
              <span className="text-[14px] text-[#161614]">{project.sermonDate}</span>
            </div>
            <div>
              <span className="text-[12px] text-[#8C877E] block mb-1">유형 · 회중</span>
              <span className="text-[14px] text-[#161614]">
                {project.sermonType} ·{' '}
                {Array.isArray(project.audience)
                  ? project.audience.join(', ')
                  : project.audience || ''}
              </span>
            </div>
            <div>
              <span className="text-[12px] text-[#8C877E] block mb-1">시리즈</span>
              <span className="text-[14px] text-[#2F483B]">{project.seriesName || '—'}</span>
            </div>
          </div>
        </div>

        {project.outlinePoints.length > 0 && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
            <AppSectionHeader
              title="대지 구조"
              action={
                <button
                  type="button"
                  onClick={() => router.push(`/school/projects/${project.id}?tab=prep`)}
                  className="text-[12px] text-[#57534E] hover:text-[#161614] transition-colors"
                >
                  편집 →
                </button>
              }
            />
            <div className="space-y-3">
              {project.outlinePoints.map((p, i) => (
                <div
                  key={i}
                  className="flex gap-3 p-3.5 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]"
                >
                  <span className="w-6 h-6 rounded-sm bg-white border border-[#E6E2D9] text-[#161614] text-[12px] font-medium flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[14px] font-semibold text-[#161614]">{p.title}</h4>
                    <p className="text-[13px] text-[#57534E] mt-0.5 leading-relaxed line-clamp-2">
                      {p.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
          <AppSectionHeader title="최근 활동" />
          <div className="divide-y divide-[#E6E2D9]">
            {project.recentActivity.slice(0, 5).map((a, i) => (
              <div key={i} className="flex items-start gap-3 py-3">
                <span className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-[#2F483B]" />
                <div className="flex-1 min-w-0">
                  <span className="text-[13px] text-[#161614]">{a.description}</span>
                </div>
                <span className="text-[11.5px] text-[#8C877E] shrink-0">
                  {new Date(a.timestamp).toLocaleDateString('ko-KR', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {project.relatedSermons.length > 0 && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
            <AppSectionHeader
              title="관련 설교"
              action={
                <button
                  type="button"
                  onClick={() => router.push(`/school/projects/${project.id}?tab=connections`)}
                  className="text-[12px] text-[#57534E] hover:text-[#161614]"
                >
                  모두 보기 →
                </button>
              }
            />
            <div className="divide-y divide-[#E6E2D9]">
              {project.relatedSermons.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between py-2.5 hover:bg-[#FAF9F6] px-2 -mx-2 rounded-md cursor-pointer transition-colors"
                  onClick={() => router.push(`/school/projects/${s.id}`)}
                >
                  <div>
                    <span className="text-[13.5px] font-medium text-[#161614]">{s.title}</span>
                    <span className="text-[12px] text-[#57534E] ml-2">{s.passage}</span>
                  </div>
                  <span className="text-[12px] text-[#8C877E]">{s.date}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {project.titleCandidates.length > 0 && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
            <AppSectionHeader
              title="제목 후보"
              action={
                <button
                  type="button"
                  onClick={() => router.push(`/school/projects/${project.id}?tab=prep`)}
                  className="text-[12px] text-[#57534E] hover:text-[#161614]"
                >
                  편집 →
                </button>
              }
            />
            <div className="divide-y divide-[#E6E2D9]">
              {project.titleCandidates.map((t, i) => (
                <div key={i} className="flex items-center gap-3 py-2.5">
                  <span className="text-[11.5px] text-[#8C877E] w-4">{i + 1}.</span>
                  <span className="text-[13.5px] text-[#161614]">{t}</span>
                  {i === 0 && (
                    <span className="text-[11px] font-medium text-[#2F483B] ml-auto">현재</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {toast && (
          <div
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-md text-[13px] font-medium shadow-md ${
              toast.kind === 'success' ? 'bg-[#2F483B] text-white' : 'bg-[#991B1B] text-white'
            }`}
          >
            {toast.text}
          </div>
        )}
      </div>
    </>
  )
}

function OverviewStatCard({
  value,
  label,
  subtitle,
}: {
  value: string
  label: string
  subtitle?: string
}) {
  return (
    <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
      <div className="font-editorial text-2xl font-semibold text-[#161614]">{value}</div>
      <div className="text-[12px] text-[#57534E] mt-1">{label}</div>
      {subtitle && <div className="text-[11px] text-[#8C877E] mt-0.5">{subtitle}</div>}
    </div>
  )
}

function QuickNavButton({
  label,
  icon: Icon,
  onClick,
}: {
  label: string
  icon: any
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-2 px-3 py-3.5 min-h-[76px] rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#161614] transition-colors"
    >
      <Icon className="w-4 h-4 text-[#2F483B]" strokeWidth={1.75} />
      <span className="text-[12.5px] font-medium leading-tight">{label}</span>
    </button>
  )
}
