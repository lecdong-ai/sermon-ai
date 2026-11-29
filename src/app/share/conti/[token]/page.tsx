'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import type { ContiSet, ContiItem, MusicKey } from '@/types/conti'
import { WORSHIP_TYPE_META } from '@/types/conti'
import { KEY_DISPLAY } from '@/lib/conti/keyTheory'
import {
  getMockShareContiId, loadMockContiDetail, loadMockContiList, seedMockShareTokens,
} from '@/lib/conti/mockStorage'
import { SAMPLE_CONTIS, SAMPLE_CONTI_ITEMS, getSampleSongById } from '@/lib/conti/samples'
import { Music, Clock, Calendar, ArrowLeft, AlertCircle, Printer } from 'lucide-react'
import Link from 'next/link'

function formatDate(iso: string | null): string {
  if (!iso) return '날짜 미정'
  const d = new Date(iso)
  const dayNames = ['일', '월', '화', '수', '목', '금', '토']
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${dayNames[d.getDay()]})`
}

function getEffectiveKey(item: ContiItem): MusicKey | null {
  if (item.key) return item.key
  if (item.song?.original_key) return item.song.original_key
  return null
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function SharedContiPage() {
  const params = useParams<{ token: string }>()
  const token = params?.token || ''

  const [conti, setConti] = useState<ContiSet | null>(null)
  const [items, setItems] = useState<ContiItem[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!token) {
      setNotFound(true)
      setLoading(false)
      return
    }

    // 0) 샘플 콘티의 시드 토큰 자동 등록
    seedMockShareTokens()

    // 1) mockStorage 에서 토큰 → 콘티 ID 매핑
    const contiId = getMockShareContiId(token)
    if (!contiId) {
      setNotFound(true)
      setLoading(false)
      return
    }

    // 2) 콘티 ID로 콘티 + items 로드
    let foundConti: ContiSet | null = null
    let foundItems: ContiItem[] = []

    // 2-a) localStorage mock 에서
    const stored = loadMockContiDetail(contiId)
    if (stored) {
      foundConti = stored.conti
      foundItems = stored.items
    } else {
      // 2-b) Sample 데이터에서
      const allContis = loadMockContiList()
      const localConti = allContis.find((c) => c.id === contiId)
      if (localConti) {
        foundConti = localConti
        foundItems = SAMPLE_CONTI_ITEMS[contiId] || []
      } else {
        const sampleConti = SAMPLE_CONTIS.find((c) => c.id === contiId)
        if (sampleConti) {
          foundConti = sampleConti
          foundItems = SAMPLE_CONTI_ITEMS[contiId] || []
        }
      }
    }

    if (!foundConti) {
      setNotFound(true)
      setLoading(false)
      return
    }

    // 3) 공개 여부 확인
    if (!foundConti.is_public) {
      setNotFound(true)
      setLoading(false)
      return
    }

    // 4) items에 song 정보 보강
    const itemsWithSong = foundItems.map((it) => ({
      ...it,
      song: it.song || getSampleSongById(it.song_id) || undefined,
    }))

    setConti(foundConti)
    setItems(itemsWithSong)
    setLoading(false)
  }, [token])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-4">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8 text-center max-w-xs w-full">
          <div className="w-9 h-9 mx-auto mb-3 rounded-full border-2 border-[#E6E2D9] border-t-[#161614] animate-spin" />
          <p className="text-[13.5px] text-[#57534E] font-medium">콘티를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (notFound || !conti) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-4 break-keep">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8 text-center max-w-md w-full shadow-[0_2px_10px_rgba(22,22,20,0.04)]">
          <div className="w-12 h-12 rounded-md bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-rose-700" aria-hidden="true" />
          </div>
          <h1 className="font-editorial text-[19px] font-medium text-[#161614] mb-2">콘티를 찾을 수 없습니다</h1>
          <p className="text-[13.5px] text-[#57534E] leading-relaxed">
            공유 링크가 만료되었거나, 비공개로 전환되었거나,
            <br />
            존재하지 않는 콘티입니다.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 mt-5 px-4 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-[13px] font-medium text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bunker 목양으로 이동</span>
          </Link>
        </div>
      </div>
    )
  }

  // 통계
  const totalDuration = items.reduce((a, i) => a + (i.song?.duration_sec || 0), 0)
  const avgBpm = items.length > 0
    ? Math.round(items.reduce((a, i) => a + (i.bpm_override ?? i.song?.bpm ?? 0), 0) / items.length)
    : 0

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        {/* 상단: 작은 헤더 */}
        <div className="flex items-center justify-between print:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bunker 목양</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-[#8C877E] hidden sm:block tabular-nums">
              {formatDate(conti.date)}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-white border border-[#E6E2D9] text-[12.5px] font-medium text-[#161614] hover:bg-[#F4F1EA] transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
              <span>인쇄</span>
            </button>
          </div>
        </div>

        {/* 메인: 인쇄용 종이 시트 */}
        <article className="rounded-md bg-white border border-[#E6E2D9] overflow-hidden shadow-[0_6px_24px_rgba(22,22,20,0.04)] print:shadow-none print:border-0">
          {/* 표지 */}
          <header className="px-6 sm:px-10 py-8 sm:py-10 border-b border-[#E6E2D9] text-center bg-[#FAF9F6]/60">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white border border-[#E6E2D9] text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E]">
                <Music className="w-3 h-3 text-[#2F483B]" aria-hidden="true" />
                예배 콘티
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-md font-medium border bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/20">
                {WORSHIP_TYPE_META[conti.worship_type].label}
              </span>
            </div>

            <h1 className="font-editorial text-[24px] sm:text-[30px] font-medium text-[#161614] tracking-[-0.02em] leading-tight">
              {conti.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-3.5 text-[13px] text-[#57534E] tabular-nums">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#8C877E]" aria-hidden="true" />
                {formatDate(conti.date)}
              </span>
              <span className="text-[#CFC9BD]">·</span>
              <span>{items.length}곡</span>
              {totalDuration > 0 && (
                <>
                  <span className="text-[#CFC9BD]">·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#8C877E]" aria-hidden="true" />
                    {formatTime(totalDuration)}
                  </span>
                </>
              )}
              {avgBpm > 0 && (
                <>
                  <span className="text-[#CFC9BD]">·</span>
                  <span>♩ {avgBpm}</span>
                </>
              )}
            </div>

            {conti.memo && (
              <div className="mt-5 max-w-md mx-auto px-4 py-3 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-left">
                <p className="text-[12.5px] text-[#57534E] leading-relaxed whitespace-pre-wrap">
                  {conti.memo}
                </p>
              </div>
            )}
          </header>

          {/* 곡 리스트 */}
          <div className="px-6 sm:px-8 py-6">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C877E] pb-3 mb-4 border-b border-[#E6E2D9]">
              SETLIST · 곡 순서
            </h2>
            <div className="divide-y divide-[#E6E2D9]">
              {items.map((it, idx) => {
                const k = getEffectiveKey(it)
                const bpm = it.bpm_override ?? it.song?.bpm
                const lyrics = (it.song?.lyrics || '').split('\n').filter((l) => l.trim())
                return (
                  <div key={it.id} className="py-5 first:pt-1 last:pb-1">
                    <div className="flex items-start gap-3.5">
                      <div className="font-editorial w-7 h-7 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center text-[12.5px] font-semibold text-[#161614] shrink-0 tabular-nums mt-0.5">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-editorial text-[16px] font-semibold text-[#161614]">
                            {it.song?.title || '(삭제된 곡)'}
                          </h3>
                          {it.song?.artist && (
                            <p className="text-[12.5px] text-[#57534E]">
                              {it.song.artist}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          {k && (
                            <span className="text-[11.5px] font-semibold text-[#161614] px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E6E2D9]">
                              {KEY_DISPLAY[k] || k}
                            </span>
                          )}
                          {bpm && (
                            <span className="text-[12px] text-[#57534E] font-medium tabular-nums">♩ {bpm}</span>
                          )}
                          {it.song?.duration_sec && (
                            <span className="text-[12px] text-[#8C877E] tabular-nums">
                              {formatTime(it.song.duration_sec)}
                            </span>
                          )}
                          {it.song?.tags && it.song.tags.length > 0 && (
                            <span className="text-[11.5px] text-[#8C877E] ml-auto">
                              {it.song.tags.slice(0, 3).map((t) => `#${t}`).join(' ')}
                            </span>
                          )}
                        </div>

                        {it.transition_memo && (
                          <div className="mt-3 px-3.5 py-2 rounded-md bg-[#FAF9F6] border-l-2 border-[#2F483B] text-[12.5px] text-[#161614]">
                            <strong className="text-[#2F483B] font-semibold">전환:</strong> {it.transition_memo}
                          </div>
                        )}

                        {it.memo && (
                          <div className="mt-2 px-3.5 py-2 rounded-md bg-[#F4F1EA] border-l-2 border-[#8C877E] text-[12.5px] text-[#57534E]">
                            <strong className="text-[#161614] font-semibold">메모:</strong> {it.memo}
                          </div>
                        )}

                        {lyrics.length > 0 && (
                          <details className="mt-3 group">
                            <summary className="cursor-pointer text-[12px] font-medium text-[#57534E] hover:text-[#161614] list-none flex items-center gap-1 select-none">
                              <span className="group-open:rotate-90 transition-transform inline-block">▸</span>
                              <span>가사 보기</span>
                            </summary>
                            <div className="mt-2 px-4 py-3 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] text-[13px] text-[#161614] leading-[1.8] whitespace-pre-wrap">
                              {lyrics.map((line, i) => (
                                <div key={i}>{line}</div>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 푸터 */}
          <footer className="px-6 py-4 border-t border-[#E6E2D9] bg-[#FAF9F6] text-center">
            <p className="text-[12px] text-[#57534E]">
              <strong className="font-semibold text-[#161614]">Bunker 목양</strong>으로 준비한 예배 콘티입니다
            </p>
            <p className="text-[11px] text-[#8C877E] mt-0.5 tabular-nums">
              {new Date().toLocaleString('ko-KR')}
            </p>
          </footer>
        </article>

        {/* 인쇄 안내 (인쇄 시 숨김) */}
        <div className="rounded-md bg-[#F4F1EA] border border-[#E6E2D9] p-4 flex items-start gap-2.5 print:hidden">
          <Printer className="w-4 h-4 text-[#2F483B] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-[12.5px] text-[#57534E] leading-relaxed">
            인쇄 버튼을 누르면 곡 순서와 가사가 A4 용지 비율로 깔끔하게 출력되어 찬양팀과 바로 나누실 수 있습니다.
          </p>
        </div>
      </div>

      {/* 인쇄 전용 CSS */}
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          @page { size: A4; margin: 12mm; }
        }
      `}</style>
    </div>
  )
}
