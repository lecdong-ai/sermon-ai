'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import SermonWizard from '@/components/dashboard/SermonWizard'

export default function NewSermonPage() {
  const [params, setParams] = useState<{
    title?: string; passage?: string; date?: string; editId?: string
  } | null>(null)

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    setParams({
      title: sp.get('title') || undefined,
      passage: sp.get('passage') || undefined,
      date: sp.get('date') || undefined,
      editId: sp.get('edit') || undefined,
    })
  }, [])

  if (!params) {
    return (
      <div className="py-16 text-center">
        <p className="text-[#8C877E] text-[14px] font-medium">설교 작성 도구를 준비하고 있습니다...</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E6E2D9]">
        <div>
          <Link
            href="/dashboard/sermons"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>설교 목록으로</span>
          </Link>
          <h2 className="font-editorial text-[1.5rem] font-medium tracking-[-0.02em] text-[#161614]">
            {params.editId ? '설교 원고 수정' : '새 설교 작성 스튜디오'}
          </h2>
          <p className="text-[13.5px] text-[#57534E] mt-0.5">
            본문 관찰부터 원고 작성까지 8단계 흐름으로 설교를 정리합니다.
          </p>
        </div>
      </div>

      {/* Framed study editor canvas preserving SermonWizard's high-contrast dark inputs */}
      <div className="rounded-md bg-[#0F1629] text-[#F8F6F1] border border-[#E6E2D9] p-4 sm:p-6 lg:p-8 shadow-[0_2px_10px_rgba(22,22,20,0.06)]">
        <SermonWizard
          initialTitle={params.title}
          initialPassage={params.passage}
          initialDate={params.date}
          editId={params.editId}
        />
      </div>
    </div>
  )
}
