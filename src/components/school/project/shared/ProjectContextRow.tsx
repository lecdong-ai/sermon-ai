'use client'

import { ProjectDetail } from '@/lib/school/project/types'
import StageFlowIndicator, { type StageKey } from './StageFlowIndicator'

export default function ProjectContextRow({
  project,
  currentStage,
  lastSaved,
  stageStatus,
}: {
  project: ProjectDetail
  currentStage?: StageKey
  lastSaved?: string
  stageStatus?: Partial<Record<StageKey, 'empty' | 'done' | 'progress'>>
}) {
  const passageChips =
    project.passages && project.passages.length > 0
      ? project.passages
      : project.passage
      ? [{ passage: project.passage } as { passage: string }]
      : []

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 px-3 border-b border-[#E6E2D9] bg-[#F4F1EA] rounded-t-md">
      <div className="flex items-center flex-wrap gap-2 text-[12px] text-[#57534E] flex-1 min-w-0">
        {passageChips.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {passageChips.map((p, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-sm bg-white border border-[#E6E2D9] text-[#2F483B] font-medium whitespace-nowrap"
              >
                {p.passage}
              </span>
            ))}
          </div>
        )}
        {Array.isArray(project.audience) && project.audience.length > 0 && (
          <>
            <span className="text-[#8C877E]">·</span>
            <span className="whitespace-nowrap">회중: {project.audience.join(', ')}</span>
          </>
        )}
        {project.season && (
          <>
            <span className="text-[#8C877E]">·</span>
            <span className="whitespace-nowrap">{project.season}</span>
          </>
        )}
        {project.seriesName && (
          <>
            <span className="text-[#8C877E]">·</span>
            <span className="whitespace-nowrap">{project.seriesName}</span>
          </>
        )}
        {lastSaved && (
          <>
            <span className="text-[#8C877E]">·</span>
            <span className="text-[#8C877E] whitespace-nowrap">최근 수정: {lastSaved}</span>
          </>
        )}
      </div>
      {currentStage && (
        <StageFlowIndicator
          currentStage={currentStage}
          stageStatus={stageStatus}
          projectId={project.id}
          compact
        />
      )}
    </div>
  )
}
