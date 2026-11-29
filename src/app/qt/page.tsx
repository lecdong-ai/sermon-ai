import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowRight } from 'lucide-react'
import { QtFilterBar } from '@/components/qt/QtFilterBar'
import { QtListPageContent } from '@/components/qt/QtListPageContent'
import { getQtPosts } from '@/lib/data/qt'
import type { QtPost, QtQueryParams } from '@/types/qt-index'

export const metadata: Metadata = {
  title: '큐티 자료',
  description: '무료 큐티 자료 아카이브. 절기, 성경 본문, 태그별로 탐색하세요.',
}

function isUnavailableCover(src?: string): boolean {
  if (!src || !src.trim()) return true
  if (src.includes('picsum.photos')) return true
  if (src.startsWith('/images/qt/')) return true
  return false
}

function sanitizePosts(posts: QtPost[]): QtPost[] {
  const seenIds = new Set<string>()
  return posts.map((post, idx) => {
    const baseId = post.id || post.slug || `qt-${idx}`
    let uniqueId = baseId
    let suffix = 1
    while (seenIds.has(uniqueId)) {
      uniqueId = `${baseId}-${suffix++}`
    }
    seenIds.add(uniqueId)

    const seenTagIds = new Set<string>()
    const safeTags = (post.tags || []).map((tag, tagIdx) => {
      const tagBase = tag.id || `${uniqueId}-tag-${tagIdx}`
      let tagId = tagBase
      let tSuffix = 1
      while (seenTagIds.has(tagId)) {
        tagId = `${tagBase}-${tSuffix++}`
      }
      seenTagIds.add(tagId)
      return { ...tag, id: tagId }
    })

    const safeThumbnail = isUnavailableCover(post.thumbnail?.src)
      ? {
          src: '/images/qt/default-cover.jpg',
          alt: post.thumbnail?.alt || post.title,
          width: post.thumbnail?.width ?? 800,
          height: post.thumbnail?.height ?? 1000,
        }
      : post.thumbnail

    return {
      ...post,
      id: uniqueId,
      tags: safeTags,
      thumbnail: safeThumbnail,
    }
  })
}

export default async function QtListPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined }
}) {
  const params: QtQueryParams = {
    season: searchParams.season as QtQueryParams['season'],
    tag: searchParams.tag,
    sort: (searchParams.sort as QtQueryParams['sort']) ?? 'latest',
    search: searchParams.search,
    page: searchParams.page ? Number(searchParams.page) : 1,
    pageSize: 12,
  }

  const { posts, total } = await getQtPosts(params)
  const safePosts = sanitizePosts(posts)

  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* Magazine-style Editorial Archive Header */}
      <section className="pt-10 pb-9 sm:pt-14 sm:pb-11 border-b border-[#E6E2D9] bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                DAILY DEVOTIONAL · 총 {total}편의 무료 묵상
              </p>

              <h1 className="font-editorial text-[1.9rem] sm:text-[2.45rem] font-medium text-[#161614] tracking-[-0.025em] leading-[1.26]">
                매일의 묵상, 큐티 자료 아카이브
              </h1>

              <p className="text-[15px] text-[#57534E] leading-[1.75]">
                모든 큐티 자료는 회원가입 없이 누구나 읽고 나누실 수 있습니다.
                절기, 성경 본문, 주제어로 필요한 묵상 자료를 차분히 찾아보세요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/qt/published"
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-[13.5px] font-medium transition-colors"
              >
                발행 큐티 모음집
              </Link>
              <Link
                href="/qt/templates"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
              >
                <span>노션 템플릿</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Archive Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8">
        <section aria-label="큐티 자료 검색 및 필터">
          <Suspense fallback={<div className="h-24" />}>
            <QtFilterBar currentParams={params} />
          </Suspense>
        </section>

        <section aria-label="큐티 자료 목록">
          <Suspense fallback={<div className="h-64" />}>
            <QtListPageContent
              posts={safePosts}
              total={total}
              currentParams={params}
              pageSize={12}
            />
          </Suspense>
        </section>
      </div>
    </div>
  )
}
