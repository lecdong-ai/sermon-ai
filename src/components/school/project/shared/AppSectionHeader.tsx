import type { ReactNode } from 'react'

export default function AppSectionHeader({
  title,
  count,
  action,
  className,
}: {
  title: string
  count?: number | string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex items-center justify-between mb-4 ${className || ''}`}>
      <div className="flex items-center gap-2">
        <h3 className="text-[11.5px] font-medium text-[#8C877E] uppercase tracking-widest">
          {title}
        </h3>
        {count !== undefined && (
          <span className="text-[11px] text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-1.5 py-0.5 rounded-sm font-medium">
            {count}
          </span>
        )}
      </div>
      {action && <div className="flex items-center gap-1">{action}</div>}
    </div>
  )
}
