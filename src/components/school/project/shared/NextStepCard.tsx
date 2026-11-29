'use client'

import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

export interface NextStepAction {
  label: string
  href?: string
  onClick?: () => void
  primary?: boolean
}

export default function NextStepCard({
  title,
  description,
  actions,
}: {
  title: string
  description: string
  actions: NextStepAction[]
}) {
  const router = useRouter()

  return (
    <div className="bg-[#F4F1EA] rounded-md border border-[#E6E2D9] p-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center shrink-0">
          <ArrowRight className="w-4 h-4 text-[#2F483B]" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-[13.5px] font-semibold text-[#161614]">{title}</h4>
          <p className="text-[12.5px] text-[#57534E] mt-0.5 leading-relaxed">{description}</p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {actions.map((action, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (action.onClick) action.onClick()
                  else if (action.href) router.push(action.href)
                }}
                className={
                  action.primary
                    ? 'min-h-[38px] text-[12.5px] bg-[#161614] hover:bg-[#2C2C28] text-white font-medium px-3.5 py-1.5 rounded-md transition-colors'
                    : 'min-h-[38px] text-[12.5px] text-[#161614] bg-white hover:bg-[#FAF9F6] font-medium px-3.5 py-1.5 rounded-md transition-colors border border-[#E6E2D9]'
                }
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
