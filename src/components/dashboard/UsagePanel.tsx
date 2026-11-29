'use client'

import { Check } from 'lucide-react'
import { useLimits } from './UsageCounter'

export default function UsagePanel({ hideTitle = false }: { hideTitle?: boolean }) {
  const { limits, loading } = useLimits()

  if (loading || !limits) {
    return (
      <div className="px-4 py-3 border-b border-[#E6E2D9]">
        <div className="animate-pulse space-y-1.5">
          <div className="h-3 bg-[#E6E2D9] rounded w-2/3" />
          <div className="h-2.5 bg-[#E6E2D9]/70 rounded w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-3 border-b border-[#E6E2D9]">
      <div className="px-3 py-2.5 rounded-md bg-white border border-[#E6E2D9]">
        {!hideTitle && (
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#2F483B] font-semibold">
            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>무제한 · 영구 무료</span>
          </div>
        )}
        <p className="text-[11.5px] text-[#57534E] mt-1 leading-relaxed break-keep">
          모든 설교 아카이브와 AI 도구를 제한 없이 이용하실 수 있습니다.
        </p>
      </div>
    </div>
  )
}
