'use client'

import { useEffect, useState } from 'react'
import { Flame } from 'lucide-react'

interface DailyVerse {
  text: string
  ref: string
}

const DAILY_VERSES: DailyVerse[] = [
  { text: '여호수아가 그 백성 앞에서 이같이 이르되 보라 여호와께서 온 땅을 너희에게 주셨나니', ref: '수 1:2' },
  { text: '너는 마음을 다하고 뜻을 다하여 여호와 네 하나님을 사랑하라', ref: '마 22:37' },
  { text: '내 은혜가 네게 족하도다 이는 내 능력이 약한 데서 온전하여짐이니라', ref: '고후 12:9' },
  { text: '여호와는 나의 목자시니 내게 부족함이 없으리로다', ref: '시 23:1' },
  { text: '항상 기뻐하라 쉬지 말고 기도하라 범사에 감사하라', ref: '살전 5:16-18' },
  { text: '너희는 세상의 빛이라 산 위에 있는 동네는 숨겨지지 못할 것이요', ref: '마 5:14' },
  { text: '수고하고 무거운 짐 진 자들아 다 내게로 오라 내가 너희를 쉬게 하리라', ref: '마 11:28' },
]

function pickVerse(): DailyVerse {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24))
  return DAILY_VERSES[dayIndex % DAILY_VERSES.length]
}

interface InspirationStripProps {
  totalNotes: number
  weeklyCount: number
  streak: number
  lastRecordedAt: string | null
}

export default function InspirationStrip({ totalNotes, weeklyCount, streak, lastRecordedAt }: InspirationStripProps) {
  const [verse, setVerse] = useState<DailyVerse | null>(null)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    setVerse(pickVerse())
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  const lastGap = lastRecordedAt
    ? Math.max(0, Math.floor((now.getTime() - new Date(lastRecordedAt).getTime()) / 60_000))
    : null
  const lastLabel = lastGap == null
    ? '아직 기록 없음'
    : lastGap < 1
      ? '방금 전'
      : lastGap < 60
        ? `${lastGap}분 전`
        : lastGap < 60 * 24
          ? `${Math.floor(lastGap / 60)}시간 전`
          : `${Math.floor(lastGap / (60 * 24))}일 전`

  return (
    <div className="relative shrink-0 border-b border-[#E6E2D9] bg-white">
      <div className="relative flex items-center gap-4 px-5 py-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-7 h-7 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center shrink-0">
            <span className="text-[11px] text-[#2F483B] font-semibold">말씀</span>
          </div>
          {verse ? (
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">오늘의 말씀</p>
              <p className="text-[13px] text-[#57534E] truncate leading-snug">
                <span className="text-[#161614] font-medium">&ldquo;{verse.text}&rdquo;</span>
                <span className="text-[#8C877E] ml-1.5">— {verse.ref}</span>
              </p>
            </div>
          ) : (
            <div className="h-3 w-48 rounded bg-[#F4F1EA] animate-pulse" />
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] shrink-0">
          <Stat label="전체" value={totalNotes} unit="편" color="text-[#161614]" />
          <Divider />
          <Stat label="이번 주" value={weeklyCount} unit="회" color="text-[#2F483B]" />
          <Divider />
          <Stat label="연속" value={streak} unit="일" color="text-[#B45309]" icon={Flame} />
          <Divider />
          <div className="text-right min-w-[80px]">
            <p className="text-[10px] text-[#8C877E] font-medium">마지막 기록</p>
            <p className="text-[12px] text-[#161614] font-semibold">{lastLabel}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, unit, color, icon: Icon }: { label: string; value: number; unit: string; color: string; pulse?: boolean; icon?: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="text-right px-1.5">
      <p className="text-[10px] text-[#8C877E] font-medium">{label}</p>
      <p className={`text-sm font-semibold ${color} flex items-center justify-end gap-0.5 tabular-nums`}>
        {Icon && <Icon className="w-3 h-3" />}
        <span>{value}</span>
        <span className="text-[10px] text-[#8C877E] font-normal">{unit}</span>
      </p>
    </div>
  )
}

function Divider() {
  return <div className="w-px h-6 bg-[#E6E2D9] mx-0.5" />
}
