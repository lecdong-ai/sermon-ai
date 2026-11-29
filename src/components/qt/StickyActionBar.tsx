'use client'

import { useCallback, useState } from 'react'
import { Download, Copy, Share2, Check, Printer } from 'lucide-react'

interface StickyActionBarProps {
  downloads: { pdf?: string; text?: string }
  slug: string
}

export function StickyActionBar({ downloads, slug }: StickyActionBarProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [])

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: document.title,
        url: window.location.href,
      })
    } else {
      handleCopy()
    }
  }, [handleCopy])

  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  return (
    <div className="sticky bottom-0 z-30 border-t border-[#E6E2D9] bg-white/95 backdrop-blur-sm print:hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between min-h-[54px] py-2 gap-2">
          <div className="flex items-center gap-2">
            {downloads.text && (
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob(['텍스트 다운로드는 실제 서버 연동 시 제공됩니다.'], {
                    type: 'text/plain',
                  })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `${slug}.txt`
                  a.click()
                  URL.revokeObjectURL(url)
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                <span>텍스트</span>
              </button>
            )}
            {downloads.pdf && (
              <a
                href={downloads.pdf}
                download
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                <span>PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
              <span>인쇄</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              title="링크 복사"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#2F483B]" aria-hidden="true" />
                  <span className="text-[#2F483B]">복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                  <span className="hidden sm:inline">링크 복사</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleShare}
              title="공유"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>공유</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
