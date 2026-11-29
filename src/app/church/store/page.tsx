'use client'

import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, ShoppingBag } from 'lucide-react'
import { createClient, hasSupabaseClient } from '@/lib/supabase/client'
import { DEFAULT_STORE_ITEMS } from '@/lib/church/constants'
import type { ChurchStoreItem, StoreCategory } from '@/lib/church/types'

const CATEGORY_LABELS: Record<'all' | StoreCategory, string> = {
  all: '전체 큐레이션',
  fruit: '심방 선물 (과일)',
  snack: '주일학교 간식',
  welcome: '새가족 웰컴 키트',
  digital: '디지털 템플릿',
}

export default function ChurchStorePage() {
  const [items, setItems] = useState<ChurchStoreItem[]>(DEFAULT_STORE_ITEMS)
  const [category, setCategory] = useState<'all' | StoreCategory>('all')

  useEffect(() => {
    if (!hasSupabaseClient()) return
    const supabase = createClient()
    supabase
      .from('church_store_items')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setItems(data as ChurchStoreItem[])
        }
      })
      .catch(() => {})
  }, [])

  const filtered = useMemo(
    () => (category === 'all' ? items : items.filter((i) => i.category === category)),
    [items, category],
  )

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E4DF] pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Ministry Store</p>
        <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">사역자 전용 스마트스토어 큐레이션</h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-1">
          심방 선물세트, 주일학교 간식 패키지, 새가족 웰컴 키트, 목양 디지털 템플릿을 바로 연결합니다.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(CATEGORY_LABELS) as Array<'all' | StoreCategory>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              category === key
                ? 'bg-[#0F172A] text-white'
                : 'bg-white border border-[#E5E4DF] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {CATEGORY_LABELS[key]}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="bg-white border border-[#E5E4DF] rounded-xl p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0F172A]" />
                  <span>{CATEGORY_LABELS[item.category]}</span>
                </div>
                {item.badge_text && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F1F0EC] text-[#0F172A] border border-[#E5E4DF]">
                    {item.badge_text}
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-[#0F172A]">{item.title}</h2>
              {item.subtitle && (
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{item.subtitle}</p>
              )}
            </div>

            <div className="pt-4 border-t border-[#E5E4DF] flex items-center justify-between gap-3">
              <span className="text-base font-bold text-[#0F172A] tabular-nums">{item.price_label}</span>
              <a
                href={item.store_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
              >
                <span>스마트스토어에서 보기</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
