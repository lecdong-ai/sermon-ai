'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Suspense } from 'react'
import type { ContiSet } from '@/types/conti'
import { getSampleContiList, SAMPLE_CONTIS } from '@/lib/conti/samples'
import { loadMockContiList } from '@/lib/conti/mockStorage'
import WorshipCalendar from '@/components/conti/WorshipCalendar'
import { Loader2, Calendar, Music, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

function CalendarPageInner() {
  const router = useRouter()
  const [contis, setContis] = useState<ContiSet[]>([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  const fetchList = useCallback(async () => {
    try {
      const res = await fetch('/api/conti')
      if (res.ok) {
        const data = await res.json()
        const rows = Array.isArray(data) ? data : (data.data || data.contis || [])
        if (rows.length > 0) {
          setContis(rows)
          setLoading(false)
          return
        }
      }
    } catch {}
    try {
      const stored = loadMockContiList()
      const merged = stored.length > 0 ? stored : SAMPLE_CONTIS
      setContis(merged)
    } catch {
      setContis(SAMPLE_CONTIS)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    setMounted(true)
    fetchList()
  }, [fetchList])

  if (!mounted || loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center bg-[#FAF9F6]">
        <Loader2 className="w-6 h-6 text-[#2F483B] animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-[#FAF9F6] text-[#161614] overflow-hidden">
      <div className="relative z-10 flex flex-col min-w-0 bg-[#FAF9F6] overflow-hidden w-full h-full">
          {/* 헤더 */}
          <div className="px-6 py-5 border-b border-[#E6E2D9] bg-white">
            <div className="max-w-4xl mx-auto flex items-center gap-3">
              <Link
                href="/conti"
                className="p-1.5 rounded-lg hover:bg-[#F4F1EA] text-[#57534E] hover:text-[#161614] transition-colors"
                title="콘티로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="font-editorial text-[22px] font-semibold text-[#161614] tracking-tight flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#2F483B]" />
                  예배 캘린더
                </h1>
                <p className="text-xs text-[#57534E] font-medium mt-0.5">
                  월별 예배 일정 한 눈에 보기 · 날짜 클릭 시 해당 콘티로 이동
                </p>
              </div>
            </div>
          </div>

          {/* 본문 */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4 sm:p-6 pb-24">
            <div className="max-w-4xl mx-auto">
              <WorshipCalendar contis={contis} onSelect={(id) => router.push(`/conti?id=${id}`)} />
            </div>
          </div>
        </div>
      </div>
  )
}

export default function CalendarPage() {
  return (
    <Suspense fallback={
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center bg-[#FAF9F6]">
        <Loader2 className="w-6 h-6 text-[#2F483B] animate-spin" />
      </div>
    }>
      <CalendarPageInner />
    </Suspense>
  )
}
