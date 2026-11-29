import { formatDate } from '@/lib/utils/format'
import type { QtPost } from '@/types/qt-index'
import { BookOpen, Clock, Eye } from 'lucide-react'

interface QtDetailHeaderProps {
  post: QtPost
}

function hasRenderableCover(src?: string): src is string {
  if (!src || !src.trim()) return false
  if (src.includes('picsum.photos')) return false
  if (src.startsWith('/images/qt/')) return false
  if (src.includes('default-cover.jpg')) return false
  return true
}

export function QtDetailHeader({ post }: QtDetailHeaderProps) {
  const coverSrc = hasRenderableCover(post.thumbnail?.src)
    ? post.thumbnail?.src
    : null
  const coverAlt = post.thumbnail?.alt || post.title

  return (
    <header className="mb-10 space-y-6">
      {/* Editorial Kicker */}
      <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
        <span className="text-[#2F483B]">DAILY DEVOTIONAL · {post.season}절기</span>
        {post.series && (
          <>
            <span aria-hidden="true">/</span>
            <span className="text-[#57534E] normal-case tracking-normal font-medium">
              시리즈 · {post.series.title}
            </span>
          </>
        )}
      </div>

      {/* Title */}
      <h1 className="font-editorial text-[1.9rem] sm:text-[2.45rem] lg:text-[2.75rem] font-medium text-[#161614] leading-[1.24] tracking-[-0.025em] break-keep">
        {post.title}
      </h1>

      {/* Excerpt */}
      {post.excerpt && (
        <p className="text-[16px] sm:text-[17.5px] text-[#57534E] leading-[1.78] break-keep">
          {post.excerpt}
        </p>
      )}

      {/* Metadata Hairline Strip */}
      <div className="border-y border-[#E6E2D9] py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#57534E]">
        <div className="flex flex-wrap items-center gap-4">
          {post.bibleRange && (
            <span className="font-editorial font-medium text-[#2F483B]">
              {post.bibleRange}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[#8C877E]">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formatDate(post.publishedAt)}</span>
          </span>
          {post.readTime && (
            <span className="inline-flex items-center gap-1.5 text-[#8C877E]">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{post.readTime}분 읽기</span>
            </span>
          )}
          {post.viewCount !== undefined && post.viewCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-[#8C877E]">
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{post.viewCount.toLocaleString()} 읽음</span>
            </span>
          )}
        </div>

        <span className="text-[12px] font-medium text-[#2F483B]">
          비로그인 무료 열람
        </span>
      </div>

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {post.tags.map((tag) => (
            <span
              key={tag.id}
              className="text-[12px] px-2.5 py-1 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E]"
            >
              #{tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Real Uploaded Cover Image (omitted when unavailable to prevent broken images) */}
      {coverSrc && (
        <figure className="pt-2">
          <div className="rounded-md overflow-hidden border border-[#E6E2D9] bg-[#F4F1EA] aspect-[16/9]">
            <img
              src={coverSrc}
              alt={coverAlt}
              className="w-full h-full object-cover"
            />
          </div>
        </figure>
      )}
    </header>
  )
}
