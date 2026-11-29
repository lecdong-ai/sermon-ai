'use client'

import { useMemo } from 'react'
import dynamic from 'next/dynamic'
import { useApp } from '@/lib/dashboard/store'

const BarChart = dynamic(() => import('recharts').then(m => m.BarChart), { ssr: false })
const Bar = dynamic(() => import('recharts').then(m => m.Bar), { ssr: false })
const XAxis = dynamic(() => import('recharts').then(m => m.XAxis), { ssr: false })
const YAxis = dynamic(() => import('recharts').then(m => m.YAxis), { ssr: false })
const CartesianGrid = dynamic(() => import('recharts').then(m => m.CartesianGrid), { ssr: false })
const Tooltip = dynamic(() => import('recharts').then(m => m.Tooltip), { ssr: false })
const Area = dynamic(() => import('recharts').then(m => m.Area), { ssr: false })
const AreaChart = dynamic(() => import('recharts').then(m => m.AreaChart), { ssr: false })
const PieChart = dynamic(() => import('recharts').then(m => m.PieChart), { ssr: false })
const Pie = dynamic(() => import('recharts').then(m => m.Pie), { ssr: false })
const ResponsiveContainer = dynamic(() => import('recharts').then(m => m.ResponsiveContainer), { ssr: false })
const Cell = dynamic(() => import('recharts').then(m => m.Cell), { ssr: false })

const EDITORIAL_PALETTE = [
  '#2F483B',
  '#161614',
  '#57534E',
  '#8C6D46',
  '#4A6B5D',
  '#8C877E',
  '#3A5A6B',
  '#7A5C58',
  '#6B7B6E',
  '#A39A8B',
]

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-[#E6E2D9] rounded-md px-3.5 py-2.5 shadow-[0_6px_20px_rgba(22,22,20,0.08)] text-[#161614]">
      <p className="text-[11px] font-medium text-[#8C877E] m-0">{label}</p>
      <p className="font-editorial text-[17px] font-semibold text-[#161614] mt-0.5 mb-0 tabular-nums">
        {payload[0].value}
        <span className="text-[12px] font-normal text-[#57534E] ml-1">편</span>
      </p>
    </div>
  )
}

function StatCard({ indexLabel, label, value }: { indexLabel: string; label: string; value: number }) {
  return (
    <div className="bg-white border border-[#E6E2D9] rounded-md p-5 shadow-[0_1px_3px_rgba(22,22,20,0.02)]">
      <div className="flex items-center justify-between">
        <span className="font-editorial text-[13px] text-[#8C877E]">{indexLabel}</span>
        <span className="text-[11px] uppercase tracking-[0.1em] text-[#8C877E]">COUNT</span>
      </div>
      <p className="text-[13px] font-medium text-[#57534E] mt-3">{label}</p>
      <p className="font-editorial text-[2rem] font-medium tracking-[-0.02em] text-[#161614] mt-0.5 tabular-nums">
        {value}
      </p>
    </div>
  )
}

