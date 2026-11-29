import Link from 'next/link'
import type { QtPost } from '@/types/qt-index'
import { formatDate, formatNumber } from '@/lib/utils/format'

interface QtCardProps {
  post: QtPost
  variant?: 'default' | 'large'
}

function hasRenderableCover(src?: string): src is string {
  if (!src || !src.trim()) return false
  if (src.includes('picsum.photos')) return false
  if (src.startsWith('/images/qt/')) return false
  if (src.includes('default-cover.jpg')) return false
  return true
}

function EditorialCoverFallback({
  post,
  large = false,
}: {
  post: QtPost
  large?: boolean
}) {
  return (
    <div
      className={`w-full h-full bg-[#F4F1EA] flex flex-col justify-between ${
        large ? 'p-6 sm:p-7' : 'p-5'
      }`}
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2D9]">
        <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#2F483B]">
          {post.season}절기 · DAILY QT
        </span>
        <span className="text-[11px] tracking-[0.08em] text-[#8C877E]">
          ARCHIVE
        </span>
      </div>

      <div className="space-y-2 my-auto py-4">
        {post.bibleRange && (
          <p className="text-[12.5px] font-medium text-[#2F483B]">
            {post.bibleRange}
          </p>
        )}
        <p
          className={`font-editorial font-medium text-[#161614] leading-[1.38] tracking-[-0.015em] ${
            large ? 'text-[1.35rem] sm:text-[1.5rem] line-clamp-3' : 'text-[1.15rem] line-clamp-3'
          }`}
        >
          {post.title}
        </p>
      </div>

      <div className="pt-3 border-t border-[#E6E2D9] flex items-center justify-between text-[11.5px] text-[#8C877E]">
        <span>매일의 묵상 서재</span>
        <span>{formatDate(post.publishedAt)}</span>
      </div>
    </div>
  )
}

export function QtCard({ post, variant = 'default' }: QtCardProps) {
  const coverSrc = hasRenderableCover(post.thumbnail?.src)
    ? post.thumbnail?.src
    : null
  const coverAlt = post.thumbnail?.alt || post.title

  if (variant === 'large') {
    return (
      <Link
        href={`/qt/${post.slug}`}
        className="group flex flex-col bg-white rounded-md overflow-hidden border border-[#E6E2D9] hover:border-[#161614]/40 transition-colors"
      >
        <div className="aspect-[4/3] bg-[#F4F1EA] border-b border-[#E6E2D9] overflow-hidden">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt={coverAlt}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <EditorialCoverFallback post={post} large />
          )}
        </div>

        <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#8C877E]">
              <span className="font-medium text-[#2F483B]">{post.season}</span>
              <span aria-hidden="true">·</span>
              <span>{formatDate(post.publishedAt)}</span>
              {post.viewCount !== undefined && post.viewCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>조회 {formatNumber(post.viewCount)}</span>
                </>
              )}
            </div>

            <h3 className="font-editorial text-[1.2rem] sm:text-[1.3rem] font-medium text-[#161614] leading-[1.38] tracking-[-0.015em] group-hover:text-[#2F483B] transition-colors">
              {post.title}
            </h3>

            <p className="text-[14px] text-[#57534E] line-clamp-3 leading-[1.7]">
              {post.excerpt}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E6E2D9] text-[12px] text-[#8C877E]">
            <div className="flex items-center gap-2 min-w-0 truncate">
              <span className="font-medium text-[#2F483B] shrink-0">무료 공개</span>
              {post.tags.slice(0, 2).map((tag) => (
                <span key={tag.id} className="truncate">
                  #{tag.name}
                </span>
              ))}
            </div>
            <span className="font-medium text-[#161614] group-hover:text-[#2F483B] shrink-0 transition-colors">
              읽기 →
            </span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={`/qt/${post.slug}`}
      className="group flex flex-col bg-white rounded-md overflow-hidden border border-[#E6E2D9] hover:border-[#161614]/40 transition-colors"
    >
      <div className="aspect-[4/3] bg-[#F4F1EA] border-b border-[#E6E2D9] overflow-hidden relative">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={coverAlt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <EditorialCoverFallback post={post} />
        )}
      </div>

      <div className="p-5 flex flex-col flex-1 justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#8C877E]">
            <span className="font-medium text-[#2F483B]">{post.season}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(post.publishedAt)}</span>
            {post.readTime && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}분</span>
              </>
            )}
          </div>

          <h3 className="font-editorial text-[1.1rem] font-medium text-[#161614] leading-[1.4] tracking-[-0.015em] line-clamp-2 group-hover:text-[#2F483B] transition-colors">
            {post.title}
          </h3>

          <p className="text-[13.5px] text-[#57534E] line-clamp-2 leading-[1.68]">
            {post.excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E6E2D9] text-[12px] text-[#8C877E]">
          <div className="flex items-center gap-2 min-w-0 truncate">
            {post.bibleRange ? (
              <span className="text-[#57534E] font-medium truncate">{post.bibleRange}</span>
            ) : (
              <span className="text-[#2F483B] font-medium shrink-0">무료 공개</span>
            )}
            {post.tags.slice(0, 1).map((tag) => (
              <span key={tag.id} className="truncate">
                #{tag.name}
              </span>
            ))}
          </div>
          <span className="font-medium text-[#161614] group-hover:text-[#2F483B] shrink-0 transition-colors">
            읽기 →
          </span>
        </div>
      </div>
    </Link>
  )
}
