'use client'

import { useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Music2, Home, Calendar, Users, Music, ChevronDown, Filter } from 'lucide-react'
import type { ContiSet, WorshipType } from '@/types/conti'
import { WORSHIP_TYPE_META } from '@/types/conti'

interface Props {
  contis: ContiSet[]
  selectedDate: string | null
  filterType: WorshipType | 'all'
  onDateSelect: (date: string | null) => void
  onFilterTypeChange: (type: WorshipType | 'all') => void
}

const DOT_COLORS: Record<WorshipType, string> = {
  sunday_am: 'bg-amber-400',
  sunday_pm: 'bg-orange-400',
  wednesday: 'bg-emerald-400',
  dawn: 'bg-indigo-400',
  special: 'bg-rose-400',
}

const BADGE_COLORS: Record<WorshipType, string> = {
  sunday_am: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  sunday_pm: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
  wednesday: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  dawn: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
  special: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
}

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']
const NAV_ITEMS = [
  { path: '/conti', label: '콘티 홈', icon: Home },
  { path: '/conti/calendar', label: '예배 캘린더', icon: Calendar },
  { path: '/conti/teams', label: '팀 관리', icon: Users },
  { path: '/conti/songs', label: '곡 라이브러리', icon: Music },
]
const WORSHIP_TYPES: (WorshipType | 'all')[] = ['all', 'sunday_am', 'sunday_pm', 'wednesday', 'dawn', 'special']

function formatKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getWeekDays(): { date: Date; key: string }[] {
  const now = new Date()
  const start = new Date(now)
  start.setDate(now.getDate() - now.getDay())
  start.setHours(0, 0, 0, 0)
  const days: { date: Date; key: string }[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    days.push({ date: d, key: formatKey(d) })
  }
  return days
}

function isToday(d: Date) {
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
}

