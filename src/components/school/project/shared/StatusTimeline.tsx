import type { ProjectStatus } from '@/lib/school/project/types'
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_ORDER } from '@/lib/school/project/types'

export default function StatusTimeline({ currentStatus }: { currentStatus: ProjectStatus }) {
  const currentIdx = PROJECT_STATUS_ORDER.indexOf(currentStatus)

  return (
    <div className="flex items-center gap-0 overflow-x-auto">
      {PROJECT_STATUS_ORDER.map((status, i) => {
        const isReached = i <= currentIdx
        const isCurrent = i === currentIdx
        return (
          <div key={status} className="flex items-center flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <div
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  isCurrent
                    ? 'bg-[#161614] ring-2 ring-[#E6E2D9]'
                    : isReached
                    ? 'bg-[#2F483B]'
                    : 'bg-[#E6E2D9]'
                }`}
              />
              <span
                className={`text-[11px] whitespace-nowrap ${
                  isCurrent
                    ? 'text-[#161614] font-semibold'
                    : isReached
                    ? 'text-[#57534E]'
                    : 'text-[#8C877E]'
                }`}
              >
                {PROJECT_STATUS_LABELS[status]}
              </span>
            </div>
            {i < PROJECT_STATUS_ORDER.length - 1 && (
              <div
                className={`flex-1 h-px mx-1.5 min-w-[12px] ${
                  i < currentIdx ? 'bg-[#2F483B]' : 'bg-[#E6E2D9]'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
