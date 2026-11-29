'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { BookOpen, Plus, Sparkles, AlertCircle, ChevronRight, Clock, Trash2, X, FileText } from 'lucide-react'
import type { StudyGuideRecord } from '@/types'

export default function StudyGuideListPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user } = useAuth()
  const [records, setRecords] = useState<StudyGuideRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showSermonPicker, setShowSermonPicker] = useState(false)
  const [sermons, setSermons] = useState<any[]>([])
  const [sermonsLoading, setSermonsLoading] = useState(false)

  useEffect(() => {
    fetch('/api/study-guide')
      .then(r => r.json())
      .then(json => {
        if (!json.success) {
          setError(json.error || '불러오기 실패')
          return
        }
        setRecords(json.data || [])
      })
      .catch(() => setError('네트워크 오류'))
      .finally(() => setLoading(false))
  }, [])

  const openSermonPicker = async () => {
    setShowSermonPicker(true)
    setSermonsLoading(true)
    const { data } = await supabase
      .from('sermons')
      .select('id, title, passage, created_at')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
      .limit(50)
    setSermons(data || [])
    setSermonsLoading(false)
  }

  const deleteGuide = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return
    const res = await fetch(`/api/study-guide/${id}`, { method: 'DELETE' })
    const json = await res.json()
    if (json.success) {
      setRecords((prev) => prev.filter((r) => r.id !== id))
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {/* 헤더 */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E6E2D9]">
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              SMALL GROUP GUIDE
            </p>
            <h1 className="font-editorial text-[1.6rem] sm:text-[1.9rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
              소그룹 리더가이드
            </h1>
            <p className="text-[14px] text-[#57534E] mt-1">
              설교를 바탕으로 구역·셀 모임용 나눔 교재를 정리하고 관리합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={openSermonPicker}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors shrink-0"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>새로 만들기</span>
          </button>
        </header>

        {error && (
          <div className="mb-6 flex items-center gap-2.5 p-4 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[14px]">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 rounded-full border-2 border-[#E6E2D9]" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#161614] animate-spin" />
            </div>
          </div>
        ) : records.length === 0 ? (
          <div className="bg-white border border-[#E6E2D9] rounded-md text-center py-16 px-6">
            <BookOpen className="w-10 h-10 text-[#CFC9BD] mx-auto mb-4" aria-hidden="true" />
            <p className="font-editorial text-[17px] font-medium text-[#161614] mb-1.5">
              아직 생성된 리더가이드가 없습니다
            </p>
            <p className="text-[13.5px] text-[#57534E] mb-6">
              설교 원고를 선택해 첫 소그룹 나눔 교재를 만들어보세요.
            </p>
            <button
              type="button"
              onClick={openSermonPicker}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>첫 교재 만들기</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map(r => (
              <div
                key={r.id}
                onClick={() => router.push(`/study-guide/${r.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    router.push(`/study-guide/${r.id}`)
                  }
                }}
                className="w-full flex items-center justify-between p-5 rounded-md bg-white border border-[#E6E2D9] hover:border-[#161614]/35 transition-colors text-left cursor-pointer group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-editorial text-[16px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors truncate">
                      {r.input_data.title}
                    </h3>
                    {r.is_edited && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#F4F1EA] text-[#57534E] font-medium border border-[#E6E2D9]">
                        수정됨
                      </span>
                    )}
                    <span className="text-[11.5px] text-[#8C877E] tabular-nums">v{r.version}</span>
                  </div>
                  <p className="text-[13px] text-[#2F483B] font-medium">{r.input_data.passage}</p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0 ml-4">
                  <div className="flex items-center gap-1.5 text-[12px] text-[#8C877E] tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {new Date(r.created_at).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); deleteGuide(r.id) }}
                    className="w-8 h-8 rounded-md flex items-center justify-center text-[#8C877E] hover:text-rose-700 hover:bg-rose-50 transition-colors"
                    title="삭제"
                    aria-label="리더가이드 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-[#8C877E] group-hover:text-[#161614] transition-colors" aria-hidden="true" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 설교 선택 모달 */}
      {showSermonPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161614]/40 backdrop-blur-[2px] px-4"
          onClick={() => setShowSermonPicker(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg bg-white border border-[#E6E2D9] rounded-md shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
              <div>
                <h2 className="font-editorial text-[16px] font-semibold text-[#161614]">설교 선택</h2>
                <p className="text-[12px] text-[#57534E] mt-0.5">교재의 바탕이 될 설교를 고르세요</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSermonPicker(false)}
                aria-label="닫기"
                className="w-8 h-8 rounded-md hover:bg-white border border-transparent hover:border-[#E6E2D9] flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-[#57534E]" />
              </button>
            </div>
            <div className="max-h-[480px] overflow-y-auto p-3">
              {sermonsLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="relative w-8 h-8">
                    <div className="absolute inset-0 rounded-full border-2 border-[#E6E2D9]" />
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#161614] animate-spin" />
                  </div>
                </div>
              ) : sermons.length === 0 ? (
                <div className="text-center py-14 px-4">
                  <FileText className="w-10 h-10 text-[#CFC9BD] mx-auto mb-3" aria-hidden="true" />
                  <p className="font-editorial text-[15px] font-medium text-[#161614] mb-1">등록된 설교가 없습니다</p>
                  <p className="text-[13px] text-[#57534E]">먼저 대시보드에서 설교를 등록해주세요.</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E6E2D9]">
                  {sermons.map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => router.push(`/study-guide/new?sermonId=${s.id}`)}
                      className="w-full flex items-center gap-3 p-3.5 rounded-md hover:bg-[#FAF9F6] transition-colors text-left"
                    >
                      <div className="w-9 h-9 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-editorial text-[14.5px] font-semibold text-[#161614] truncate">{s.title || '제목 없음'}</p>
                        {s.passage && <p className="text-[12px] text-[#57534E] mt-0.5">{s.passage}</p>}
                      </div>
                      <span className="text-[11.5px] text-[#8C877E] shrink-0 tabular-nums">
                        {new Date(s.created_at).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
