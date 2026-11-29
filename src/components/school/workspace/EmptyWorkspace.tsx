'use client'

import { Plus, FileText } from 'lucide-react'

interface Props {
  onUpload: () => void
}

export default function EmptyWorkspace({ onUpload }: Props) {
  return (
    <div className="text-center py-16 px-6">
      <div className="w-14 h-14 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] flex items-center justify-center mx-auto mb-5">
        <FileText className="w-6 h-6 text-[#57534E]" strokeWidth={1.5} />
      </div>
      <h3 className="font-editorial text-[1.25rem] font-semibold text-[#161614] mb-2">
        아직 업로드된 설교가 없습니다
      </h3>
      <p className="text-[14px] text-[#57534E] mb-6 leading-relaxed max-w-md mx-auto">
        설교 원고를 업로드하면 4가지 콘텐츠를 자동으로 정리해 드립니다.
        <br />
        요약 · 분반 나눔지 · 설교 대본 · 쇼츠 대본
      </p>
      <button
        type="button"
        onClick={onUpload}
        className="inline-flex items-center gap-2 min-h-[48px] rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-6 py-3 text-[14px] font-medium transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>설교 원고 업로드</span>
      </button>
    </div>
  )
}
