'use client'

import Link from 'next/link'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { QtQueryParams } from '@/types/qt-index'

const SEASON_OPTIONS = [
  { label: '전체', value: undefined },
  { label: '대림', value: '대림' },
  { label: '성탄', value: '성탄' },
  { label: '사순', value: '사순' },
  { label: '부활', value: '부활' },
  { label: '연중', value: '연중' },
] as const

interface QtFilterBarProps {
  currentParams: QtQueryParams
}

export function QtFilterBar({ currentParams }: QtFilterBarProps) {
  const router = useRouter()
  const pathname = usePathname() || '/qt'
  const searchParams = useSearchParams()
  const inputRef = useRef<HTMLInputElement>(null)
  const [searchValue, setSearchValue] = useState(currentParams.search ?? '')

  useEffect(() => {
    setSearchValue(currentParams.search ?? '')
  }, [currentParams.search])

  const buildHref = useCallback(
    (updates: Partial<QtQueryParams>) => {
      const params = new URLSearchParams(searchParams?.toString() || '')
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === '' || value === null) {
          params.delete(key)
        } else {
          params.set(key, String(value))
        }
      })
      if (!('page' in updates)) {
        params.delete('page')
      }
      const qs = params.toString()
      return qs ? `${pathname}?${qs}` : pathname
    },
    [pathname, searchParams]
  )

  const submitSearch = (term: string) => {
    router.push(buildHref({ search: term.trim() || undefined }))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submitSearch(searchValue)
    }
  }

  const handleClearSearch = () => {
    setSearchValue('')
    inputRef.current?.focus()
    router.push(buildHref({ search: undefined }))
  }

  const hasActiveFilter = Boolean(currentParams.season || currentParams.search || currentParams.tag)

  return (
    <div className="space-y-4">
      {/* Underlined Editorial Season Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E6E2D9] pb-1">
        <nav
          aria-label="절기별 큐티 필터"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto scrollbar-hide -mx-1 px-1"
        >
          {SEASON_OPTIONS.map((opt) => {
            const isActive = opt.value
              ? currentParams.season === opt.value
              : !currentParams.season
            const href = buildHref({
              season: opt.value as QtQueryParams['season'] | undefined,
            })

            return (
              <Link
                key={opt.label}
                href={href}
                aria-current={isActive ? 'true' : undefined}
                className={`inline-flex items-center min-h-[44px] py-2 text-[14px] whitespace-nowrap shrink-0 border-b-2 -mb-[5px] transition-colors ${
                  isActive
                    ? 'border-[#161614] text-[#161614] font-semibold'
                    : 'border-transparent text-[#57534E] hover:text-[#161614]'
                }`}
              >
                {opt.label}
              </Link>
            )
          })}
        </nav>

        {hasActiveFilter && (
          <div className="flex items-center gap-3 pb-2 md:pb-0">
            {currentParams.tag && (
              <span className="text-[12.5px] text-[#2F483B] font-medium">
                #{currentParams.tag}
              </span>
            )}
            <Link
              href={pathname}
              className="inline-flex items-center gap-1 text-[13px] text-[#57534E] hover:text-[#161614] underline underline-offset-4 decoration-[#E6E2D9] hover:decoration-[#161614] transition-colors whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>필터 초기화</span>
            </Link>
          </div>
        )}
      </div>

      {/* Search & Sort Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E] pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="제목, 본문, 성경 구절로 검색 (Enter)"
            aria-label="제목, 본문, 성경 구절 검색"
            className="w-full min-h-[44px] pl-10 pr-20 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#161614] transition-colors"
          />
          {searchValue && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="검색어 지우기"
              className="absolute right-12 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-[#8C877E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => submitSearch(searchValue)}
            aria-label="검색 실행"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[34px] px-2.5 rounded text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
          >
            검색
          </button>
        </div>

        <select
          value={currentParams.sort ?? 'latest'}
          onChange={(e) =>
            router.push(buildHref({ sort: e.target.value as QtQueryParams['sort'] }))
          }
          className="min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] focus:outline-none focus:border-[#161614] shrink-0 transition-colors"
          aria-label="정렬 방식"
        >
          <option value="latest">최신순</option>
          <option value="popular">인기순</option>
        </select>
      </div>
    </div>
  )
}