export default function ContiLeftPanel({
  contis,
  selectedDate,
  filterType,
  onDateSelect,
  onFilterTypeChange,
}: Props) {
  const router = useRouter()
  const path = usePathname()
  const [mobileExpanded, setMobileExpanded] = useState(false)

  const contisByDate = useMemo(() => {
    const map: Record<string, ContiSet[]> = {}
    for (const c of contis) {
      if (!c.date) continue
      if (!map[c.date]) map[c.date] = []
      map[c.date].push(c)
    }
    return map
  }, [contis])

  const weekDays = useMemo(() => getWeekDays(), [])

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = { all: contis.length }
    for (const t of WORSHIP_TYPES) {
      if (t === 'all') continue
      map[t] = contis.filter((c) => c.worship_type === t).length
    }
    return map
  }, [contis])

  const activeFilterSummary =
    filterType !== 'all'
      ? WORSHIP_TYPE_META[filterType].label
      : selectedDate
      ? selectedDate
      : '전체 보기'

  return (
    <div className="w-full lg:w-60 flex-shrink-0 bg-[#0F1629] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col lg:sticky lg:top-0 lg:max-h-screen overflow-y-auto scrollbar-thin">
      {/* Mobile collapsible summary bar */}
      <button
        type="button"
        onClick={() => setMobileExpanded((v) => !v)}
        className="lg:hidden flex items-center justify-between px-4 py-3 text-left border-b border-white/10 bg-[#151D33]/60"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Filter className="w-4 h-4 text-[#F5B942] shrink-0" />
          <span className="text-[13px] font-semibold text-[#F8F6F1] truncate break-keep">
            이번 주 일정 · 예배 필터
          </span>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white/[0.06] text-slate-300 shrink-0">
            {activeFilterSummary}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${
            mobileExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Desktop panel header */}
      <div className="hidden lg:flex items-center gap-2.5 px-4 py-4 border-b border-white/10">
        <div className="w-7 h-7 rounded-lg bg-[#151D33] border border-[#F5B942]/30 flex items-center justify-center">
          <Music2 className="w-3.5 h-3.5 text-[#F5B942]" />
        </div>
        <div>
          <h2 className="text-[14px] font-bold text-[#F8F6F1] leading-tight">예배 일정 · 필터</h2>
          <p className="text-[11px] text-slate-400 font-medium">주간 콘티 탐색</p>
        </div>
      </div>

      {/* Collapsible body on mobile, always visible on lg */}
      <div className={`${mobileExpanded ? 'flex' : 'hidden'} lg:flex flex-col flex-1`}>
        {/* 이번 주 스트립 */}
        <div className="px-3 pt-3.5 pb-3 border-b border-white/10">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
            이번 주
          </h3>
          <div className="space-y-0.5">
            {weekDays.map(({ date, key }, i) => {
              const dayContis = contisByDate[key] || []
              const isPast = date < new Date(new Date().toDateString())
              const today = isToday(date)
              const isSelected = selectedDate === key

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onDateSelect(isSelected ? null : key)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'bg-[#151D33] ring-1 ring-[#F5B942]/40'
                      : today
                      ? 'bg-indigo-500/10'
                      : 'hover:bg-white/[0.04]'
                  } ${isPast && !isSelected && !today ? 'opacity-45' : ''}`}
                >
                  <div className="flex flex-col items-center w-8 flex-shrink-0">
                    <span
                      className={`text-[10.5px] font-bold leading-none ${
                        i === 0 ? 'text-rose-400' : i === 6 ? 'text-sky-400' : 'text-slate-400'
                      }`}
                    >
                      {DAY_NAMES[i]}
                    </span>
                    <span
                      className={`text-[13px] font-bold leading-tight mt-0.5 ${
                        today ? 'text-[#F5B942]' : 'text-[#F8F6F1]'
                      }`}
                    >
                      {date.getDate()}
                    </span>
                  </div>

                  {today && !isSelected && (
                    <span className="text-[9.5px] font-bold text-[#F5B942] bg-[#F5B942]/15 px-1.5 py-0.5 rounded">
                      오늘
                    </span>
                  )}

                  <div className="flex-1 min-w-0 text-right">
                    {dayContis.length > 0 ? (
                      dayContis.map((c) => (
                        <span
                          key={c.id}
                          className={`inline-block text-[10.5px] font-semibold px-1.5 py-0.5 rounded border ${BADGE_COLORS[c.worship_type]} truncate max-w-full`}
                        >
                          {WORSHIP_TYPE_META[c.worship_type].short}{' '}
                          {c.title.length > 6 ? c.title.slice(0, 6) + '…' : c.title}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-600 font-medium">—</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* 네비게이션 */}
        <div className="py-3 px-3 border-b border-white/10 space-y-0.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
            콘티 메뉴
          </h3>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = path === item.path
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => router.push(item.path)}
                className={`relative w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-all break-keep ${
                  isActive
                    ? 'bg-[#151D33] text-[#F8F6F1] font-semibold ring-1 ring-white/10'
                    : 'text-slate-300/80 hover:text-[#F8F6F1] hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#F5B942]" />
                )}
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F5B942]' : 'text-slate-400'}`} />
                <span className="flex-1 text-left">{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* 예배유형 필터 */}
        <div className="py-3 px-3 flex-1">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
            예배 유형
          </h3>
          <div className="space-y-0.5">
            {WORSHIP_TYPES.map((t) => {
              const isActive = filterType === t
              const meta = t === 'all' ? null : WORSHIP_TYPE_META[t]
              const count = typeCounts[t]
              if (count === 0 && t !== 'all') return null

              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onFilterTypeChange(isActive && t !== 'all' ? 'all' : t)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium transition-all break-keep ${
                    isActive
                      ? 'bg-[#151D33] text-[#F8F6F1] font-semibold ring-1 ring-white/10'
                      : 'text-slate-300/80 hover:text-[#F8F6F1] hover:bg-white/[0.04]'
                  }`}
                >
                  {t === 'all' ? (
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                  ) : (
                    <span className={`w-2 h-2 rounded-full ${DOT_COLORS[t]}`} />
                  )}
                  <span className="flex-1 text-left">{meta ? meta.label : '전체 예배'}</span>
                  <span className="text-[11px] text-slate-400 tabular-nums">{count}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 하단 Bunker 홈 이동 */}
        <div className="p-3 border-t border-white/10 mt-auto">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-[#F8F6F1] border border-white/10 text-[12.5px] font-semibold transition-colors"
            title="Bunker 목양 홈으로 이동"
          >
            <Home className="w-4 h-4 text-[#F5B942]" />
            <span>Bunker 목양 홈</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
