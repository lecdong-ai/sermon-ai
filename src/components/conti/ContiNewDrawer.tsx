'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import type { ContiSet, ContiItem, WorshipType } from '@/types/conti'
import { WORSHIP_TYPE_META } from '@/types/conti'
import { getSampleConti } from '@/lib/conti/samples'
import {
  loadMockContiList,
  saveMockContiList,
  saveMockContiDetail,
  loadMockContiDetail,
} from '@/lib/conti/mockStorage'
import {
  X,
  Music2,
  Copy,
  Calendar,
  FileText,
  Sparkles,
  AlertCircle,
  ArrowRight,
  Check,
} from 'lucide-react'

interface Props {
  onClose: () => void
  onCreated: (conti: ContiSet, items: ContiItem[]) => void
  existingContis: ContiSet[]
}

const WORSHIP_CARD_STYLE: Record<
  WorshipType,
  { dot: string; activeBorder: string; activeBg: string; activeText: string; desc: string }
> = {
  sunday_am: {
    dot: 'bg-[#F5B942]',
    activeBorder: 'border-[#F5B942]/50 ring-1 ring-[#F5B942]/25',
    activeBg: 'bg-[#F5B942]/[0.09]',
    activeText: 'text-[#F5B942]',
    desc: '주일 1·2부 대예배',
  },
  sunday_pm: {
    dot: 'bg-orange-400',
    activeBorder: 'border-orange-400/50 ring-1 ring-orange-400/25',
    activeBg: 'bg-orange-400/[0.09]',
    activeText: 'text-orange-300',
    desc: '오후·청년 찬양예배',
  },
  wednesday: {
    dot: 'bg-emerald-400',
    activeBorder: 'border-emerald-400/50 ring-1 ring-emerald-400/25',
    activeBg: 'bg-emerald-400/[0.09]',
    activeText: 'text-emerald-300',
    desc: '수요 말씀·기도회',
  },
  dawn: {
    dot: 'bg-indigo-400',
    activeBorder: 'border-indigo-400/50 ring-1 ring-indigo-400/25',
    activeBg: 'bg-indigo-400/[0.09]',
    activeText: 'text-indigo-300',
    desc: '새벽 기도회 찬양',
  },
  special: {
    dot: 'bg-rose-400',
    activeBorder: 'border-rose-400/50 ring-1 ring-rose-400/25',
    activeBg: 'bg-rose-400/[0.09]',
    activeText: 'text-rose-300',
    desc: '부흥회·절기·특별집회',
  },
}

