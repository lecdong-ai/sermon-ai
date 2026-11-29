'use client'

import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, X, CalendarDays } from 'lucide-react'
import type { ContiSet, WorshipType } from '@/types/conti'

interface Props {
  contis: ContiSet[]
  selectedDate: string | null
  onDateSelect: (date: string | null) => void
}

const DOT_COLORS: Record<WorshipType, string> = {
  sunday_am: 'bg-[#F5B942]',
  sunday_pm: 'bg-orange-400',
  wednesday: 'bg-emerald-400',
  dawn: 'bg-indigo-400',
  special: 'bg-rose-400',
}

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}
function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1)
}
function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}
function formatKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function formatKoreanDateShort(iso: string) {
  const parts = iso.split('-')
  if (parts.length !== 3) return iso
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  return `${Number(parts[1])}월 ${Number(parts[2])}일 (${DAY_NAMES[d.getDay()]})`
}

export default function MiniCalendar({ contis, selectedDate, onDateSelect }: Props) {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()))

  const grid = useMemo(() => {
    const first = startOfMonth(cursor)
    const firstWeekday = first.getDay()
    const start = new Date(first)
    start.setDate(first.getDate() - firstWeekday)
    const cells: Date[] = []
    for (let i = 0; i < 42; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      cells.push(d)
    }
    return cells
  }, [cursor])

  const contisByDate = useMemo(() => {
    const map: Record<string, ContiSet[]> = {}
    for (const c of contis) {
      if (!c.date) continue
      if (!map[c.date]) map[c.date] = []
      map[c.date].push(c)
    }
    return map
  }, [contis])

  const today = new Date()
  const thisMonthContis = useMemo(() => {
    return contis.filter((c) => {
      if (!c.date) return false
      const [y, m] = c.date.split('-').map(Number)
      return y === cursor.getFullYear() && m - 1 === cursor.getMonth()
    })
  }, [contis, cursor])

  const selectedContiCount = selectedDate ? (contisByDate[selectedDate]?.length ?? 0) : 0

  return (
    <div>
      {/* 헤더 + 월 네비게이션 */}
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#F5B942]" />
          <span className="text-[14px] font-bold text-[#F8F6F1] tracking-tight tabular-nums">
            {cursor.getFullYear()}년 {cursor.getMonth() + 1}월
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCursor(startOfMonth(new Date()))}
            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#A3ADC2] hover:text-[#F5B942] hover:bg-white/[0.05] transition-colors"
          >
            오늘
          </button>
          <button
            type="button"
            onClick={() => setCursor(addMonths(cursor, -1))}
            aria-label="이전 달"
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/[0.06] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursor(addMonths(cursor, 1))}
            aria-label="다음 달"
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/[0.06] text-[#A3ADC2] hover:text-[#F8F6F1] transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
        {DAY_NAMES.map((d, i) => (
          <span
            key={d}
            className={`text-[10.5px] font-semibold py-1 ${
              i === 0 ? 'text-rose-400/90' : i === 6 ? 'text-sky-400/90' : 'text-[#6C768D]'
            }`}
          >
            {d}
          </span>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7 gap-0.5">
        {grid.map((d) => {
          const key = formatKey(d)
          const dayContis = contisByDate[key] || []
          const isCurrentMonth = d.getMonth() === cursor.getMonth()
          const isToday = isSameDay(d, today)
          const isSelected = selectedDate === key
          const dayOfWeek = d.getDay()

          return (
            <button
              key={key}
              type="button"
              onClick={() => onDateSelect(isSelected ? null : key)}
              disabled={!isCurrentMonth}
              aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일${dayContis.length > 0 ? `, 콘티 ${dayContis.length}개` : ''}`}
              aria-pressed={isSelected}
              className={`relative flex flex-col items-center justify-center h-9 rounded-xl text-[12px] font-semibold tabular-nums transition-all ${
                !isCurrentMonth
                  ? 'text-[#313B52] cursor-default'
                  : isSelected
                  ? 'bg-[#F5B942] text-[#0B1020] font-bold shadow-[0_2px_10px_rgba(245,185,66,0.3)]'
                  : isToday
                  ? 'bg-[#F5B942]/10 text-[#F5B942] ring-1 ring-[#F5B942]/45'
                  : dayOfWeek === 0
                  ? 'text-rose-300/90 hover:bg-white/[0.06]'
                  : dayOfWeek === 6
                  ? 'text-sky-300/90 hover:bg-white/[0.06]'
                  : 'text-[#D6DCE8] hover:bg-white/[0.06]'
              }`}
            >
              <span className="leading-none">{d.getDate()}</span>
              {isCurrentMonth && dayContis.length > 0 && (
                <div className="flex items-center gap-0.5 mt-1">
                  {dayContis.slice(0, 3).map((c) => (
                    <span
                      key={c.id}
                      className={`w-1 h-1 rounded-full ${
                        isSelected ? 'bg-[#0B1020]/75' : DOT_COLORS[c.worship_type]
                      }`}
                    />
                  ))}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* 하단 선택 칩 또는 월 요약 */}
      <div className="mt-3.5 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2 text-[11.5px]">
        {selectedDate ? (
          <>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5B942]/[0.12] border border-[#F5B942]/25 text-[#F5B942] font-semibold truncate">
              <span>{formatKoreanDateShort(selectedDate)}</span>
              <span className="text-[#F8F6F1]/80 tabular-nums">· {selectedContiCount}개</span>
            </span>
            <button
              type="button"
              onClick={() => onDateSelect(null)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[#A3ADC2] hover:text-[#F8F6F1] hover:bg-white/[0.06] font-semibold transition-colors shrink-0"
            >
              <X className="w-3 h-3" />
              해제
            </button>
          </>
        ) : (
          <>
            <span className="text-[#6C768D] font-medium">날짜를 눌러 필터링</span>
            <span className="text-[#A3ADC2] font-semibold tabular-nums">
              이달 {thisMonthContis.length}개
            </span>
          </>
        )}
      </div>
    </div>
  )
}
