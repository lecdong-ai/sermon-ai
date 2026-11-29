'use client'

import { useRouter } from 'next/navigation'
import { CheckCircle, Loader2, Circle, FileText, Upload, PenLine, ArrowRight } from 'lucide-react'

export interface WorkspaceSermon {
  id: string
  title: string
  passage: string
  file_name: string
  source: string
  created_at: string
  updated_at: string
  progress: { current: number; total: number; percent: number }
  preview: string
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - d.getTime()
    const diffMin = Math.floor(diffMs / 60000)
    const diffHour = Math.floor(diffMin / 60)
    const diffDay = Math.floor(diffHour / 24)

    if (diffMin < 1) return '방금 전'
    if (diffMin < 60) return `${diffMin}분 전`
    if (diffHour < 24) return `${diffHour}시간 전`
    if (diffDay < 7) return `${diffDay}일 전`
    return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

function ProgressBadge({ progress }: { progress: WorkspaceSermon['progress'] }) {
  const { current, total } = progress
  const isComplete = current === total
  const isStarted = current > 0

  if (isComplete) {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#F4F1EA] border border-[#2F483B]/30 text-[#2F483B] text-[11px] font-medium shrink-0">
        <CheckCircle className="w-3 h-3" />
        <span>
          {current}/{total} 완료
        </span>
      </div>
    )
  }

  if (isStarted) {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#161614] text-[11px] font-medium shrink-0">
        <Loader2 className="w-3 h-3" />
        <span>
          {current}/{total} 진행 중
        </span>
      </div>
    )
  }

  return (
    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#8C877E] text-[11px] font-medium shrink-0">
      <Circle className="w-3 h-3" />
      <span>시작 전</span>
    </div>
  )
}

function SourceBadge({ source }: { source: string }) {
  if (source === 'manuscript') {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E] text-[11px]">
        <PenLine className="w-3 h-3" />
        <span>원고에서</span>
      </div>
    )
  }
  return (
    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E] text-[11px]">
      <Upload className="w-3 h-3" />
      <span>업로드</span>
    </div>
  )
}

export default function WorkspaceListCard({ sermon }: { sermon: WorkspaceSermon; index: number }) {
  const router = useRouter()

  return (
    <button
      type="button"
      onClick={() => router.push(`/school/workspace?id=${sermon.id}`)}
      className="group w-full text-left bg-white rounded-md border border-[#E6E2D9] p-5 hover:border-[#161614]/40 transition-colors flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <h3 className="font-editorial text-[16px] font-semibold text-[#161614] truncate flex-1 min-w-0 group-hover:text-[#2F483B] transition-colors">
            {sermon.title}
          </h3>
          <ProgressBadge progress={sermon.progress} />
        </div>

        <div className="flex items-center gap-2 flex-wrap mb-3">
          {sermon.passage && (
            <span className="text-[12px] font-medium text-[#2F483B] bg-[#F4F1EA] border border-[#E6E2D9] px-2 py-0.5 rounded-sm">
              {sermon.passage}
            </span>
          )}
          <SourceBadge source={sermon.source} />
          <span className="text-[11.5px] text-[#8C877E] ml-auto">
            {formatDate(sermon.updated_at)}
          </span>
        </div>

        {sermon.preview && (
          <div className="flex items-start gap-2 mb-4">
            <FileText className="w-3.5 h-3.5 text-[#8C877E] shrink-0 mt-0.5" />
            <p className="text-[13px] text-[#57534E] leading-relaxed line-clamp-2">
              {sermon.preview}
            </p>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[#E6E2D9] flex items-center justify-between text-[12px] text-[#57534E]">
        <span>진행률 {sermon.progress.percent}%</span>
        <span className="inline-flex items-center gap-1 font-medium text-[#161614] group-hover:text-[#2F483B]">
          열기 <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </button>
  )
}
