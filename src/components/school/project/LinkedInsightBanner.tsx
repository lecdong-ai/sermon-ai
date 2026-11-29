'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lightbulb, Pin, X } from 'lucide-react'
import {
  NOTE_TYPE_LABELS,
  NOTE_TYPE_DOTS,
  type NoteEntry,
} from '@/lib/school/project/notesData'

interface LinkedInsightBannerProps {
  insightId: string | null
  onClose: () => void
}

export default function LinkedInsightBanner({ insightId, onClose }: LinkedInsightBannerProps) {
  const [insight, setInsight] = useState<NoteEntry | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!insightId) {
      setInsight(null)
      return
    }
    setLoading(true)
    fetch('/school/api/insights')
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          const found = (json.data || []).find((n: NoteEntry) => n.id === insightId)
          setInsight(found || null)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [insightId])

  if (!insightId) return null

  const insertToManuscript = () => {
    if (!insight) return
    const quote = `> [통찰] ${insight.title}\n> ${insight.content.split('\n').join('\n> ')}\n\n`
    const event = new CustomEvent('insert-to-manuscript', { detail: quote })
    window.dispatchEvent(event)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="mb-5 rounded-md border border-[#2F483B]/30 bg-[#F4F1EA] p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Lightbulb className="w-4 h-4 text-[#2F483B]" />
          <span className="text-[11px] font-semibold text-[#2F483B] uppercase tracking-widest">
            참고 통찰
          </span>
          <span className="text-[12px] text-[#57534E]">
            이 프로젝트를 위해 기록한 통찰이 원고에 인용 준비되었습니다
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-[#57534E] hover:text-[#161614] p-1"
          title="닫기"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {loading && <p className="text-[12.5px] text-[#57534E]">불러오는 중...</p>}

      {insight && (
        <>
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${NOTE_TYPE_DOTS[insight.type]}`} />
            <span className="text-[11.5px] font-medium text-[#57534E]">
              {NOTE_TYPE_LABELS[insight.type]}
            </span>
            {insight.starred && <span className="text-[11px] text-[#854D0E]">★</span>}
            {insight.pinned && <Pin className="w-3 h-3 text-[#2F483B] inline" />}
          </div>
          <h4 className="font-editorial text-[15px] font-semibold text-[#161614] leading-snug mb-1">
            {insight.title}
          </h4>
          <p className="text-[13px] text-[#57534E] leading-relaxed whitespace-pre-wrap line-clamp-4 mb-3">
            {insight.content}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={insertToManuscript}
              className="min-h-[36px] text-[12px] font-medium bg-[#161614] text-white rounded-md px-3 py-1.5 hover:bg-[#2C2C28] transition-colors"
            >
              {copied ? '인용됨' : '↳ 원고에 인용'}
            </button>
            <button
              type="button"
              onClick={() => router.push(`/advanced/notes?selected=${insight.id}`)}
              className="min-h-[36px] text-[12px] font-medium text-[#161614] bg-white border border-[#E6E2D9] rounded-md px-3 py-1.5 hover:bg-[#FAF9F6] transition-colors"
            >
              통찰 페이지로 →
            </button>
          </div>
        </>
      )}
    </div>
  )
}
