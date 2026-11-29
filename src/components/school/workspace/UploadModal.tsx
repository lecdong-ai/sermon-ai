'use client'

import { X } from 'lucide-react'
import FileUpload from './FileUpload'

interface Props {
  showUploadModal: boolean
  setShowUploadModal: (show: boolean) => void
  handleUploadSuccess: (sermonId: string) => void
}

export default function UploadModal({
  showUploadModal,
  setShowUploadModal,
  handleUploadSuccess,
}: Props) {
  if (!showUploadModal) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161614]/45 px-4"
      onClick={() => setShowUploadModal(false)}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-md border border-[#E6E2D9] shadow-[0_20px_50px_rgba(22,22,20,0.16)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
          <div>
            <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614]">
              새 설교 원고 업로드
            </h2>
            <p className="text-[12.5px] text-[#57534E] mt-0.5">
              PDF, TXT, DOCX 파일을 업로드하면 요약·나눔·대본을 함께 정리합니다
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowUploadModal(false)}
            className="w-10 h-10 rounded-md text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] flex items-center justify-center transition-colors"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">
          <FileUpload onSuccess={handleUploadSuccess} />
        </div>
      </div>
    </div>
  )
}
