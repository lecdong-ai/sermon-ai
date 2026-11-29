'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { getGenerations, getGenerationLabel, type Generation } from '@/lib/data/generational-qt'

export function GenerationTabs() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeGen = searchParams?.get('generation') as Generation | null

  return (
    <div
      role="tablist"
      aria-label="세대별 큐티 분류"
      className="flex items-center gap-6 sm:gap-8 border-b border-[#E6E2D9] overflow-x-auto scrollbar-hide"
    >
      <button
        type="button"
        role="tab"
        aria-selected={!activeGen}
        onClick={() => router.push('/qt/published')}
        className={`min-h-[44px] py-2.5 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
          !activeGen
            ? 'border-[#161614] text-[#161614] font-semibold'
            : 'border-transparent text-[#57534E] hover:text-[#161614]'
        }`}
      >
        전체
      </button>

      {getGenerations().map((gen) => {
        const isActive = activeGen === gen
        return (
          <button
            key={gen}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => router.push(`/qt/published?generation=${gen}`)}
            className={`min-h-[44px] py-2.5 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              isActive
                ? 'border-[#161614] text-[#161614] font-semibold'
                : 'border-transparent text-[#57534E] hover:text-[#161614]'
            }`}
          >
            {getGenerationLabel(gen)}
          </button>
        )
      })}
    </div>
  )
}
