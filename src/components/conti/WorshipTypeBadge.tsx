'use client'

import { WORSHIP_TYPE_META, type WorshipType } from '@/types/conti'

const COLOR_CLASS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  amber:   { bg: 'bg-[#F5B942]/[0.12]',   text: 'text-[#F5B942]',  border: 'border-[#F5B942]/25',   dot: 'bg-[#F5B942]' },
  orange:  { bg: 'bg-orange-400/[0.12]',  text: 'text-orange-300', border: 'border-orange-400/25',  dot: 'bg-orange-400' },
  emerald: { bg: 'bg-emerald-400/[0.12]', text: 'text-emerald-300', border: 'border-emerald-400/25', dot: 'bg-emerald-400' },
  indigo:  { bg: 'bg-indigo-400/[0.12]',  text: 'text-indigo-300', border: 'border-indigo-400/25',  dot: 'bg-indigo-400' },
  rose:    { bg: 'bg-rose-400/[0.12]',    text: 'text-rose-300',   border: 'border-rose-400/25',    dot: 'bg-rose-400' },
}

export default function WorshipTypeBadge({
  type,
  size = 'sm',
  className = '',
}: {
  type: WorshipType
  size?: 'sm' | 'xs'
  className?: string
}) {
  const meta = WORSHIP_TYPE_META[type]
  const c = COLOR_CLASS[meta.color] ?? COLOR_CLASS.amber
  const sizeCls = size === 'xs'
    ? 'text-[11px] px-2 py-0.5 gap-1.5'
    : 'text-[12px] px-2.5 py-0.5 gap-1.5'

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold border whitespace-nowrap break-keep ${c.bg} ${c.text} ${c.border} ${sizeCls} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${c.dot}`} />
      {meta.label}
    </span>
  )
}
