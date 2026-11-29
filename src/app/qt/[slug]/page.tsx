import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { QtDetailHeader } from '@/components/qt/QtDetailHeader'
import { BibleQuoteBlock } from '@/components/qt/BibleQuoteBlock'
import { MarkdownRenderer } from '@/components/qt/MarkdownRenderer'
import { StickyActionBar } from '@/components/qt/StickyActionBar'
import { SeriesNav } from '@/components/qt/SeriesNav'
import { RelatedContent } from '@/components/qt/RelatedContent'
import { getQtPostDetail, getAllQtSlugs } from '@/lib/data/qt'
import { ArrowLeft } from 'lucide-react'

// 빌드 시점에 없던 새 큐티도 런타임에 동적 렌더링 허용
export const dynamicParams = true

export async function generateStaticParams() {
  const slugs = await getAllQtSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const decodedSlug = decodeURIComponent(params.slug)
  const post = await getQtPostDetail(decodedSlug)
  if (!post) return { title: '찾을 수 없음' }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
    },
  }
}

export default async function QtDetailPage({
  params,
}: {
  params: { slug: string }
}) {
  const decodedSlug = decodeURIComponent(params.slug)
  const post = await getQtPostDetail(decodedSlug)
  if (!post) notFound()

  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* Back navigation */}
      <div className="border-b border-[#E6E2D9] bg-white print:hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2">
          <Link
            href="/qt"
            className="inline-flex items-center gap-2 min-h-[40px] text-[13.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors group"
          >
            <ArrowLeft
              className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
            <span>큐티 아카이브로 돌아가기</span>
          </Link>
        </div>
      </div>

      {/* Long-form Editorial Article */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <article className="max-w-3xl mx-auto">
          <QtDetailHeader post={post} />

          {post.keyVerse && (
            <div className="flex items-center justify-center gap-3 mb-8 py-2 text-center">
              <div className="w-6 h-px bg-[#E6E2D9]" aria-hidden="true" />
              <p className="font-editorial text-[14px] text-[#2F483B] font-medium">
                오늘의 말씀 · {post.keyVerse}
              </p>
              <div className="w-6 h-px bg-[#E6E2D9]" aria-hidden="true" />
            </div>
          )}

          {post.bibleText && (
            <BibleQuoteBlock text={post.bibleText} reference={post.bibleRange} />
          )}

          <MarkdownRenderer content={post.content} />

          {post.keyVerse && (
            <aside className="mt-14 mb-10 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] px-6 sm:px-10 py-8 text-center space-y-2.5">
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#8C877E]">
                MEMORY VERSE · 기억할 말씀
              </p>
              <p className="font-editorial text-[1.2rem] sm:text-[1.4rem] text-[#161614] leading-[1.7]">
                {post.keyVerse}
              </p>
            </aside>
          )}

          {post.series && post.series.posts.length > 1 && (
            <SeriesNav series={post.series} currentSlug={decodedSlug} />
          )}
        </article>

        {/* Related content */}
        <div className="max-w-5xl mx-auto">
          <RelatedContent
            relatedQt={post.relatedQt}
            relatedCuration={post.relatedCuration}
            relatedShop={post.relatedShop}
          />
        </div>
      </div>

      {/* Sticky action bar */}
      <StickyActionBar downloads={post.downloads} slug={decodedSlug} />
    </div>
  )
}
