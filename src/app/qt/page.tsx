import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Layers, Sparkles, ArrowRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { FreeBadge } from '@/components/common/FreeBadge'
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
    <Container className="py-8 sm:py-12">
      <div className="space-y-7">
        {/* Warm Editorial Archive Header */}
        <header className="bg-[#FFFFFF] rounded-3xl border border-[#E6E0D6] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <FreeBadge />
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-xs font-semibold">
                  <BookOpen className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>총 {total}편의 묵상 자료</span>
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1D24] tracking-tight leading-snug break-keep">
                매일의 묵상, 큐티 자료 아카이브
              </h1>

              <p className="text-sm sm:text-[15px] text-[#525866] leading-relaxed break-keep">
                모든 큐티 자료는 누구나 무료로 읽고 나누실 수 있습니다. 절기, 성경 본문,
                주제어로 필요한 묵상 자료를 편안하게 찾아보세요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/qt/published"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] text-[#1A1D24] border border-[#E6E0D6] text-sm font-semibold transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#D97706]" />
                <span>QT 모음집</span>
              </Link>
              <Link
                href="/qt/templates"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors shadow-xs"
              >
                <Layers className="w-4 h-4" />
                <span>무료 노션 템플릿</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </header>

        {/* Grounded Filter Surface */}
        <section
          aria-label="큐티 자료 검색 및 필터"
          className="bg-[#FFFFFF] rounded-2xl border border-[#E6E0D6] p-4 sm:p-5 shadow-xs"
        >
          <QtFilterBar currentParams={params} />
        </section>

        {/* Archive Card Grid & Pagination */}
        <section aria-label="큐티 자료 목록">
          <QtListPageContent
            posts={safePosts}
            total={total}
            currentParams={params}
            pageSize={12}
          />
        </section>
      </div>
    </Container>
  )
}
