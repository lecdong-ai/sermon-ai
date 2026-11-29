'use client'

import { Folder, CheckCircle, Loader2, Circle } from 'lucide-react'

interface Props {
  stats: {
    total: number
    completed: number
    inProgress: number
    notStarted: number
  }
}

export default function WorkspaceStatsCard({ stats }: Props) {
  const cards = [
    {
      icon: Folder,
      label: '전체 설교',
      value: stats.total,
      bg: 'bg-white',
      iconColor: 'text-[#161614]',
      valueColor: 'text-[#161614]',
    },
    {
      icon: CheckCircle,
      label: '완료',
      value: stats.completed,
      bg: 'bg-white',
      iconColor: 'text-[#2F483B]',
      valueColor: 'text-[#2F483B]',
    },
    {
      icon: Loader2,
      label: '진행 중',
      value: stats.inProgress,
      bg: 'bg-white',
      iconColor: 'text-[#57534E]',
      valueColor: 'text-[#161614]',
    },
    {
      icon: Circle,
      label: '시작 전',
      value: stats.notStarted,
      bg: 'bg-white',
      iconColor: 'text-[#8C877E]',
      valueColor: 'text-[#57534E]',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className={`${card.bg} rounded-md p-4 sm:p-5 border border-[#E6E2D9]`}
          >
            <div className="w-8 h-8 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] flex items-center justify-center mb-3">
              <Icon className={`w-4 h-4 ${card.iconColor}`} strokeWidth={2} />
            </div>
            <div className={`font-editorial text-2xl sm:text-3xl font-semibold ${card.valueColor} leading-none mb-1.5`}>
              {card.value}
            </div>
            <div className="text-[12px] font-medium text-[#57534E]">{card.label}</div>
          </div>
        )
      })}
    </div>
  )
}
