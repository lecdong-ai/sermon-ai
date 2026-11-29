'use client'

import { memo } from 'react'

interface Tab {
  id: string
  label: string
}

interface Props {
  tabs: Tab[]
  activeTab: string
  onChange: (id: string) => void
}

export default memo(function ResultTabs({ tabs, activeTab, onChange }: Props) {
  return (
    <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto border-b border-[#E6E2D9]">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`min-h-[44px] py-2.5 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              isActive
                ? 'border-[#161614] text-[#161614] font-medium'
                : 'border-transparent text-[#57534E] hover:text-[#161614]'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
})