function ChartCard({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-6 shadow-[0_1px_3px_rgba(22,22,20,0.02)] ${className || ''}`}>
      <h3 className="text-[11.5px] font-medium text-[#8C877E] mb-4 pb-2.5 border-b border-[#E6E2D9] tracking-[0.12em] uppercase">
        {title}
      </h3>
      {children}
    </div>
  )
}

export default function StatisticsPage() {
  const { state } = useApp()
  const { sermons, themes, series } = state

  const totalSermons = sermons.length

  const yearData = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of sermons) map.set(s.date.slice(0, 4), (map.get(s.date.slice(0, 4)) || 0) + 1)
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([year, count]) => ({ name: `${year}년`, count }))
  }, [sermons])

  const monthData = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of sermons) map.set(s.date.slice(0, 7), (map.get(s.date.slice(0, 7)) || 0) + 1)
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([month, count]) => ({ name: month.slice(5), count }))
  }, [sermons])

  const bookData = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of sermons) map.set(s.bibleBook, (map.get(s.bibleBook) || 0) + 1)
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([book, count]) => ({ name: book, count }))
  }, [sermons])

  const themeData = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of sermons) {
      for (const tid of s.themeIds) {
        const theme = themes.find((t) => t.id === tid)
        if (theme) map.set(theme.name, (map.get(theme.name) || 0) + 1)
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))
  }, [sermons, themes])

  const seasonData = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of sermons) if (s.season) map.set(s.season, (map.get(s.season) || 0) + 1)
    return Array.from(map.entries()).map(([season, count], i) => ({
      name: season,
      count,
      fill: EDITORIAL_PALETTE[i % EDITORIAL_PALETTE.length],
    }))
  }, [sermons])

  const audienceData = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of sermons) map.set(s.audience, (map.get(s.audience) || 0) + 1)
    return Array.from(map.entries()).map(([a, count]) => ({ name: a, count }))
  }, [sermons])

  const seriesData = useMemo(() => {
    return series.map((srs) => ({ name: srs.name, count: sermons.filter((s) => s.seriesId === srs.id).length })).filter(s => s.count > 0)
  }, [series, sermons])

  const summaryCards = useMemo(() => [
    { indexLabel: '01', label: '전체 설교', value: totalSermons },
    { indexLabel: '02', label: '사용 태그', value: themes.length },
    { indexLabel: '03', label: '시리즈', value: series.length },
    { indexLabel: '04', label: '설교자', value: new Set(sermons.map((s) => s.preacher)).size },
  ], [totalSermons, themes.length, series.length, sermons])

  const axisStyle = useMemo(() => ({
    fontSize: 11,
    fill: '#8C877E',
    fontFamily: 'var(--font-noto-sans-kr), sans-serif',
  }), [])
  const gridStyle = useMemo(() => ({ stroke: '#E6E2D9', strokeDasharray: '4 4' }), [])

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="pb-5 border-b border-[#E6E2D9]">
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
          ANALYTICS &amp; ARCHIVE
        </p>
        <h2 className="font-editorial text-[1.5rem] sm:text-[1.75rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
          설교 통계 및 흐름
        </h2>
        <p className="text-[13.5px] text-[#57534E] mt-1">
          설교 본문, 절기, 주제별 사역의 흐름을 차분히 살핍니다.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="연도별 설교 수">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={yearData} barSize={32}>
              <CartesianGrid {...gridStyle} vertical={false} />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} dy={8} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} dx={-8} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#2F483B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="월별 설교 추이">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthData}>
              <CartesianGrid {...gridStyle} vertical={false} />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} dy={8} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} dx={-8} />
              <Tooltip content={<CustomTooltip />} />
              <defs>
                <linearGradient id="editorialMonthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2F483B" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#2F483B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="count"
                stroke="#2F483B"
                strokeWidth={2}
                fill="url(#editorialMonthGrad)"
                dot={{ fill: '#2F483B', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, stroke: '#2F483B', strokeWidth: 2, fill: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="성경책별 TOP 10">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={bookData} layout="vertical" barSize={16}>
              <CartesianGrid {...gridStyle} horizontal={true} vertical={false} />
              <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" width={65} tick={{ ...axisStyle, fill: '#161614', fontWeight: 500 }} axisLine={false} tickLine={false} dx={-4} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {bookData.map((_, i) => (
                  <Cell key={i} fill={EDITORIAL_PALETTE[i % EDITORIAL_PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="주제별 TOP 10">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={themeData.slice(0, 10)} layout="vertical" barSize={16}>
              <CartesianGrid {...gridStyle} horizontal={true} vertical={false} />
              <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" width={55} tick={{ ...axisStyle, fill: '#161614', fontWeight: 500 }} axisLine={false} tickLine={false} dx={-4} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {themeData.slice(0, 10).map((_, i) => (
                  <Cell key={i} fill={EDITORIAL_PALETTE[(i + 2) % EDITORIAL_PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="절기별 설교 분포">
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={seasonData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  cornerRadius={2}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {seasonData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {seasonData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                <span className="text-[12px] text-[#57534E]">{item.name}</span>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="회중별 설교 수">
          {audienceData.length === 0 ? (
            <p className="text-sm text-[#8C877E] py-8 text-center">데이터가 없습니다</p>
          ) : (
            <div className="space-y-3">
              {audienceData.sort((a, b) => b.count - a.count).map((item, i) => {
                const max = Math.max(...audienceData.map(d => d.count), 1)
                const pct = (item.count / max) * 100
                return (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="text-[13px] w-20 shrink-0 font-medium text-[#161614]">{item.name}</span>
                    <div className="flex-1 h-2.5 rounded-full overflow-hidden bg-[#F4F1EA]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: EDITORIAL_PALETTE[i % EDITORIAL_PALETTE.length],
                        }}
                      />
                    </div>
                    <span className="text-[12px] font-medium w-8 text-right text-[#57534E] tabular-nums">{item.count}</span>
                  </div>
                )
              })}
            </div>
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="시리즈별 설교 수">
          {seriesData.length > 0 ? (
            <div className="space-y-3">
              {seriesData.sort((a, b) => b.count - a.count).map((item) => {
                const max = Math.max(...seriesData.map(d => d.count), 1)
                const pct = (item.count / max) * 100
                return (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="text-[13px] flex-1 truncate font-medium text-[#161614]">{item.name}</span>
                    <div className="flex-1 h-2.5 rounded-full overflow-hidden max-w-[180px] bg-[#F4F1EA]">
                      <div
                        className="h-full rounded-full transition-all duration-500 bg-[#2F483B]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[12px] font-medium w-8 text-right text-[#57534E] tabular-nums">{item.count}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-[#8C877E] py-8 text-center">등록된 시리즈가 없습니다</p>
          )}
        </ChartCard>

        <ChartCard title="주제 태그 인덱스">
          <div className="flex flex-wrap gap-2 items-center justify-start py-2">
            {themeData.slice(0, 20).map((item) => {
              const maxCount = themeData[0]?.count || 1
              const size = 12 + (item.count / maxCount) * 6
              return (
                <span
                  key={item.name}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-medium border border-[#E6E2D9] bg-[#FAF9F6] text-[#161614]"
                  style={{ fontSize: `${size}px` }}
                >
                  <span>{item.name}</span>
                  <span className="text-[11px] text-[#8C877E] tabular-nums">{item.count}</span>
                </span>
              )
            })}
            {themeData.length === 0 && (
              <p className="text-sm text-[#8C877E] py-4">사용된 태그가 없습니다</p>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-[#E6E2D9] space-y-3">
            <div>
              <h4 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-[0.1em] mb-1">적게 다룬 성경책</h4>
              <p className="text-[12.5px] text-[#57534E] leading-relaxed">
                {bookData.length < 3 ? '데이터가 충분하지 않습니다' : bookData.slice(-5).map(b => b.name).join(', ')}
              </p>
            </div>
            <div>
              <h4 className="text-[11px] font-medium text-[#8C877E] uppercase tracking-[0.1em] mb-1">적게 다룬 주제</h4>
              <p className="text-[12.5px] text-[#57534E] leading-relaxed">
                {themeData.length < 3 ? '데이터가 충분하지 않습니다' : themeData.slice(-5).map(t => t.name).join(', ')}
              </p>
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
