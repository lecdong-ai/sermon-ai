'use client'

import { X, CheckCircle, Loader2, AlertCircle, ChevronRight } from 'lucide-react'
import type { SermonRecord } from '@/types/school/workspace'

interface NavItem {
  id: string
  label: string
  description: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'summary', label: '설교 요약', description: '설교 핵심 요약' },
  { id: 'groupDiscussion', label: '분반 나눔지', description: '부서별 나눔 질문·A4 인쇄' },
  { id: 'sermonScript', label: '유튜브 설교대본', description: '유튜브 설교 대본' },
  { id: 'shortsScript', label: '유튜브 쇼츠대본', description: '유튜브 쇼츠 스크립트' },
]

interface Props {
  sermon: SermonRecord
  activeTab: string
  onTabChange: (id: string) => void
  open: boolean
  onClose: () => void
}

function getItemStatus(sermon: SermonRecord, itemId: string): 'done' | 'idle' | 'generating' | 'error' {
  const result = (sermon.result as any)?.[itemId]
  return result ? 'done' : 'idle'
}

export default function WorkspaceSidebar({
  sermon,
  activeTab,
  onTabChange,
  open,
  onClose,
}: Props) {
  const doneCount = NAV_ITEMS.filter((item) => getItemStatus(sermon, item.id) === 'done').length
  const totalCount = NAV_ITEMS.length
  const progressPercent = Math.round((doneCount / totalCount) * 100)

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-[#161614]/35 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-[72px] left-0 bottom-0 z-40 w-72 bg-[#F4F1EA] border-r border-[#E6E2D9] transform transition-transform duration-200 ease-out lg:translate-x-0 lg:static lg:z-auto ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Mobile close */}
          <div className="flex items-center justify-between px-5 h-14 border-b border-[#E6E2D9] lg:hidden">
            <span className="text-[14px] font-semibold text-[#161614]">항목 메뉴</span>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-md bg-white hover:bg-[#FAF9F6] flex items-center justify-center border border-[#E6E2D9]"
              aria-label="메뉴 닫기"
            >
              <X className="w-4 h-4 text-[#161614]" />
            </button>
          </div>

          {/* Progress */}
          <div className="px-5 pt-5 pb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-[#57534E]">생성 진행률</span>
              <span className="text-[12px] font-medium text-[#161614]">
                {doneCount}/{totalCount}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#E6E2D9] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2F483B] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="mx-5 h-px bg-[#E6E2D9] my-2" />

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id
              const status = getItemStatus(sermon, item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id)
                    onClose()
                  }}
                  className={`relative w-full flex items-center gap-3 px-4 py-3 min-h-[52px] rounded-md text-left transition-colors ${
                    isActive
                      ? 'bg-white text-[#161614] border border-[#E6E2D9]'
                      : 'text-[#57534E] hover:text-[#161614] hover:bg-white/60 border border-transparent'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r bg-[#161614]" />
                  )}

                  <div className="flex-1 text-left min-w-0">
                    <span
                      className={`block text-[14px] truncate ${
                        isActive ? 'font-semibold text-[#161614]' : 'font-medium text-[#161614]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-[11.5px] mt-0.5 text-[#8C877E]">
                      {item.description}
                    </span>
                  </div>

                  <div className="shrink-0">
                    {status === 'done' ? (
                      <CheckCircle className="w-4 h-4 text-[#2F483B]" />
                    ) : status === 'generating' ? (
                      <Loader2 className="w-4 h-4 text-[#2F483B] animate-spin" />
                    ) : status === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-[#991B1B]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#8C877E]" />
                    )}
                  </div>
                </button>
              )
            })}
          </nav>
        </div>
      </aside>
    </>
  )
}
