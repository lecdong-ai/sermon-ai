'use client'

import { memo } from 'react'
import { X, Save, Loader2, BookOpen, Clock, FileText, History, BarChart2, Play, Download, Printer, Eye, Edit3 } from 'lucide-react'
import type { JohnManuscriptData } from '@/lib/school/project/johnManuscriptData'

// Save indicator is isolated to prevent flickering
const SaveIndicator = memo(function SaveIndicator({ isSaving, lastSaved }: { isSaving: boolean; lastSaved: string | null }) {
  if (isSaving) {
    return (
      <div className="flex items-center gap-1.5 text-[11px] text-[#854D0E]">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        저장 중...
      </div>
    )
  }
  if (lastSaved) {
    return (
      <div className="flex items-center gap-1.5 text-[11px] text-[#2F483B]">
        <Clock className="w-3.5 h-3.5" />
        {lastSaved} 저장됨
      </div>
    )
  }
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-[#8C877E]">
      <FileText className="w-3.5 h-3.5" />
      자동 저장
    </div>
  )
})

interface Props {
  manuscript: JohnManuscriptData
  totalWords: number
  sidebarTab: 'versions' | 'diagnosis' | null
  versionsCount: number
  viewMode: 'edit' | 'preview'
  onToggleViewMode: () => void
  onToggleVersions: () => void
  onToggleDiagnosis: () => void
  onPractice: () => void
  onExport: () => void
  onPrint: () => void
  onSave: () => void
  onClose: () => void
  isSaving: boolean
  lastSaved: string | null
}

export default memo(function StudioHeader({
  manuscript,
  totalWords,
  sidebarTab,
  versionsCount,
  viewMode,
  onToggleViewMode,
  onToggleVersions,
  onToggleDiagnosis,
  onPractice,
  onExport,
  onPrint,
  onSave,
  onClose,
  isSaving,
  lastSaved,
}: Props) {
  return (
    <div className="flex items-center justify-between px-6 py-3 border-b border-[#E6E2D9] bg-white print:hidden no-print">
      <div className="flex items-center gap-4">
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-[#FAF9F6] text-[#57534E]"
        >
          <X className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-sm font-bold text-[#161614] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#2F483B]" />
            {manuscript.title || '제목 없는 설교'}
          </h2>
          <p className="text-[10px] text-[#8C877E]">
            {manuscript.passage} · {totalWords.toLocaleString()}자
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onToggleVersions}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold ${
            sidebarTab === 'versions' ? 'bg-[#F4F1EA] text-[#2F483B]' : 'bg-[#FAF9F6] text-[#57534E] hover:bg-[#FAF9F6]'
          }`}
        >
          <History className="w-4 h-4" />
          버전 ({versionsCount})
        </button>
        <button
          onClick={onToggleDiagnosis}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold ${
            sidebarTab === 'diagnosis' ? 'bg-[#F4F1EA] text-[#57534E]' : 'bg-[#FAF9F6] text-[#57534E] hover:bg-[#FAF9F6]'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          AI 진단
        </button>

        <div className="w-px h-4 bg-[#FAF9F6]" />

        <button
          onClick={onPractice}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF9F6] text-[#57534E] hover:bg-[#FAF9F6]"
        >
          <Play className="w-4 h-4" />
          발표 연습
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF9F6] text-[#57534E] hover:bg-[#FAF9F6]"
        >
          <Download className="w-4 h-4" />
          내보내기
        </button>
        <button
          onClick={onToggleViewMode}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
            viewMode === 'preview' ? 'bg-[#F4F1EA] text-[#2F483B]' : 'bg-[#FAF9F6] text-[#57534E] hover:bg-[#FAF9F6]'
          }`}
        >
          {viewMode === 'preview' ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {viewMode === 'preview' ? '수정' : '미리보기'}
        </button>
        <button
          onClick={onPrint}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-[#F4F1EA] text-[#2F483B] hover:bg-[#E6E2D9] border border-[#E6E2D9]"
        >
          <Printer className="w-4 h-4" />
          PDF 저장
        </button>

        <SaveIndicator isSaving={isSaving} lastSaved={lastSaved} />

        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#161614] hover:bg-[#2C2C28] disabled:bg-slate-600 text-white text-xs font-bold"
        >
          <Save className="w-4 h-4" />
          저장
        </button>
      </div>
    </div>
  )
})
