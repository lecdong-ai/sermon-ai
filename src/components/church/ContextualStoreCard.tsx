'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, ShoppingBag } from 'lucide-react'
import { createClient, hasSupabaseClient } from '@/lib/supabase/client'
import { DEFAULT_STORE_ITEMS } from '@/lib/church/constants'
import type { ChurchStoreItem, StoreCategory } from '@/lib/church/types'

interface ContextualStoreCardProps {
  category: StoreCategory
  contextTitle: string
  contextDescription: string
}

export default function ContextualStoreCard({
  category,
  contextTitle,
  contextDescription,
}: ContextualStoreCardProps) {
  const [item, setItem] = useState<ChurchStoreItem | null>(
    DEFAULT_STORE_ITEMS.find((i) => i.category === category) ?? DEFAULT_STORE_ITEMS[0],
  )

  useEffect(() => {
    if (!hasSupabaseClient()) return
    const supabase = createClient()
    supabase
      .from('church_store_items')
      .select('*')
      .eq('category', category)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .limit(1)
      .then(({ data }) => {
        if (data && data.length > 0) {
          setItem(data[0] as ChurchStoreItem)
        }
      })
      .catch(() => {})
  }, [category])

  if (!item) return null

  return (
    <aside className="bg-white border border-[#E5E4DF] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-lg bg-[#F1F0EC] border border-[#E5E4DF] flex items-center justify-center shrink-0 text-[#0F172A]">
          <ShoppingBag className="w-4 h-4" />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              {contextTitle}
            </span>
            {item.badge_text && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F0EC] text-[#1E293B] border border-[#E5E4DF]">
                {item.badge_text}
              </span>
            )}
          </div>
          <h3 className="text-sm font-bold text-[#0F172A] truncate">{item.title}</h3>
          <p className="text-xs text-[#475569] leading-relaxed">
            {contextDescription} · <span className="font-semibold text-[#0F172A]">{item.price_label}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/church/store"
          className="px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] hover:bg-[#F1F0EC] text-xs font-medium text-[#475569] transition-colors"
        >
          전체 보기
        </Link>
        <a
          href={item.store_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
        >
          <span>스마트스토어</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </aside>
  )
}
