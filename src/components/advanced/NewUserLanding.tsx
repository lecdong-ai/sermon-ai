'use client'

import { useRouter } from 'next/navigation'
import { ArrowRight, BookOpen, Plus } from 'lucide-react'

const QUICK_PASSAGES = [
  { label: '롬 8:1-11', book: '로마서', chapter: 8, vs: 1, ve: 11 },
  { label: '요 3:16', book: '요한복음', chapter: 3, vs: 16, ve: null },
  { label: '시 23편', book: '시편', chapter: 23, vs: 1, ve: 6 },
  { label: '마 5:1-12', book: '마태복음', chapter: 5, vs: 1, ve: 12 },
  { label: '엡 2:1-10', book: '에베소서', chapter: 2, vs: 1, ve: 10 },
]

export default function NewUserLanding() {
  const router = useRouter()

  return (
    <div className="min-h-full flex items-center justify-center bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-md mx-auto px-6 py-16 text-center space-y-8">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center shadow-sm">
            <BookOpen className="w-6 h-6 text-[#2F483B]" />
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">
            SERMON STUDIO · 말씀 연구실
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[#161614] tracking-tight leading-snug">
            말씀을 준비하는
            <br />
            차분하고 집중된 서재
          </h1>
          <p className="text-[14.5px] text-[#57534E] leading-relaxed">
            본문을 깊이 연구하고, 대지를 세우고,
            <br />
            한 편의 설교 원고를 차근차근 완성하세요.
          </p>
        </div>

        <div>
          <button
            onClick={() => router.push('/advanced/projects/new')}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            새 설교 프로젝트 시작
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div className="flex items-center gap-3 justify-center">
            <div className="h-px flex-1 max-w-[70px] bg-[#E6E2D9]" />
            <span className="text-[11.5px] font-medium text-[#8C877E] shrink-0">또는 본문에서 바로 시작</span>
            <div className="h-px flex-1 max-w-[70px] bg-[#E6E2D9]" />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {QUICK_PASSAGES.map(p => (
              <button
                key={p.label}
                onClick={() =>
                  router.push(
                    `/advanced/projects/new?book=${encodeURIComponent(p.book)}&chapter=${p.chapter}&vs=${p.vs}${p.ve ? `&ve=${p.ve}` : ''}`
                  )
                }
                className="px-3.5 py-1.5 rounded-md bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] hover:border-[#CFC9BD] text-[12.5px] font-medium text-[#161614] transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[12px] text-[#8C877E]">
          개혁주의 본문 연구와 설교 집필을 위한 목회 작업실
        </p>
      </div>
    </div>
  )
}