function getDateIso(offsetDays = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getUpcomingSundayIso(weeksAhead = 0): string {
  const d = new Date()
  const diff = (7 - d.getDay()) % 7 + weeksAhead * 7
  d.setDate(d.getDate() + diff)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function ContiNewDrawer({ onClose, onCreated, existingContis }: Props) {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(() => getDateIso(0))
  const [worshipType, setWorshipType] = useState<WorshipType>('sunday_am')
  const [memo, setMemo] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const titleInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const prevConti = useMemo(() => {
    return (
      existingContis
        .filter((c) => c.worship_type === worshipType && c.id !== '')
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0] || null
    )
  }, [existingContis, worshipType])

  const suggestedTitle = useMemo(() => {
    const meta = WORSHIP_TYPE_META[worshipType]
    const formatted = date ? date.replace(/-/g, '.') : ''
    return formatted ? `${formatted} ${meta.label}` : meta.label
  }, [date, worshipType])

  function createContiAndSave(items: ContiItem[]) {
    const newContiId = `mock-conti-${Date.now()}`
    const newConti: ContiSet = {
      id: newContiId,
      user_id: 'mock-user',
      title: title.trim(),
      date,
      worship_type: worshipType,
      memo: memo.trim(),
      is_public: false,
      share_token: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const finalizedItems: ContiItem[] = items.map((item, idx) => ({
      id: `ci-${newContiId}-${idx}`,
      conti_id: newContiId,
      song_id: item.song_id,
      position: idx + 1,
      key: item.key || null,
      bpm_override: item.bpm_override || null,
      transition_memo: item.transition_memo || '',
      memo: item.memo || '',
      song: item.song || undefined,
    }))

    const stored = loadMockContiList()
    saveMockContiList([newConti, ...stored])
    saveMockContiDetail(newContiId, { conti: newConti, items: finalizedItems })

    onCreated(newConti, finalizedItems)
    onClose()
  }

  function handleCreate(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!title.trim()) {
      setErrorMsg('콘티 제목을 입력해 주세요.')
      titleInputRef.current?.focus()
      return
    }
    setErrorMsg(null)
    createContiAndSave([])
  }

  function handleLoadFromTemplate() {
    if (!prevConti) return
    if (!title.trim()) {
      setErrorMsg('먼저 새 콘티 제목을 입력하거나 추천 제목을 선택해 주세요.')
      titleInputRef.current?.focus()
      return
    }

    const detail = loadMockContiDetail(prevConti.id) || getSampleConti(prevConti.id)
    if (!detail) {
      setErrorMsg('이전 콘티의 곡 정보를 불러올 수 없습니다.')
      return
    }

    setErrorMsg(null)
    createContiAndSave(detail.items)
  }

  const todayIso = getDateIso(0)
  const thisSundayIso = getUpcomingSundayIso(0)
  const nextSundayIso = getUpcomingSundayIso(1)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#050812]/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="conti-new-drawer-title"
    >
      <div
        className="relative w-full max-w-lg h-full bg-[#101626] border-l border-white/[0.08] shadow-[0_0_80px_rgba(0,0,0,0.7)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 상단 은은한 앰버 글로우 */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#F5B942]/[0.07] blur-3xl"
          aria-hidden="true"
        />

        {/* 헤더 */}
        <div className="relative flex items-start justify-between gap-3 px-6 py-5 border-b border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#F5B942]/15 border border-[#F5B942]/30 flex items-center justify-center shrink-0">
              <Music2 className="w-5 h-5 text-[#F5B942]" />
            </div>
            <div className="min-w-0">
              <h2
                id="conti-new-drawer-title"
                className="text-[17px] font-bold text-[#F8F6F1] tracking-tight break-keep"
              >
                새 콘티 만들기
              </h2>
              <p className="text-[12.5px] text-[#A3ADC2] mt-0.5 break-keep">
                예배 일정을 정하고 A4 악보 편집을 시작하세요
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-white/[0.06] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 폼 본문 */}
        <form onSubmit={handleCreate} className="relative flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {errorMsg && (
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-500/[0.12] border border-rose-400/30 text-rose-200 text-[13px] font-medium break-keep">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* 콘티 제목 */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="conti-title-input"
                  className="text-[12.5px] font-semibold text-[#F8F6F1]"
                >
                  콘티 제목 <span className="text-[#F5B942]">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setTitle(suggestedTitle)
                    setErrorMsg(null)
                  }}
                  className="text-[11.5px] font-medium text-[#F5B942]/90 hover:text-[#F7C65E] transition-colors truncate max-w-[220px]"
                  title="추천 제목 자동 입력"
                >
                  추천: {suggestedTitle}
                </button>
              </div>
              <input
                ref={titleInputRef}
                id="conti-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (errorMsg) setErrorMsg(null)
                }}
                placeholder={`예: ${suggestedTitle}`}
                autoFocus
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#131B2E] border border-white/[0.1] text-[14px] text-[#F8F6F1] placeholder:text-[#6C768D] focus:outline-none focus:border-[#F5B942]/55 focus:ring-2 focus:ring-[#F5B942]/15 transition-all"
              />
            </div>

            {/* 예배 유형 카드 선택 */}
            <div>
              <span className="text-[12.5px] font-semibold text-[#F8F6F1] mb-2.5 block">
                예배 유형
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(Object.keys(WORSHIP_TYPE_META) as WorshipType[]).map((t) => {
                  const meta = WORSHIP_TYPE_META[t]
                  const style = WORSHIP_CARD_STYLE[t]
                  const active = worshipType === t
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setWorshipType(t)}
                      className={`relative flex flex-col items-start text-left px-3.5 py-3 min-h-[60px] rounded-xl border transition-all break-keep ${
                        active
                          ? `${style.activeBg} ${style.activeBorder}`
                          : 'bg-[#131B2E] border-white/[0.08] hover:bg-[#18223A] hover:border-white/[0.14]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} />
                          <span
                            className={`text-[13.5px] font-bold ${
                              active ? style.activeText : 'text-[#F8F6F1]'
                            }`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        {active && <Check className={`w-3.5 h-3.5 shrink-0 ${style.activeText}`} />}
                      </div>
                      <span className="text-[11px] text-[#6C768D] mt-1">{style.desc}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 예배 날짜 */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="conti-date-input"
                  className="text-[12.5px] font-semibold text-[#F8F6F1] inline-flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#F5B942]" />
                  예배 날짜
                </label>
                <div className="flex items-center gap-1">
                  {[
                    { label: '오늘', value: todayIso },
                    { label: '이번 주일', value: thisSundayIso },
                    { label: '다음 주일', value: nextSundayIso },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDate(preset.value)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors ${
                        date === preset.value
                          ? 'bg-[#F5B942]/15 text-[#F5B942] border border-[#F5B942]/30'
                          : 'text-[#A3ADC2] hover:text-[#F8F6F1] bg-white/[0.04] hover:bg-white/[0.08]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="conti-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#131B2E] border border-white/[0.1] text-[14px] text-[#F8F6F1] [color-scheme:dark] focus:outline-none focus:border-[#F5B942]/55 focus:ring-2 focus:ring-[#F5B942]/15 transition-all tabular-nums"
              />
            </div>

            {/* 메모 */}
            <div>
              <label
                htmlFor="conti-memo-input"
                className="text-[12.5px] font-semibold text-[#F8F6F1] inline-flex items-center gap-1.5 mb-2"
              >
                <FileText className="w-3.5 h-3.5 text-[#A3ADC2]" />
                사역 메모 <span className="text-[#6C768D] font-normal">(선택)</span>
              </label>
              <textarea
                id="conti-memo-input"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="예: 새신자 환영 · 찬양팀 7명 · 설교 후 결단 찬양 연결"
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#131B2E] border border-white/[0.1] text-[13.5px] text-[#F8F6F1] placeholder:text-[#6C768D] focus:outline-none focus:border-[#F5B942]/55 focus:ring-2 focus:ring-[#F5B942]/15 resize-none transition-all leading-relaxed"
              />
            </div>

            {/* 이전 콘티 복제 옵션 */}
            {prevConti && (
              <div className="rounded-2xl bg-[#131B2E] border border-[#F5B942]/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#F5B942]">
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>이전 {WORSHIP_TYPE_META[worshipType].label} 구성 불러오기</span>
                    </div>
                    <p className="text-[13.5px] font-semibold text-[#F8F6F1] mt-1.5 truncate break-keep">
                      &ldquo;{prevConti.title}&rdquo;
                    </p>
                    <p className="text-[11.5px] text-[#6C768D] mt-0.5 tabular-nums">
                      {prevConti.date || '날짜 미정'} · 곡 순서와 구성을 그대로 복제합니다
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLoadFromTemplate}
                  className="mt-3 w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5B942]/[0.12] hover:bg-[#F5B942]/20 border border-[#F5B942]/30 text-[#F5B942] text-[12.5px] font-bold transition-colors"
                >
                  <span>이전 곡 구성으로 바로 만들기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* 하단 고정 액션 바 */}
          <div className="px-6 py-4 border-t border-white/[0.08] bg-[#0D1322]/90 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl text-[13.5px] font-semibold text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-white/[0.06] transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] text-[13.5px] font-bold inline-flex items-center gap-1.5 shadow-[0_4px_18px_-2px_rgba(245,185,66,0.35)] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>콘티 만들기</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
