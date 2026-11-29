'use client'

import Link from 'next/link'
import { useSearchParams, usePathname } from 'next/navigation'
import { useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { QtCard } from '@/components/qt/QtCard'
import type { QtPost, QtQueryParams } from '@/types/qt-index'

interface QtListPageContentProps {
  posts: QtPost[]
  total: number
  currentParams: QtQueryParams
  pageSize: number
}

export function QtListPageContent({
  posts,
  total,
  currentParams,
  pageSize,
}: QtListPageContentProps) {
  const pathname = usePathname() || '/qt'
  const searchParams = useSearchParams()

  const currentPage = currentParams.page ?? 1
  const totalPages = Math.ceil(total / pageSize)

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
      const qs = params.toString()
      return qs ? `${pathname}?${qs}` : pathname
    },
    [pathname, searchParams]
  )

  return (
    <div className="space-y-7">
      {posts.length === 0 ? (
        <div className="bg-white border border-[#E6E2D9] rounded-md py-16 px-6 text-center space-y-4">
          <p className="font-editorial text-[1.2rem] font-medium text-[#161614]">
            조건에 맞는 묵상 자료가 없습니다.
          </p>
          <p className="text-[14px] text-[#57534E]">
            다른 검색어나 절기를 선택해 다시 살펴보세요.
          </p>
          <div className="pt-1">
            <Link
              href="/qt"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
            >
              모든 큐티 자료 보기
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#8C877E]">
            <p>
              총 <span className="font-medium text-[#161614]">{total}</span>편의 묵상
              {currentParams.season && ` · ${currentParams.season}절기`}
              {currentParams.search && ` · "${currentParams.search}"`}
            </p>
            {totalPages > 1 && (
              <p>
                {currentPage} / {totalPages} 페이지
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <QtCard key={post.id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="페이지 탐색"
              className="flex flex-wrap items-center justify-center gap-1.5 pt-6 border-t border-[#E6E2D9]"
            >
              {currentPage > 1 && (
                <Link
                  href={buildHref({ page: currentPage - 1 })}
                  className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>이전</span>
                </Link>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => {
                  return (
                    p === 1 ||
                    p === totalPages ||
                    Math.abs(p - currentPage) <= 1
                  )
                })
                .map((p, idx, arr) => (
                  <span key={p} className="flex items-center gap-1.5">
                    {idx > 0 && arr[idx - 1] !== p - 1 && (
                      <span className="text-[#8C877E] px-1.5">···</span>
                    )}
                    <Link
                      href={buildHref({ page: p })}
                      aria-current={p === currentPage ? 'page' : undefined}
                      className={cn(
                        'min-w-[44px] min-h-[44px] px-3 flex items-center justify-center rounded-md border text-[13.5px] font-medium transition-colors',
                        p === currentPage
                          ? 'bg-[#161614] text-white border-[#161614]'
                          : 'bg-white text-[#57534E] border-[#E6E2D9] hover:text-[#161614] hover:bg-[#F4F1EA]'
                      )}
                    >
                      {p}
                    </Link>
                  </span>
                ))}

              {currentPage < totalPages && (
                <Link
                  href={buildHref({ page: currentPage + 1 })}
                  className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors"
                >
                  <span>다음</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  )
}
