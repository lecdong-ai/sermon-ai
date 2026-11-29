'use client'

import { useEffect } from 'react'
import { AlertOctagon, RotateCcw } from 'lucide-react'
import './globals.css'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Bunker Global Error:', error)
  }, [error])

  return (
    <html lang="ko">
      <body className="min-h-screen bg-[#FAF9F6] text-[#161614] overflow-x-hidden flex items-center justify-center p-4 break-keep">
        <div className="max-w-lg w-full bg-white border border-[#E6E2D9] p-8 md:p-10 rounded-md shadow-sm text-center">
          <div className="w-12 h-12 mx-auto mb-5 rounded-md bg-[#FCF5F4] border border-[#F2D2CD] flex items-center justify-center">
            <AlertOctagon className="w-6 h-6 text-[#B44332]" />
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E] mb-2">
            APPLICATION ERROR
          </p>
          <h2 className="font-editorial text-2xl font-medium text-[#161614] mb-3 tracking-tight">
            페이지를 초기화하는 중 오류가 발생했습니다
          </h2>
          <p className="text-[14.5px] text-[#57534E] leading-relaxed mb-7">
            아래 버튼을 눌러 애플리케이션을 다시 불러와 주세요.
          </p>

          {error.message && (
            <div className="mb-7 p-4 bg-[#FAF9F6] rounded-md border border-[#E6E2D9] text-left">
              <p className="text-[10.5px] font-mono text-[#8C877E] uppercase tracking-wider mb-1">Global Error Log</p>
              <p className="text-xs font-mono text-[#B44332] break-all select-all leading-relaxed">
                {error.message}
              </p>
            </div>
          )}

          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-6 py-2.5 text-[14px] font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            다시 불러오기
          </button>
        </div>
      </body>
    </html>
  )
}
