'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import type { VersionDetail } from '@/lib/school/project/types'
import { X } from 'lucide-react'

function formatDateTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function VersionCard({
  version,
  isSelected,
  onSelect,
  onRestore,
}: {
  version: VersionDetail
  isSelected: boolean
  onSelect: () => void
  onRestore: () => void
}) {
  const changedByLabel =
    version.changedBy === 'user'
      ? '직접 편집'
      : version.changedBy === 'ai'
      ? 'AI 생성'
      : '자동 저장'
  const sectionLabels: Record<string, string> = {
    study: '성경 연구',
    prep: '설교 준비',
    manuscript: '설교 작성',
    overview: '개요',
  }

  return (
    <div
      className={`p-3.5 rounded-md border transition-colors cursor-pointer ${
        isSelected
          ? 'border-[#161614] bg-[#F4F1EA]'
          : version.isCurrent
          ? 'border-[#2F483B]/40 bg-[#FAF9F6]'
          : 'border-[#E6E2D9] hover:border-[#8C877E] bg-white'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-semibold text-[#161614]">{version.label}</span>
            {version.isCurrent && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-[#2F483B] text-white shrink-0">
                현재
              </span>
            )}
            {version.isPinned && (
              <span className="text-[11px] text-[#854D0E] shrink-0">★</span>
            )}
          </div>
          <p className="text-[12px] text-[#57534E] mt-1 leading-relaxed">{version.summary}</p>
          <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[#8C877E]">
            <span>{formatDateTime(version.createdAt)}</span>
            <span>·</span>
            <span>{changedByLabel}</span>
            <span>·</span>
            <span>v{version.version}</span>
            {version.wordCount > 0 && (
              <>
                <span>·</span>
                <span>{version.wordCount.toLocaleString()}자</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {version.sections.map((s) => (
              <span
                key={s}
                className="text-[10px] px-1.5 py-0.5 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E]"
              >
                {sectionLabels[s] || s}
              </span>
            ))}
          </div>
        </div>
      </div>
      {isSelected && !version.isCurrent && (
        <div className="mt-2.5 pt-2.5 border-t border-[#E6E2D9]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onRestore()
            }}
            className="text-[12px] text-[#2F483B] hover:underline font-medium"
          >
            이 버전으로 복원
          </button>
        </div>
      )}
    </div>
  )
}

export default function VersionHistoryDrawer({
  isOpen,
  onClose,
  versions,
  projectId,
}: {
  isOpen: boolean
  onClose: () => void
  versions: VersionDetail[]
  projectId: string
}) {
  const router = useRouter()
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null)
  const [filterSection, setFilterSection] = useState<string | null>(null)

  const filtered = useMemo(() => {
    if (!filterSection) return versions
    return versions.filter((v) => v.sections.includes(filterSection))
  }, [versions, filterSection])

  const selectedVersion = selectedVersionId
    ? versions.find((v) => v.id === selectedVersionId)
    : null
  const currentVersion = versions.find((v) => v.isCurrent)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-[#161614]/40" onClick={onClose} />
      <div className="w-full max-w-[420px] bg-white border-l border-[#E6E2D9] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
          <div>
            <h3 className="font-editorial text-[1.05rem] font-semibold text-[#161614]">버전 기록</h3>
            <p className="text-[11.5px] text-[#57534E] mt-0.5">
              총 {versions.length}개 버전 · 현재: {currentVersion?.label || '없음'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-md text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 border-b border-[#E6E2D9] flex gap-1.5">
          {[
            { key: null, label: '전체' },
            { key: 'study', label: '연구' },
            { key: 'prep', label: '준비' },
            { key: 'manuscript', label: '작성' },
          ].map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setFilterSection(f.key)}
              className={`text-[12px] px-2.5 py-1 rounded-sm transition-colors ${
                filterSection === f.key
                  ? 'bg-[#161614] text-white font-medium'
                  : 'bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9] hover:text-[#161614]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-[13px] text-[#8C877E]">
              해당하는 버전이 없습니다
            </div>
          ) : (
            filtered.map((v) => (
              <VersionCard
                key={v.id}
                version={v}
                isSelected={selectedVersionId === v.id}
                onSelect={() => setSelectedVersionId(v.id === selectedVersionId ? null : v.id)}
                onRestore={() => {
                  router.push(`/school/projects/${projectId}`)
                  onClose()
                }}
              />
            ))
          )}
        </div>

        {selectedVersion && (
          <div className="border-t border-[#E6E2D9] bg-[#FAF9F6] p-4 space-y-2">
            <div className="text-[11px] font-medium text-[#8C877E] uppercase tracking-wider">
              선택한 버전
            </div>
            <p className="text-[13px] text-[#161614] leading-relaxed">
              {selectedVersion.summary}
            </p>
            <div>
              {selectedVersion.isCurrent ? (
                <span className="text-[12px] text-[#2F483B] font-medium">
                  현재 작업 중인 버전입니다
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => router.push(`/school/projects/${projectId}`)}
                  className="min-h-[38px] text-[12.5px] bg-[#161614] hover:bg-[#2C2C28] text-white px-3.5 py-1.5 rounded-md transition-colors"
                >
                  이 버전으로 복원
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
