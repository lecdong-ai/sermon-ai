'use client'

import { useRouter } from 'next/navigation'
import { Check, ChevronRight } from 'lucide-react'

export type StageKey = 'study' | 'prep' | 'manuscript'

export const STAGE_FLOW: { key: StageKey; label: string; prev?: StageKey; next?: StageKey }[] = [
  { key: 'study', label: '성경 연구', next: 'prep' },
  { key: 'prep', label: '설교 준비', prev: 'study', next: 'manuscript' },
  { key: 'manuscript', label: '설교 작성', prev: 'prep' },
]

export default function StageFlowIndicator({
  currentStage,
  stageStatus,
  projectId,
  compact,
}: {
  currentStage: StageKey
  stageStatus?: Partial<Record<StageKey, 'empty' | 'done' | 'progress'>>
  projectId?: string
  compact?: boolean
}) {
  const router = useRouter()

  return (
    <div className={`flex items-center gap-0 ${compact ? 'text-[11px]' : 'text-xs'}`}>
      {STAGE_FLOW.map((stage) => {
        const isCurrent = stage.key === currentStage
        const status = stageStatus?.[stage.key]
        const isDone = status === 'done'

        return (
          <div key={stage.key} className="flex items-center">
            <button
              type="button"
              onClick={() => projectId && router.push(`/school/projects/${projectId}?tab=${stage.key}`)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm transition-colors border ${
                isCurrent
                  ? 'bg-[#161614] text-white border-[#161614] font-medium'
                  : isDone
                  ? 'bg-white text-[#2F483B] border-[#E6E2D9] hover:bg-[#FAF9F6]'
                  : 'bg-white/70 text-[#57534E] border-[#E6E2D9] hover:text-[#161614]'
              }`}
            >
              {isDone && !isCurrent && <Check className="w-3 h-3" />}
              <span>{stage.label}</span>
            </button>

            {stage.next && (
              <ChevronRight className="w-3.5 h-3.5 mx-1 text-[#8C877E]" />
            )}
          </div>
        )
      })}
    </div>
  )
}
