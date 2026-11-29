'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Script from 'next/script'
import Link from 'next/link'
import { Share2, AlertCircle, ChevronDown, ChevronUp, ArrowRight, BookOpen } from 'lucide-react'
import type { SermonRecord } from '@/types'
import Toast from '@/components/Toast'

export default function SharePage() {
  const params = useParams()
  const id = params.id as string

  const [sermon, setSermon] = useState<SermonRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' })
  const [kakaoLoaded, setKakaoLoaded] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/shared-sermon/${id}`)
        if (!res.ok) throw new Error('데이터를 불러올 수 없습니다.')
        const data = await res.json()
        setSermon(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({
          title: sermon?.title || '설교 콘텐츠',
          text: '설교 콘텐츠를 확인해보세요',
          url,
        })
        return
      }
      if (kakaoLoaded && (window as any).Kakao?.Share) {
        ;(window as any).Kakao.Share.sendDefault({
          objectType: 'feed',
          content: {
            title: sermon?.title || '설교 콘텐츠',
            description: '설교 콘텐츠를 확인해보세요',
            imageUrl: `${window.location.origin}/og-image.png`,
            link: { mobileWebUrl: url, webUrl: url },
          },
        })
        return
      }
      await navigator.clipboard.writeText(url)
      setToast({ visible: true, message: '링크가 복사되었습니다!', type: 'success' })
    } catch {}
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[75vh] bg-[#FAF9F6] px-4">
        <div className="bg-white border border-[#E6E2D9] p-8 rounded-md text-center max-w-xs w-full shadow-[0_1px_3px_rgba(22,22,20,0.03)]">
          <div className="relative w-10 h-10 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-2 border-[#E6E2D9]" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#161614] animate-spin" />
          </div>
          <p className="text-[14px] font-medium text-[#57534E]">설교 자료를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error || !sermon) {
    return (
      <div className="min-h-[75vh] bg-[#FAF9F6] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-[#E6E2D9] p-8 rounded-md text-center shadow-[0_2px_10px_rgba(22,22,20,0.04)]">
          <div className="w-12 h-12 rounded-md bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-5 h-5 text-rose-700" aria-hidden="true" />
          </div>
          <h2 className="font-editorial font-semibold text-[19px] text-[#161614] mb-2">
            데이터를 찾을 수 없습니다
          </h2>
          <p className="text-[14px] text-[#57534E] leading-relaxed mb-5">
            {error || '올바르지 않거나 이미 만료된 공유 링크입니다.'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
          >
            Bunker 목양 홈으로
          </Link>
        </div>
      </div>
    )
  }

  const result = sermon.result as any
  const summary = result?.summary

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] py-10 sm:py-14 px-4 break-keep">
      <div className="max-w-3xl mx-auto space-y-6">
        {process.env.NEXT_PUBLIC_KAKAO_KEY ? (
          <Script
            src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js"
            strategy="lazyOnload"
            crossOrigin="anonymous"
            onLoad={() => {
              if (typeof window !== 'undefined' && typeof (window as any).Kakao !== 'undefined' && !(window as any).Kakao.isInitialized()) {
                ;(window as any).Kakao.init(process.env.NEXT_PUBLIC_KAKAO_KEY!)
                setKakaoLoaded(true)
              }
            }}
          />
        ) : null}

        {/* Printed Paper Masthead */}
        <div className="flex items-center justify-between text-[12px] text-[#8C877E]">
          <Link href="/" className="font-medium hover:text-[#161614] transition-colors">
            BUNKER 목양 · 공유된 설교 노트
          </Link>
          <span>SERMON SHEET</span>
        </div>

        {/* 헤더 시트 */}
        <header className="p-6 sm:p-9 bg-white border border-[#E6E2D9] rounded-md shadow-[0_6px_24px_rgba(22,22,20,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E] mb-2">
                SHARED SERMON NOTE
              </p>
              <h1 className="font-editorial text-[22px] sm:text-[28px] font-medium text-[#161614] tracking-[-0.02em] leading-[1.3] select-all">
                {sermon.title || '설교 콘텐츠'}
              </h1>
              {sermon.passage && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[13px] font-medium text-[#2F483B] select-all">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{sermon.passage}</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-4 py-2.5 text-[13.5px] font-medium transition-colors shrink-0"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>공유하기</span>
            </button>
          </div>
        </header>

        {/* 요약 */}
        {summary && (
          <section className="bg-white border border-[#E6E2D9] rounded-md overflow-hidden shadow-[0_1px_3px_rgba(22,22,20,0.03)]">
            <button
              type="button"
              onClick={() => setPreviewOpen(!previewOpen)}
              className="w-full flex items-center justify-between px-6 py-4 bg-[#FAF9F6] border-b border-[#E6E2D9] hover:bg-[#F4F1EA] transition-colors"
            >
              <div className="text-left">
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E]">SUMMARY</p>
                <p className="font-editorial font-semibold text-[16px] text-[#161614]">설교 요약</p>
              </div>
              {previewOpen ? (
                <ChevronUp className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
              )}
            </button>
            {previewOpen && (
              <div className="p-6 sm:p-8 space-y-5">
                {summary.intro && (
                  <div className="p-5 bg-[#FAF9F6] rounded-md border border-[#E6E2D9]">
                    <p className="text-[11px] font-medium text-[#2F483B] uppercase tracking-[0.12em] mb-2">서론</p>
                    <p className="text-[15px] text-[#161614] leading-[1.8] whitespace-pre-wrap">{summary.intro}</p>
                  </div>
                )}
                {summary.body && (
                  <div className="p-5 bg-[#F4F1EA] rounded-md border border-[#E6E2D9]">
                    <p className="text-[11px] font-medium text-[#57534E] uppercase tracking-[0.12em] mb-2">본론</p>
                    <p className="text-[15px] text-[#161614] leading-[1.8] whitespace-pre-wrap">{summary.body}</p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* 카드뉴스 미리보기 */}
        {result?.cardNews?.slides?.[0] && (
          <section className="bg-white border border-[#E6E2D9] rounded-md overflow-hidden shadow-[0_1px_3px_rgba(22,22,20,0.03)] p-6 sm:p-8">
            <div className="pb-4 mb-5 border-b border-[#E6E2D9]">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E]">CARD NEWS</p>
              <h2 className="font-editorial font-semibold text-[16.5px] text-[#161614]">카드뉴스 미리보기</h2>
            </div>
            <div className="rounded-md overflow-hidden border border-[#E6E2D9] bg-[#FAF9F6]">
              <div className="px-5 py-4 bg-[#161614]">
                <h4 className="font-editorial text-[16px] font-medium text-white">{result.cardNews.slides[0].title}</h4>
              </div>
              <div className="px-5 py-5 bg-white">
                <p className="text-[14.5px] text-[#57534E] leading-[1.75] line-clamp-3">{result.cardNews.slides[0].content}</p>
              </div>
              <div className="px-5 py-3 bg-[#F4F1EA] border-t border-[#E6E2D9] text-[12.5px] font-medium text-[#57534E]">
                외 {result.cardNews.slides.length - 1}장 더 보기
              </div>
            </div>
          </section>
        )}

        {/* 쇼츠 미리보기 */}
        {result?.shortsScript && (
          <section className="bg-white border border-[#E6E2D9] rounded-md overflow-hidden shadow-[0_1px_3px_rgba(22,22,20,0.03)] p-6 sm:p-8">
            <div className="pb-4 mb-5 border-b border-[#E6E2D9]">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C877E]">SHORTS SCRIPT</p>
              <h2 className="font-editorial font-semibold text-[16.5px] text-[#161614]">유튜브 쇼츠 대본 미리보기</h2>
            </div>
            <div className="rounded-md border border-[#E6E2D9] bg-[#FAF9F6] p-5">
              <p className="text-[14.5px] text-[#161614] leading-[1.8] whitespace-pre-wrap line-clamp-6">
                {result.shortsScript.length > 200
                  ? result.shortsScript.substring(0, 200) + '...'
                  : result.shortsScript}
              </p>
            </div>
          </section>
        )}

        {/* 풀 콘텐츠 이동 */}
        <footer className="text-center p-7 bg-[#F4F1EA] border border-[#E6E2D9] rounded-md">
          <a
            href={`/workspace?id=${id}`}
            className="inline-flex items-center gap-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-7 py-3 text-[14.5px] font-medium transition-colors"
          >
            <span>전체 콘텐츠 상세히 보기</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <p className="text-[13px] text-[#57534E] mt-3.5">
            워크스페이스에 방문하시면 대본 전체 복사 및 예배 PPT를 즉시 다운로드하실 수 있습니다.
          </p>
        </footer>

        {/* 토스트 */}
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
        />
      </div>
    </div>
  )
}
