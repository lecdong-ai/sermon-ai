import Link from 'next/link'
import { QtCard } from '@/components/qt/QtCard'
import { formatPrice } from '@/lib/utils/format'
import type { QtPost } from '@/types/qt-index'

interface RelatedContentProps {
  relatedQt: QtPost[]
  relatedCuration: Array<{
    slug: string
    title: string
    coverImage: string
    summary: string
  }>
  relatedShop?: {
    slug: string
    name: string
    thumbnail: string
    price: number
  } | null
}

function hasRenderableCover(src?: string): src is string {
  if (!src || !src.trim()) return false
  if (src.includes('picsum.photos')) return false
  if (src.startsWith('/images/qt/')) return false
  if (src.includes('default-cover.jpg')) return false
  return true
}

export function RelatedContent({
  relatedQt,
  relatedCuration,
  relatedShop,
}: RelatedContentProps) {
  if (relatedQt.length === 0 && relatedCuration.length === 0 && !relatedShop) {
    return null
  }

  return (
    <div className="mt-16 pt-12 border-t border-[#E6E2D9] space-y-12">
      {/* Related QT */}
      {relatedQt.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                FURTHER READING
              </p>
              <h2 className="font-editorial text-[1.4rem] font-medium text-[#161614]">
                함께 읽으면 좋은 묵상
              </h2>
            </div>
            <Link
              href="/qt"
              className="text-[13.5px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors shrink-0"
            >
              전체 목록 →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedQt.map((post) => (
              <QtCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Related Curation */}
      {relatedCuration.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-editorial text-[1.35rem] font-medium text-[#161614]">
              관련 큐레이션
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {relatedCuration.map((cur) => (
              <Link
                key={cur.slug}
                href={`/curation/${cur.slug}`}
                className="group flex items-start gap-4 p-4 rounded-md bg-white border border-[#E6E2D9] hover:border-[#161614]/40 transition-colors"
              >
                <div className="w-20 h-24 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] overflow-hidden shrink-0 flex items-center justify-center">
                  {hasRenderableCover(cur.coverImage) ? (
                    <img
                      src={cur.coverImage}
                      alt={cur.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-editorial text-[11px] text-[#8C877E] tracking-wider uppercase">
                      QT
                    </span>
                  )}
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="font-editorial text-[1.05rem] font-medium text-[#161614] group-hover:text-[#2F483B] transition-colors">
                    {cur.title}
                  </p>
                  <p className="text-[13px] text-[#57534E] line-clamp-2 leading-relaxed">
                    {cur.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related Shop — subtle */}
      {relatedShop && (
        <section className="pt-2">
          <details className="group">
            <summary className="cursor-pointer text-[13px] text-[#57534E] hover:text-[#161614] transition-colors list-none inline-flex items-center gap-2">
              <span className="font-medium tracking-[0.06em] uppercase text-[11.5px]">
                이 묵상과 어울리는 사역 물품
              </span>
              <span className="text-xs text-[#8C877E] group-open:rotate-180 transition-transform">
                ▾
              </span>
            </summary>
            <div className="mt-3">
              <Link
                href={`/qt/shop`}
                className="flex items-center gap-4 p-4 rounded-md bg-white border border-[#E6E2D9] hover:border-[#161614]/40 transition-colors max-w-sm"
              >
                <div className="w-16 h-16 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] overflow-hidden shrink-0 flex items-center justify-center">
                  {hasRenderableCover(relatedShop.thumbnail) ? (
                    <img
                      src={relatedShop.thumbnail}
                      alt={relatedShop.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-editorial text-[11px] text-[#8C877E]">
                      STORE
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#161614] truncate">
                    {relatedShop.name}
                  </p>
                  <p className="text-[13px] text-[#57534E] mt-0.5">
                    {formatPrice(relatedShop.price)}
                  </p>
                </div>
              </Link>
            </div>
          </details>
        </section>
      )}
    </div>
  )
}
