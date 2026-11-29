'use client'

import { useRouter } from 'next/navigation'
import { ProjectDetail, PROJECT_STATUS_ORDER } from '@/lib/school/project/types'
import SaveStatusIndicator from '@/components/school/project/shared/SaveStatusIndicator'
import StatusTimeline from '@/components/school/project/shared/StatusTimeline'
import { ProjectStatusBadge } from '@/components/school/project/shared'
import { MOCK_SAVE_STATE } from '@/lib/school/project/statusData'
import { ChevronLeft } from 'lucide-react'

interface Props {
  project: ProjectDetail
}

export default function ProjectHeader({ project }: Props) {
  const router = useRouter()
  const statusIndex = PROJECT_STATUS_ORDER.indexOf(project.status)
  const totalSteps = PROJECT_STATUS_ORDER.length - 1
  const progressPercent = Math.round((statusIndex / totalSteps) * 100)

  return (
    <div className="bg-white border-b border-[#E6E2D9] shrink-0">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-4">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-1.5 text-[12px] text-[#8C877E] mb-2">
          <button
            type="button"
            onClick={() => router.push('/school/workspace')}
            className="hover:text-[#161614] transition-colors"
          >
            워크스페이스
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => router.push('/school/projects')}
            className="hover:text-[#161614] transition-colors"
          >
            프로젝트
          </button>
          <span>/</span>
          <span className="text-[#161614] font-medium truncate max-w-[220px]">
            {project.title}
          </span>
        </div>

        {/* Title + Status */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => router.push('/school/projects')}
                className="w-8 h-8 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#161614] inline-flex items-center justify-center shrink-0 transition-colors"
                title="프로젝트 목록"
                aria-label="프로젝트 목록으로"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h1 className="font-editorial text-[1.25rem] sm:text-[1.45rem] font-semibold text-[#161614] truncate">
                {project.title}
              </h1>
              <ProjectStatusBadge status={project.status} />
            </div>

            <div className="flex items-center gap-2 mt-2 text-[12.5px] text-[#57534E] flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {project.passages && project.passages.length > 0 ? (
                  project.passages.map((p, i) => (
                    <span
                      key={i}
                      className="font-medium text-[#2F483B] bg-[#F4F1EA] border border-[#E6E2D9] px-2 py-0.5 rounded-sm"
                    >
                      {p.passage}
                    </span>
                  ))
                ) : (
                  <span className="font-medium text-[#2F483B] bg-[#F4F1EA] border border-[#E6E2D9] px-2 py-0.5 rounded-sm">
                    {project.passage}
                  </span>
                )}
              </div>
              <span className="text-[#8C877E]">·</span>
              <span>{project.sermonDate}</span>
              <span className="text-[#8C877E]">·</span>
              <span>{project.sermonType}</span>
              <span className="text-[#8C877E]">·</span>
              <span>
                {Array.isArray(project.audience)
                  ? project.audience.join(', ')
                  : project.audience || ''}
              </span>
              {project.seriesName && (
                <>
                  <span className="text-[#8C877E]">·</span>
                  <button
                    type="button"
                    onClick={() =>
                      project.seriesId && router.push(`/advanced/series/${project.seriesId}`)
                    }
                    className="text-[#2F483B] hover:underline"
                  >
                    {project.seriesName}
                  </button>
                </>
              )}
            </div>

            {project.tagNames.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {project.tagNames.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] px-2 py-0.5 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SaveStatusIndicator
              status={MOCK_SAVE_STATE.status}
              lastSavedAt={MOCK_SAVE_STATE.lastSavedAt}
              minimal
            />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <StatusTimeline currentStatus={project.status} />
            <div className="h-1 bg-[#F4F1EA] rounded-full mt-2 overflow-hidden">
              <div
                className="bg-[#2F483B] h-full rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          <span className="text-[11.5px] text-[#8C877E] shrink-0">
            v{project.version} · {project.wordCount.toLocaleString()}자
          </span>
        </div>
      </div>
    </div>
  )
}
