import type { RecentChange } from '@/lib/school/project/types'
import { Bot, Pencil, Save, Sparkles } from 'lucide-react'

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000)
  if (diff < 60) return '방금 전'
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
}

const TYPE_ICONS: Record<string, any> = {
  edit: Pencil,
  generate: Bot,
  save: Save,
  create: Sparkles,
}

const SECTION_LABELS: Record<string, string> = {
  study: '성경 연구',
  prep: '설교 준비',
  manuscript: '설교 작성',
  overview: '개요',
}

export default function RecentChangesPanel({
  changes,
  maxItems = 5,
}: {
  changes: RecentChange[]
  maxItems?: number
}) {
  const display = changes.slice(0, maxItems)

  return (
    <div className="space-y-2.5">
      {display.map((change, i) => {
        const Icon = TYPE_ICONS[change.type] || Sparkles
        return (
          <div key={i} className="flex items-start gap-2">
            <Icon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#57534E]" />
            <div className="flex-1 min-w-0">
              <div className="text-[12px] text-[#161614] leading-relaxed">
                {change.description}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] text-[#8C877E]">
                  {formatTime(change.timestamp)}
                </span>
                <span className="text-[#8C877E]">·</span>
                <span className="text-[10.5px] px-1.5 py-0.5 rounded-sm bg-white border border-[#E6E2D9] text-[#57534E]">
                  {SECTION_LABELS[change.section] || change.section}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
