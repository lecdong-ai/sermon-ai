import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface SeriesNavProps {
  series: {
    id: string
    slug: string
    title: string
    posts: Array<{
      slug: string
      title: string
      order: number
    }>
  }
  currentSlug: string
}

export function SeriesNav({ series, currentSlug }: SeriesNavProps) {
  const currentIndex = series.posts.findIndex((p) => p.slug === currentSlug)
  const prev = currentIndex > 0 ? series.posts[currentIndex - 1] : null
  const next =
    currentIndex < series.posts.length - 1
      ? series.posts[currentIndex + 1]
      : null

  return (
    <nav
      aria-label="시리즈 묵상 탐색"
      className="my-12 py-8 border-y border-[#E6E2D9] space-y-4"
    >
      <p className="text-[12px] font-medium tracking-[0.06em] text-[#8C877E]">
        시리즈 · {series.title} ({currentIndex + 1}/{series.posts.length})
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {prev ? (
          <Link
            href={`/qt/${prev.slug}`}
            className="group flex items-center gap-3 p-4 rounded-md bg-white border border-[#E6E2D9] hover:border-[#161614]/40 hover:bg-[#FAF9F6] transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-[#8C877E] group-hover:text-[#161614] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11.5px] text-[#8C877E]">이전 묵상</p>
              <p className="font-editorial text-[14.5px] font-medium text-[#161614] truncate group-hover:text-[#2F483B] transition-colors">
                {prev.title}
              </p>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={`/qt/${next.slug}`}
            className="group flex items-center gap-3 p-4 rounded-md bg-white border border-[#E6E2D9] hover:border-[#161614]/40 hover:bg-[#FAF9F6] transition-colors sm:text-right"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] text-[#8C877E]">다음 묵상</p>
              <p className="font-editorial text-[14.5px] font-medium text-[#161614] truncate group-hover:text-[#2F483B] transition-colors">
                {next.title}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8C877E] group-hover:text-[#161614] shrink-0" aria-hidden="true" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </nav>
  )
}
