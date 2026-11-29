'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import FileUpload from '@/components/FileUpload'
import { X, UploadCloud, Trash2, ArrowRight } from 'lucide-react'

interface UploadedSermon {
  id: string
  title: string
  passage: string
  file_name: string
  sermon_date: string
  status: string
  version: number
  updated_at: string
  created_at: string
  book: string | null
  series: string | null
  season: string | null
  result: {
    summary?: { title?: string; central_topic?: string } | null
    groupDiscussion?: any
    cardNews?: any
    sermonScript?: string | null
    shortsScript?: string | null
    pptData?: any
    hymn_title?: string
    sermon_title?: string
    sermon_passage?: string
  } | null
}

const SERVICES = [
  { key: 'summary', label: '요약' },
  { key: 'groupDiscussion', label: '소그룹' },
  { key: 'cardNews', label: '카드뉴스' },
  { key: 'sermonScript', label: '설교문' },
  { key: 'shortsScript', label: '유튜브' },
  { key: 'pptData', label: 'PPT' },
]

export default function UploadedSermonsPage() {
  const router = useRouter()
  const [sermons, setSermons] = useState<UploadedSermon[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ id: string } | null>(null)
  const [showUploadModal, setShowUploadModal] = useState(false)

  useEffect(() => {
    const sb = createClient()
    sb.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user)
        sb
          .from('sermons')
          .select('id, title, passage, file_name, sermon_date, status, version, updated_at, created_at, book, series, season, result')
          .eq('user_id', data.user.id)
          .or('source.eq.upload,result->>summary.neq.null')
          .order('updated_at', { ascending: false })
          .then(({ data, error }) => {
            if (!error && data) setSermons(data as UploadedSermon[])
            setLoading(false)
          })
      } else {
        setLoading(false)
      }
    })
  }, [])

  function hasService(sermon: UploadedSermon, key: string): boolean {
    if (!sermon.result) return false
    const val = sermon.result[key as keyof typeof sermon.result]
    if (val === null || val === undefined) return false
    if (typeof val === 'string') return val.length > 0
    if (typeof val === 'object') return Object.keys(val).length > 0
    return false
  }

  async function handleDelete(e: React.MouseEvent, sermonId: string) {
    e.stopPropagation()
    if (!confirm('정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) return
    const sb = createClient()
    const { error } = await sb.from('sermons').delete().eq('id', sermonId)
    if (error) {
      alert('삭제 중 오류가 발생했습니다: ' + error.message)
    } else {
      setSermons(prev => prev.filter(s => s.id !== sermonId))
    }
  }

  const handleUploadSuccess = (sermonId: string) => {
    setShowUploadModal(false)
    router.push(`/workspace?id=${sermonId}`)
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <p className="text-[#8C877E] text-sm">업로드된 설교를 불러오는 중...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="py-16 text-center max-w-md mx-auto">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8">
          <p className="text-[#57534E] text-sm mb-4">업로드된 설교 보관함을 보려면 로그인이 필요합니다.</p>
          <button
            type="button"
            onClick={() => router.push('/login?redirect=/dashboard/sermons/uploaded')}
            className="min-h-[42px] text-sm bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2 rounded-md font-medium transition-colors"
          >
            로그인하기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E2D9]">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            UPLOADED MANUSCRIPTS
          </p>
          <h2 className="font-editorial text-[1.5rem] sm:text-[1.75rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
            업로드된 설교
          </h2>
          <p className="text-[13.5px] text-[#57534E] mt-1">
            원고를 업로드하고 6종 사역 자료로 가공한 설교 보관함입니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors shrink-0"
        >
          <UploadCloud className="w-4 h-4" aria-hidden="true" />
          <span>설교 원고 업로드</span>
        </button>
      </div>

      {sermons.length === 0 ? (
        <div className="bg-white border border-[#E6E2D9] rounded-md p-12 text-center">
          <p className="text-[#57534E] text-sm mb-4">업로드된 설교 원고가 없습니다</p>
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="min-h-[42px] text-sm bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2 rounded-md font-medium transition-colors"
          >
            첫 설교 원고 업로드
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sermons.map((sermon) => (
            <div
              key={sermon.id}
              onClick={() => router.push(`/workspace?id=${sermon.id}`)}
              className="bg-white border border-[#E6E2D9] hover:border-[#161614]/35 rounded-md p-5 cursor-pointer transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-editorial text-[16px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors truncate">
                      {sermon.result?.sermon_title || sermon.title || sermon.file_name?.replace(/\.[^.]+$/, '') || '제목 없음'}
                    </h3>
                    {sermon.season && (
                      <span className="text-[11px] bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] px-2 py-0.5 rounded-md shrink-0 font-medium">
                        {sermon.season}
                      </span>
                    )}
                  </div>
                  {sermon.passage && (
                    <p className="text-[13px] text-[#2F483B] font-medium mt-1">{sermon.passage}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2 text-[12px] text-[#8C877E] tabular-nums">
                    <span>{new Date(sermon.created_at).toLocaleDateString('ko-KR')}</span>
                    {sermon.series && <span>· {sermon.series}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, sermon.id)}
                    className="sm:opacity-0 sm:group-hover:opacity-100 text-[#8C877E] hover:text-rose-700 hover:bg-rose-50 p-1.5 rounded-md transition-all"
                    title="삭제"
                    aria-label="설교 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ArrowRight className="w-4 h-4 text-[#8C877E] group-hover:text-[#161614] transition-colors" aria-hidden="true" />
                </div>
              </div>

              <div className="flex items-center gap-1.5 mt-3.5 pt-3 border-t border-[#E6E2D9] flex-wrap">
                {SERVICES.map((svc) => {
                  const done = hasService(sermon, svc.key)
                  return (
                    <span
                      key={svc.key}
                      className={`text-[11px] px-2.5 py-0.5 rounded-md border font-medium ${
                        done
                          ? 'bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/20'
                          : 'bg-[#FAF9F6] text-[#8C877E] border-[#E6E2D9]'
                      }`}
                    >
                      {svc.label}
                    </span>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {showUploadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161614]/40 backdrop-blur-[2px] px-4"
          onClick={() => setShowUploadModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-2xl bg-white rounded-md shadow-2xl border border-[#E6E2D9] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#E6E2D9] bg-[#FAF9F6]">
              <div>
                <h2 className="font-editorial text-[16px] font-semibold text-[#161614]">설교 원고 업로드</h2>
                <p className="text-[12.5px] text-[#57534E] mt-0.5">
                  PDF, TXT, DOCX 파일을 업로드하면 6개 사역 자료로 정리합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                aria-label="닫기"
                className="p-1.5 rounded-md text-[#57534E] hover:text-[#161614] hover:bg-white border border-transparent hover:border-[#E6E2D9] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 sm:p-6">
              <FileUpload onSuccess={handleUploadSuccess} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
