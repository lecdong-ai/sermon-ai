'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Bunker Runtime Error:', error)
  }, [error])

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-lg w-full bg-white border border-[#E6E2D9] p-8 md:p-10 rounded-md shadow-sm text-center">
        <div className="w-12 h-12 mx-auto mb-5 rounded-md bg-[#FCF5F4] border border-[#F2D2CD] flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-[#B44332]" />
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E] mb-2">
          PAGE ERROR
        </p>
        <h2 className="font-editorial text-2xl font-medium text-[#161614] mb-3 tracking-tight">
          화면을 불러오는 중 문제가 발생했습니다
        </h2>
        <p className="text-[14.5px] text-[#57534E] leading-relaxed mb-7">
          일시적인 통신 불안정 또는 화면 오류가 발생했습니다.<br />
          다시 시도하시거나 홈으로 이동해 주세요.
        </p>

        {error.message && (
          <div className="mb-7 p-4 bg-[#FAF9F6] rounded-md border border-[#E6E2D9] text-left">
            <p className="text-[10.5px] font-mono text-[#8C877E] uppercase tracking-wider mb-1">Error Log</p>
            <p className="text-xs font-mono text-[#B44332] break-all select-all leading-relaxed">
              {error.message}
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-6 py-2.5 text-[14px] font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            다시 시도하기
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-white border border-[#E6E2D9] text-[#161614] px-6 py-2.5 text-[14px] font-medium hover:bg-[#F4F1EA] transition-colors"
          >
            <Home className="w-4 h-4 text-[#57534E]" />
            홈으로 이동
          </Link>
        </div>
      </div>
    </div>
  )
}
