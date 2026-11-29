'use client'

import { Copy, Check } from 'lucide-react'
import { useState, memo } from 'react'

interface Props {
  title: string
  emoji?: string
  children: React.ReactNode
  copyText?: string
  action?: React.ReactNode
  className?: string
}

export default memo(function SectionCard({
  title,
  emoji,
  children,
  copyText,
  action,
  className = '',
}: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!copyText) return
    try {
      await navigator.clipboard.writeText(copyText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <section className={`rounded-md border border-[#E6E2D9] bg-white ${className}`}>
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E2D9] bg-[#FAF9F6]">
        <h3 className="font-editorial text-[15.5px] font-semibold text-[#161614]">
          {emoji ? <span className="mr-1.5">{emoji}</span> : null}
          {title}
        </h3>
        <div className="flex items-center gap-2">
          {action}
          {copyText && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-md text-[12.5px] text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#2F483B]" />
                  <span className="text-[#2F483B] font-medium">복사됨</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="font-medium">복사</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
})
