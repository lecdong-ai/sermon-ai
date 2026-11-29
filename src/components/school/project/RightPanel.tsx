'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ProjectDetail,
  PROJECT_STATUS_ORDER,
  type ProjectStatus,
} from '@/lib/school/project/types'
import SaveStatusIndicator from '@/components/school/project/shared/SaveStatusIndicator'
import VersionHistoryDrawer from '@/components/school/project/shared/VersionHistoryDrawer'
import RecentChangesPanel from '@/components/school/project/shared/RecentChangesPanel'
import StatusTimeline from '@/components/school/project/shared/StatusTimeline'
import {
  MOCK_SAVE_STATE,
  MOCK_VERSIONS,
  MOCK_RECENT_CHANGES,
} from '@/lib/school/project/statusData'
import {
  NOTE_TYPE_LABELS,
  NOTE_TYPE_DOTS,
  type NoteEntry,
} from '@/lib/school/project/notesData'

interface Props {
  project: ProjectDetail
  activeTab: string
  onProjectUpdated?: () => void
  updateStatus?: (status: ProjectStatus) => void
}

export default function RightPanel({ project }: Props) {
  const router = useRouter()
  const [showVersions, setShowVersions] = useState(false)
  const [linkedInsights, setLinkedInsights] = useState<NoteEntry[]>([])
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null)
  const statusIndex = PROJECT_STATUS_ORDER.indexOf(project.status)
  const totalSteps = PROJECT_STATUS_ORDER.length - 1
  const progressPercent = Math.round((statusIndex / totalSteps) * 100)

  useEffect(() => {
    const ac = new AbortController()
    fetch('/school/api/insights', { signal: ac.signal })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setLinkedInsights(
            (json.data || []).filter((n: NoteEntry) => (n.projectIds || []).includes(project.id))
          )
        }
      })
      .catch(() => {})
    return () => {
      ac.abort()
    }
  }, [project.id])

  const handleUnlink = async (insightId: string) => {
    const insight = linkedInsights.find((n) => n.id === insightId)
    if (!insight) return
    setUnlinkingId(insightId)
    const next = (insight.projectIds || []).filter((x) => x !== project.id)
    setLinkedInsights((prev) => prev.filter((n) => n.id !== insightId))
    try {
      const res = await fetch(`/school/api/insights/${insightId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectIds: next }),
      })
      if (!res.ok) throw new Error()
    } catch {
      setLinkedInsights((prev) => [...prev, insight])
    } finally {
      setUnlinkingId(null)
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

      <aside className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-[#E6E2D9] bg-[#F4F1EA] flex flex-col shrink-0">
        {/* 프로젝트 정보 */}
        <div className="p-4 border-b border-[#E6E2D9]">
          <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest mb-3">
            프로젝트 정보
          </h3>
          <div className="space-y-2">
            {project.passages && project.passages.length > 0 ? (
              <div className="flex items-start gap-2">
                <span className="text-[12px] text-[#57534E] w-14 shrink-0">본문</span>
                <div className="flex flex-wrap gap-1">
                  {project.passages.map((p, i) => (
                    <span
                      key={i}
                      className="text-[12px] text-[#161614] bg-white border border-[#E6E2D9] px-2 py-0.5 rounded-sm"
                    >
                      {p.passage}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <InfoRow label="본문" value={project.passage} />
            )}
            <InfoRow label="설교일" value={project.sermonDate} />
            <InfoRow label="유형" value={project.sermonType} />
            <InfoRow
              label="회중"
              value={
                Array.isArray(project.audience)
                  ? project.audience.join(', ')
                  : project.audience || ''
              }
            />
            {project.season && <InfoRow label="절기" value={project.season} />}
            {project.preacher && <InfoRow label="설교자" value={project.preacher} />}
            {project.seriesName && (
              <div className="flex items-center gap-2">
                <span className="text-[12px] text-[#57534E] w-14 shrink-0">시리즈</span>
                <button
                  type="button"
                  className="text-[12px] text-[#2F483B] hover:underline text-left"
                  onClick={() => router.push(`/advanced/series/${project.seriesId}`)}
                >
                  {project.seriesName} →
                </button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-[#57534E] w-14 shrink-0">저장</span>
              <SaveStatusIndicator
                status={MOCK_SAVE_STATE.status}
                lastSavedAt={MOCK_SAVE_STATE.lastSavedAt}
              />
            </div>
          </div>
        </div>

        {/* 상태 타임라인 */}
        <div className="p-4 border-b border-[#E6E2D9]">
          <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest mb-3">
            진행 단계
          </h3>
          <StatusTimeline currentStatus={project.status} />
          <div className="mt-2.5 h-1.5 rounded-full bg-[#E6E2D9] overflow-hidden">
            <div
              className="bg-[#2F483B] h-full rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 통계 */}
        <div className="p-4 border-b border-[#E6E2D9]">
          <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest mb-3">
            통계
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <StatItem value={project.wordCount.toLocaleString()} label="글자수" />
            <StatItem value={`v${project.version}`} label="버전" />
            <StatItem value={`${project.studyCount}회`} label="연구" />
            <StatItem value={`${project.outlinePoints.length}개`} label="대지" />
          </div>
        </div>

        {/* 버전 기록 */}
        <div className="p-4 border-b border-[#E6E2D9]">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest">
              버전 기록
            </h3>
            <button
              type="button"
              onClick={() => setShowVersions(true)}
              className="text-[11.5px] font-medium text-[#2F483B] hover:underline"
            >
              전체 보기 ({MOCK_VERSIONS.length}) →
            </button>
          </div>
          <RecentChangesPanel changes={MOCK_RECENT_CHANGES} maxItems={3} />
        </div>

        {/* 주제 / 태그 */}
        {project.themeNames.length > 0 && (
          <div className="p-4 border-b border-[#E6E2D9]">
            <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest mb-3">
              주제
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {project.themeNames.map((t) => (
                <span
                  key={t}
                  className="text-[11.5px] px-2 py-0.5 rounded-sm bg-white border border-[#E6E2D9] text-[#161614]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {project.tagNames.length > 0 && (
          <div className="p-4 border-b border-[#E6E2D9]">
            <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest mb-3">
              태그
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {project.tagNames.map((t) => (
                <span
                  key={t}
                  className="text-[11.5px] px-2 py-0.5 rounded-sm bg-white border border-[#E6E2D9] text-[#57534E]"
                >
                  #{t}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 연결된 통찰 */}
        <div className="p-4 border-b border-[#E6E2D9]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest">
              연결된 통찰
            </h3>
            <span className="text-[11px] text-[#57534E] font-medium">
              {linkedInsights.length}개
            </span>
          </div>
          {linkedInsights.length === 0 ? (
            <p className="text-[12px] text-[#8C877E] italic">아직 연결된 통찰이 없습니다</p>
          ) : (
            <div className="space-y-1.5">
              {linkedInsights.map((n) => (
                <div
                  key={n.id}
                  className="group bg-white border border-[#E6E2D9] rounded-md p-2.5"
                >
                  <div className="flex items-start gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${NOTE_TYPE_DOTS[n.type]}`} />
                    <button
                      type="button"
                      onClick={() => router.push(`/advanced/notes?selected=${n.id}`)}
                      className="flex-1 text-left min-w-0"
                    >
                      <p className="text-[12px] font-medium text-[#161614] group-hover:text-[#2F483B] line-clamp-2 leading-snug">
                        {n.title}
                      </p>
                      <p className="text-[10.5px] text-[#8C877E] mt-0.5">
                        {NOTE_TYPE_LABELS[n.type]}
                        {n.starred && ' · ★'}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUnlink(n.id)}
                      disabled={unlinkingId === n.id}
                      className="text-[#8C877E] hover:text-[#991B1B] p-1"
                      title="연결 해제"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => router.push('/advanced/notes')}
            className="w-full mt-2.5 text-[12px] text-[#2F483B] hover:underline font-medium text-left"
          >
            + 통찰 기록하기 →
          </button>
        </div>

        {/* 빠른 작업 */}
        <div className="p-4">
          <h3 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-widest mb-3">
            빠른 작업
          </h3>
          <div className="space-y-1">
            <QuickAction
              label="그래프로 보기"
              onClick={() => router.push(`/school/projects/${project.id}?tab=connections`)}
            />
            <QuickAction
              label="아카이브 검색"
              onClick={() => router.push('/advanced/archive')}
            />
          </div>
        </div>
      </aside>
    </>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[12px] text-[#57534E] w-14 shrink-0">{label}</span>
      <span className="text-[12px] text-[#161614] truncate">{value}</span>
    </div>
  )
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-white rounded-md border border-[#E6E2D9] p-2.5 text-center">
      <div className="font-editorial text-[14.5px] font-semibold text-[#161614]">{value}</div>
      <div className="text-[11px] text-[#8C877E] mt-0.5">{label}</div>
    </div>
  )
}

function QuickAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left min-h-[40px] text-[12.5px] text-[#161614] hover:text-[#2F483B] hover:bg-white rounded-md px-3 py-2 transition-colors"
    >
      {label}
    </button>
  )
}
