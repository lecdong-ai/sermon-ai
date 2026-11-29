'use client'

import { useApp } from '@/lib/dashboard/store'
import { useRouter } from 'next/navigation'
import { useMemo, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { Plus, ArrowRight, Music2, BookOpen, FileText, BrainCircuit } from 'lucide-react'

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
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* WordPress Editorial Masthead */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E2D9]">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            SERMON JOURNAL · 설교 서재
          </p>
          <h2 className="font-editorial text-[1.65rem] sm:text-[2.1rem] font-medium tracking-[-0.025em] text-[#161614] mt-1.5 leading-tight">
            {userName ? `${userName}의 설교 서재` : '목회 설교 서재'}
          </h2>
          <p className="text-[13.5px] text-[#57534E] mt-1.5">
            기록된 설교 {completedSermons.length}편 · 주제 태그 {themes.length}개 · 연재 시리즈 {series.length}개
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => router.push('/workspace')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] text-[13.5px] font-medium transition-colors"
          >
            <FileText className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
            <span>원고 올리기</span>
          </button>
          <button
            type="button"
            onClick={() => router.push('/sermon/new')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>새 설교 쓰기</span>
          </button>
        </div>
      </header>

      {/* WordPress Classic 8:4 Editorial Main + Sidebar Widget Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Main Column: Editorial Post Lists */}
        <div className="lg:col-span-8 space-y-6">
          {/* Recent Sermons Journal List */}
          <section className="bg-white rounded-md border border-[#E6E2D9] p-6 sm:p-7">
            <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-[#E6E2D9]">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                <h3 className="text-[12px] font-semibold text-[#57534E] uppercase tracking-[0.1em]">
                  최근 설교 기록
                </h3>
              </div>
              <button
                type="button"
                onClick={() => router.push('/dashboard/sermons')}
                className="text-[13px] font-medium text-[#57534E] hover:text-[#161614] underline underline-offset-4 decoration-[#D5CFC3] hover:decoration-[#161614] transition-colors"
              >
                전체 목록 →
              </button>
            </div>

            {recentSermons.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-[14px] text-[#8C877E]">
                  아직 기록된 설교가 없습니다.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/sermon/new')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#F4F1EA] hover:bg-[#EAE5DA] text-[#161614] text-[13px] font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>첫 설교 기록하기</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#EFECE5]">
                {recentSermons.map((sermon) => (
                  <article key={sermon.id}>
                    <button
                      type="button"
                      onClick={() => router.push(`/dashboard/sermons/${sermon.id}`)}
                      className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-4 px-2 -mx-2 rounded-md hover:bg-[#FAF9F6] transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-[11.5px] text-[#8C877E] mb-1">
                          <span className="font-medium text-[#2F483B]">{sermon.normalizedPassage}</span>
                          <span>·</span>
                          <span>{sermon.sermonType}</span>
                          <span>·</span>
                          <span>{sermon.audience}</span>
                        </div>
                        <h4 className="font-editorial text-[16.5px] font-semibold text-[#161614] truncate group-hover:text-[#2F483B] transition-colors">
                          {sermon.title}
                        </h4>
                      </div>
                      <time className="text-[12.5px] text-[#8C877E] shrink-0 font-medium tabular-nums">
                        {sermon.date.replace(/-/g, '.')}
                      </time>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Uploaded Manuscripts 2-Column Archive */}
          <section className="bg-white rounded-md border border-[#E6E2D9] p-6 sm:p-7">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#E6E2D9]">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
                <h3 className="text-[12px] font-semibold text-[#57534E] uppercase tracking-[0.1em]">
                  정리된 설교 원고
                </h3>
              </div>
              <button
                type="button"
                onClick={() => router.push('/dashboard/sermons/uploaded')}
                className="text-[13px] font-medium text-[#2F483B] hover:text-[#161614] underline underline-offset-4 decoration-[#CFE0D6] hover:decoration-[#161614] transition-colors"
              >
                전체 보기 →
              </button>
            </div>

            {uploadedSermons.length === 0 ? (
              <p className="py-8 text-center text-[13.5px] text-[#8C877E]">
                아직 올린 설교 원고가 없습니다.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {uploadedSermons.slice(0, 6).map((sermon) => {
                  const d = new Date(sermon.created_at || sermon.createdAt)
                  const dateLabel = isNaN(d.getTime())
                    ? ''
                    : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
                  return (
                    <button
                      key={sermon.id}
                      type="button"
                      onClick={() => router.push(`/workspace?id=${sermon.id}`)}
                      className="text-left p-4 rounded-md bg-[#FAF9F6] hover:bg-[#F4F1EA]/70 border border-[#E6E2D9] hover:border-[#CFC9BD] transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#8C877E] mb-1.5">
                        <span className="truncate">{sermon.passage || '본문 미지정'}</span>
                        <span className="shrink-0 tabular-nums">{dateLabel}</span>
                      </div>
                      <p className="font-editorial text-[15px] font-semibold text-[#161614] line-clamp-1 group-hover:text-[#2F483B] transition-colors">
                        {sermon.result?.sermon_title || sermon.title || sermon.file_name?.replace(/\.[^.]+$/, '') || '제목 없음'}
                      </p>
                    </button>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar Column: WordPress Editorial Widgets */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Widget 1: Series Progress */}
          <section className="bg-white rounded-md p-5 border border-[#E6E2D9]">
            <div className="flex items-center justify-between pb-2.5 mb-3.5 border-b border-[#E6E2D9]">
              <h3 className="text-[11.5px] font-semibold text-[#57534E] uppercase tracking-[0.1em]">
                시리즈 연재 현황
              </h3>
              <button
                type="button"
                onClick={() => router.push('/dashboard/series')}
                className="text-[12px] text-[#8C877E] hover:text-[#161614] transition-colors"
              >
                관리
              </button>
            </div>
            <div className="space-y-3.5">
              {seriesProgress.map((srs) => (
                <div key={srs.id} className="text-[13.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[#161614] font-medium">{srs.name}</span>
                    <span className="text-[12px] text-[#8C877E] shrink-0 tabular-nums">{srs.sermonCount}편</span>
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
                    {srs.status === 'active' ? '연재 중' : srs.status === 'completed' ? '완결' : '예정'}
                  </span>
                </div>
              ))}
              {seriesProgress.length === 0 && (
                <p className="text-[12.5px] text-[#8C877E]">등록된 시리즈가 없습니다.</p>
              )}
            </div>
          </section>

          {/* Widget 2: Bible Book Categories */}
          <section className="bg-white rounded-md p-5 border border-[#E6E2D9]">
            <h3 className="text-[11.5px] font-semibold text-[#57534E] mb-3 pb-2.5 border-b border-[#E6E2D9] uppercase tracking-[0.1em]">
              성경 본문 색인
            </h3>
            <ul className="divide-y divide-[#EFECE5]">
              {bookCount.slice(0, 8).map((item) => (
                <li key={item.book} className="flex items-center justify-between py-2 text-[13.5px]">
                  <span className="truncate text-[#161614] font-medium">{item.book}</span>
                  <span className="text-[12px] text-[#8C877E] shrink-0 ml-2 tabular-nums">{item.count}편</span>
                </li>
              ))}
              {bookCount.length === 0 && (
                <li className="py-2 text-[12.5px] text-[#8C877E]">데이터가 없습니다.</li>
              )}
            </ul>
          </section>

          {/* Widget 3: Season & Audience Tag Cloud */}
          <section className="bg-white rounded-md p-5 border border-[#E6E2D9] space-y-4">
            <div>
              <h3 className="text-[11.5px] font-semibold text-[#57534E] mb-2.5 pb-2 border-b border-[#E6E2D9] uppercase tracking-[0.1em]">
                절기별 분류
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {seasonCount.map((item) => (
                  <span
                    key={item.season}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] text-[12.5px] text-[#161614]"
                  >
                    <span>{item.season}</span>
                    <span className="text-[11px] text-[#8C877E] tabular-nums">{item.count}</span>
                  </span>
                ))}
                {seasonCount.length === 0 && (
                  <p className="text-[12.5px] text-[#8C877E]">데이터가 없습니다.</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-[11.5px] font-semibold text-[#57534E] mb-2.5 pb-2 border-b border-[#E6E2D9] uppercase tracking-[0.1em]">
                회중별 분류
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {audienceCount.map((item) => (
                  <span
                    key={item.audience}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] text-[12.5px] text-[#161614]"
                  >
                    <span>{item.audience}</span>
                    <span className="text-[11px] text-[#8C877E] tabular-nums">{item.count}</span>
                  </span>
                ))}
                {audienceCount.length === 0 && (
                  <p className="text-[12.5px] text-[#8C877E]">데이터가 없습니다.</p>
                )}
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* Bottom Editorial Companion Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-[#F4F1EA] rounded-md p-5 border border-[#E6E2D9] flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center shrink-0">
              <Music2 className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-editorial text-[15.5px] font-semibold text-[#161614]">예배 찬양 콘티 작업실</h3>
              <p className="text-[12.5px] text-[#57534E] mt-0.5 truncate">
                찬양 콘티와 A4 악보 순서를 정리하고 PDF로 인쇄합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push('/conti')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-md bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[#161614] text-[13px] font-medium transition-colors shrink-0"
          >
            <span>열기</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>

        <section className="bg-[#F4F1EA] rounded-md p-5 border border-[#E6E2D9] flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center shrink-0">
              <BrainCircuit className="w-4 h-4 text-[#2F483B]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-editorial text-[15.5px] font-semibold text-[#161614]">사역자 세컨드 브레인</h3>
              <p className="text-[12.5px] text-[#57534E] mt-0.5 truncate">
                노션 PARA 구조로 사역 일정과 자료를 정돈합니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push('/notion')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-md bg-white hover:bg-[#FAF9F6] border border-[#E6E2D9] text-[#161614] text-[13px] font-medium transition-colors shrink-0"
          >
            <span>열기</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>
      </div>
    </div>
  )
}
