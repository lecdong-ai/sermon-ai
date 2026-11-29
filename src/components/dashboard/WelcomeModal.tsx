'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Upload, BookOpen, HardDrive, FileCheck, LayoutDashboard, ChevronRight } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

const WELCOME_KEY = 'bunker_welcome_seen'

const QUICK_START = [
  { icon: Upload, title: '설교 원고 올리기', desc: 'PDF, DOCX, TXT (최대 100MB)' },
  { icon: BookOpen, title: '설교 자료 5종 정리', desc: '요약 · 나눔 · 카드뉴스 · 설교대본 · 쇼츠대본' },
  { icon: HardDrive, title: '서재 아카이브 보관', desc: '작성한 모든 설교와 자료 안전하게 보관' },
  { icon: FileCheck, title: '묵상 노트 + 검색', desc: '묵상과 아이디어를 키워드로 빠르게 찾기' },
]

export default function WelcomeModal() {
  const router = useRouter()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!user) return
    if (typeof window === 'undefined') return
    try {
      const seen = localStorage.getItem(WELCOME_KEY)
      if (seen) return
    } catch {}
    setTimeout(() => setOpen(true), 400)
  }, [user])

  const close = () => {
    setOpen(false)
    try { localStorage.setItem(WELCOME_KEY, String(Date.now())) } catch {}
  }

  const handleStart = () => {
    close()
    router.push('/dashboard/sermons')
  }

  if (!user || !open) return null

  const displayName = user.email?.split('@')[0] || '회원'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161614]/40 backdrop-blur-[2px] animate-fade-in"
      onClick={close}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-[#E6E2D9] rounded-md shadow-[0_24px_64px_rgba(22,22,20,0.18)] animate-modal-in break-keep"
        onClick={e => e.stopPropagation()}
      >
        <div className="relative px-6 sm:px-8 pt-8 pb-6 border-b border-[#E6E2D9]">
          <button
            onClick={close}
            className="absolute top-4 right-4 w-9 h-9 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] flex items-center justify-center text-[#57534E] hover:text-[#161614] transition-colors"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>

          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E] mb-3">
            BUNKER 목양 · 첫 방문 안내
          </p>
          <h2 className="font-editorial text-[1.65rem] sm:text-[2rem] font-medium tracking-[-0.02em] text-[#161614] leading-tight">
            환영합니다, {displayName}님
          </h2>
          <p className="text-[14px] text-[#57534E] mt-2 leading-relaxed">
            모든 기능을 비용 없이 이용하실 수 있습니다. 처음이라면 아래 순서대로 시작해 보세요.
          </p>
        </div>

        <div className="px-6 sm:px-8 py-6 border-b border-[#E6E2D9]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUICK_START.map((item, idx) => {
              const Icon = item.icon
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]"
                >
                  <div className="w-9 h-9 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#2F483B]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[13.5px] font-semibold text-[#161614]">{item.title}</h4>
                    <p className="text-[12px] text-[#57534E] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="px-6 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={close}
            className="text-[13px] font-medium text-[#8C877E] hover:text-[#161614] transition-colors min-h-[44px]"
          >
            나중에 보기
          </button>
          <button
            onClick={handleStart}
            className="w-full sm:w-auto group inline-flex items-center justify-center gap-1.5 px-6 py-3 min-h-[48px] rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-[14px] transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            설교 관리 시작
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  )
}
