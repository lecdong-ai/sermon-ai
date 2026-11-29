'use client'

import { useApp } from '@/lib/dashboard/store'
import { useRouter } from 'next/navigation'
import { useMemo, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { Plus, ArrowRight, Music2 } from 'lucide-react'

export default function DashboardPage() {
  const { state } = useApp()
  const { user } = useAuth()
  const router = useRouter()
  const { sermons, themes, series } = state
  const [userName, setUserName] = useState('')
  const [uploadedSermons, setUploadedSermons] = useState<any[]>([])

  useEffect(() => {
    if (!user) return
    createClient()
      .from('user_profiles')
      .select('name')
      .eq('id', user.id)
      .single()
      .then(({ data }) => { if (data?.name) setUserName(data.name) })
  }, [user])

  useEffect(() => {
    if (!user) return
    const sb = createClient()
    sb
      .from('sermons')
      .select('id, title, passage, file_name, sermon_date, status, version, updated_at, created_at, book, series, season, result')
      .eq('user_id', user.id)
      .or('source.eq.upload,result->>summary.neq.null')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => { if (!error && data) setUploadedSermons(data) })
  }, [user])

  const recentSermons = useMemo(
    () => [...sermons]
      .filter(s => s.status === 'completed')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5),
    [sermons]
  )

  const completedSermons = useMemo(
    () => sermons.filter(s => s.status === 'completed'),
    [sermons]
  )

  const bookCount = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of completedSermons) {
      map.set(s.bibleBook, (map.get(s.bibleBook) || 0) + 1)
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([book, count]) => ({ book, count }))
  }, [completedSermons])

  const seasonCount = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of completedSermons) {
      if (s.season) {
        map.set(s.season, (map.get(s.season) || 0) + 1)
      }
    }
    return Array.from(map.entries()).map(([season, count]) => ({ season, count }))
  }, [completedSermons])

  const audienceCount = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of completedSermons) {
      map.set(s.audience, (map.get(s.audience) || 0) + 1)
    }
    return Array.from(map.entries()).map(([audience, count]) => ({ audience, count }))
  }, [completedSermons])

  const seriesProgress = useMemo(() => {
    return series.map((srs) => {
      const count = completedSermons.filter((s) => s.seriesId === srs.id).length
      return { ...srs, sermonCount: count }
    })
  }, [series, completedSermons])

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E2D9]">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            SERMON ARCHIVE
          </p>
          <h2 className="font-editorial text-[1.5rem] sm:text-[1.85rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
            {userName ? `${userName}의 설교 아카이브` : '설교 아카이브 개요'}
          </h2>
          <p className="text-[13.5px] text-[#57534E] mt-1">
            총 {completedSermons.length}개의 설교 · {themes.length}개의 태그 · {series.length}개의 시리즈
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push('/dashboard/sermons/new')}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>새 설교 등록</span>
        </button>
      </div>

      {/* Primary Two-Column Index */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white rounded-md border border-[#E6E2D9] p-5 sm:p-6 shadow-[0_1px_3px_rgba(22,22,20,0.03)]">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#E6E2D9]">
            <h3 className="text-[11.5px] font-medium text-[#8C877E] uppercase tracking-[0.12em]">
              최근 등록된 설교
            </h3>
            <button
              type="button"
              onClick={() => router.push('/dashboard/sermons')}
              className="text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
            >
              목록 보기 →
            </button>
          </div>
          {recentSermons.length === 0 ? (
            <p className="py-8 text-center text-[13.5px] text-[#8C877E]">
              등록된 설교가 아직 없습니다.
            </p>
          ) : (
            <div className="divide-y divide-[#E6E2D9]">
              {recentSermons.map((sermon) => (
                <button
                  key={sermon.id}
                  type="button"
                  onClick={() => router.push(`/dashboard/sermons/${sermon.id}`)}
                  className="w-full text-left flex items-center justify-between py-3 px-2 -mx-2 rounded-md hover:bg-[#FAF9F6] transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-editorial text-[15px] font-semibold text-[#161614] truncate group-hover:text-[#2F483B] transition-colors">
                      {sermon.title}
                    </p>
                    <p className="text-[12.5px] text-[#57534E] mt-0.5 truncate">
                      {sermon.normalizedPassage} · {sermon.sermonType} · {sermon.audience}
                    </p>
                  </div>
                  <div className="text-[12px] text-[#8C877E] shrink-0 ml-4 font-medium tabular-nums">
                    {sermon.date.replace(/-/g, '.')}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white rounded-md border border-[#E6E2D9] p-5 sm:p-6 shadow-[0_1px_3px_rgba(22,22,20,0.03)]">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#E6E2D9]">
            <h3 className="text-[11.5px] font-medium text-[#8C877E] uppercase tracking-[0.12em]">
              업로드된 설교
            </h3>
            <button
              type="button"
              onClick={() => router.push('/dashboard/sermons/uploaded')}
              className="text-[12.5px] font-medium text-[#2F483B] hover:text-[#161614] transition-colors"
            >
              전체 보기 →
            </button>
          </div>
          {uploadedSermons.length === 0 ? (
            <p className="py-8 text-center text-[13.5px] text-[#8C877E]">
              업로드된 설교가 없습니다.
            </p>
          ) : (
            <div className="divide-y divide-[#E6E2D9]">
              {uploadedSermons.slice(0, 5).map((sermon) => (
                <button
                  key={sermon.id}
                  type="button"
                  onClick={() => router.push(`/workspace?id=${sermon.id}`)}
                  className="w-full text-left flex items-center justify-between py-3 px-2 -mx-2 rounded-md hover:bg-[#FAF9F6] transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-editorial text-[14.5px] font-semibold text-[#161614] truncate group-hover:text-[#2F483B] transition-colors">
                      {sermon.result?.sermon_title || sermon.title || sermon.file_name?.replace(/\.[^.]+$/, '') || '제목 없음'}
                    </p>
                    <p className="text-[12px] text-[#57534E] mt-0.5 truncate">
                      {sermon.passage || sermon.file_name?.replace(/\.[^.]+$/, '') || ''}
                    </p>
                  </div>
                  <div className="text-[12px] text-[#8C877E] shrink-0 ml-3 font-medium tabular-nums">
                    {(() => {
                      const d = new Date(sermon.created_at || sermon.createdAt)
                      if (isNaN(d.getTime())) return ''
                      const year = String(d.getFullYear()).slice(-2)
                      const month = String(d.getMonth() + 1).padStart(2, '0')
                      const day = String(d.getDate()).padStart(2, '0')
                      return `${year}/${month}/${day}`
                    })()}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 4-Column Taxonomy Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <section className="bg-white rounded-md p-5 border border-[#E6E2D9]">
          <h3 className="text-[11px] font-medium text-[#8C877E] mb-3 pb-2 border-b border-[#E6E2D9] uppercase tracking-[0.12em]">
            성경책별 설교
          </h3>
          <div className="space-y-2">
            {bookCount.slice(0, 8).map((item) => (
              <div key={item.book} className="flex items-center justify-between text-[13.5px]">
                <span className="truncate text-[#161614] font-medium">{item.book}</span>
                <span className="text-[12px] text-[#8C877E] shrink-0 ml-2 tabular-nums">{item.count}편</span>
              </div>
            ))}
            {bookCount.length === 0 && (
              <p className="text-[12.5px] text-[#8C877E]">데이터가 없습니다</p>
            )}
          </div>
        </section>

        <section className="bg-white rounded-md p-5 border border-[#E6E2D9]">
          <h3 className="text-[11px] font-medium text-[#8C877E] mb-3 pb-2 border-b border-[#E6E2D9] uppercase tracking-[0.12em]">
            절기별 설교
          </h3>
          <div className="space-y-2">
            {seasonCount.map((item) => (
              <div key={item.season} className="flex items-center justify-between text-[13.5px]">
                <span className="truncate text-[#161614] font-medium">{item.season}</span>
                <span className="text-[12px] text-[#8C877E] shrink-0 ml-2 tabular-nums">{item.count}편</span>
              </div>
            ))}
            {seasonCount.length === 0 && (
              <p className="text-[12.5px] text-[#8C877E]">데이터가 없습니다</p>
            )}
          </div>
        </section>

        <section className="bg-white rounded-md p-5 border border-[#E6E2D9]">
          <h3 className="text-[11px] font-medium text-[#8C877E] mb-3 pb-2 border-b border-[#E6E2D9] uppercase tracking-[0.12em]">
            회중별 설교
          </h3>
          <div className="space-y-2">
            {audienceCount.map((item) => (
              <div key={item.audience} className="flex items-center justify-between text-[13.5px]">
                <span className="truncate text-[#161614] font-medium">{item.audience}</span>
                <span className="text-[12px] text-[#8C877E] shrink-0 ml-2 tabular-nums">{item.count}편</span>
              </div>
            ))}
            {audienceCount.length === 0 && (
              <p className="text-[12.5px] text-[#8C877E]">데이터가 없습니다</p>
            )}
          </div>
        </section>

        <section className="bg-white rounded-md p-5 border border-[#E6E2D9]">
          <h3 className="text-[11px] font-medium text-[#8C877E] mb-3 pb-2 border-b border-[#E6E2D9] uppercase tracking-[0.12em]">
            시리즈 진행 현황
          </h3>
          <div className="space-y-3">
            {seriesProgress.map((srs) => (
              <div key={srs.id} className="text-[13.5px]">
                <div className="flex items-center justify-between">
                  <span className="truncate text-[#161614] font-medium">{srs.name}</span>
                  <span className="text-[12px] text-[#8C877E] shrink-0 ml-2 tabular-nums">{srs.sermonCount}편</span>
                </div>
                <div className="mt-1.5 h-1.5 bg-[#F4F1EA] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      srs.status === 'active'
                        ? 'bg-[#2F483B]'
                        : srs.status === 'completed'
                        ? 'bg-[#161614]'
                        : 'bg-[#8C877E]'
                    }`}
                    style={{ width: `${Math.min((srs.sermonCount / 10) * 100, 100)}%` }}
                  />
                </div>
                <span className="text-[11px] text-[#8C877E] mt-1 block">
                  {srs.status === 'active' ? '진행 중' : srs.status === 'completed' ? '완료' : '예정'}
                </span>
              </div>
            ))}
            {seriesProgress.length === 0 && (
              <p className="text-[12.5px] text-[#8C877E]">등록된 시리즈가 없습니다</p>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Editorial Companion Strip */}
      <section className="bg-[#F4F1EA] rounded-md p-5 sm:p-6 border border-[#E6E2D9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center shrink-0">
            <Music2 className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-editorial text-[16px] font-semibold text-[#161614]">예배 찬양 콘티 작업실</h3>
            <p className="text-[13px] text-[#57534E] mt-0.5">
              찬양 콘티와 A4 악보 순서를 정리하고 PDF로 인쇄할 수 있습니다.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => router.push('/conti')}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-5 py-2 rounded-md bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[#161614] text-[13.5px] font-medium transition-colors shrink-0"
        >
          <span>콘티 제작하러 가기</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  )
}
