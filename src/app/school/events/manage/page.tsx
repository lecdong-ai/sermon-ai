'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Calendar,
  Plus,
  Users,
  Copy,
  Trash2,
  MoreVertical,
  Clock,
  MapPin,
  Settings,
  CheckCircle2,
} from 'lucide-react'
import { EventRecord, EVENT_STATUS_LABELS } from '@/types/school/event'
import { useAuth } from '@/components/AuthProvider'
import { redirectToMainLogin } from '@/lib/school/auth-redirect'

export default function ManageEventsPage() {
  const { isLoggedIn, loading: authLoading } = useAuth()
  const [events, setEvents] = useState<(EventRecord & { application_count: number })[]>([])
  const [loading, setLoading] = useState(true)
  const [showTemplates, setShowTemplates] = useState(false)
  const [menuOpen, setMenuOpen] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      redirectToMainLogin('/school/events/manage')
    }
  }, [authLoading, isLoggedIn])

  const fetchEvents = async () => {
    setLoading(true)
    const res = await fetch(`/school/api/manage/events?templates=${showTemplates}`)
    const data = await res.json()
    setEvents(data.events || [])
    setLoading(false)
  }

  useEffect(() => {
    if (isLoggedIn) fetchEvents()
  }, [showTemplates, isLoggedIn])

  const handleClone = async (id: string) => {
    if (!confirm('이 행사를 복사하여 새 행사를 만드시겠습니까?')) return
    const res = await fetch(`/school/api/manage/events/${id}/clone`, { method: 'POST' })
    const data = await res.json()
    if (data.event) {
      fetchEvents()
      setMenuOpen(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까? 모든 신청 내역도 함께 삭제됩니다.')) return
    const res = await fetch(`/school/api/manage/events/${id}`, { method: 'DELETE' })
    if (res.ok) {
      fetchEvents()
      setMenuOpen(null)
    }
  }

  const copyLink = async (token: string, id: string) => {
    const url = `${window.location.origin}/school/events/${token}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      alert('링크 복사에 실패했습니다.\n' + url)
    }
    setMenuOpen(null)
  }

  if (authLoading || !isLoggedIn) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] py-24 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-2 border-[#E6E2D9] border-t-[#161614] rounded-full animate-spin mx-auto" />
          <p className="text-[13.5px] text-[#57534E]">로그인 페이지로 이동 중...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] py-10 sm:py-12 break-keep">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6">
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              EVENT MANAGEMENT
            </p>
            <h1 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
              행사 관리
            </h1>
            <p className="text-[14px] text-[#57534E]">
              수련회·성경학교 행사를 만들고 모바일 신청자와 현장 QR 출석을 관리하세요.
            </p>
          </div>

          <Link
            href="/school/events/manage/new"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>행사 생성</span>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b border-[#E6E2D9]">
          <button
            type="button"
            onClick={() => setShowTemplates(false)}
            className={`min-h-[44px] py-2.5 text-[14px] border-b-2 transition-colors ${
              !showTemplates
                ? 'border-[#161614] text-[#161614] font-medium'
                : 'border-transparent text-[#57534E] hover:text-[#161614]'
            }`}
          >
            행사 목록
          </button>
          <button
            type="button"
            onClick={() => setShowTemplates(true)}
            className={`min-h-[44px] py-2.5 text-[14px] border-b-2 transition-colors ${
              showTemplates
                ? 'border-[#161614] text-[#161614] font-medium'
                : 'border-transparent text-[#57534E] hover:text-[#161614]'
            }`}
          >
            템플릿
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[14px] text-[#57534E]">불러오는 중...</div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-md border border-[#E6E2D9] text-center py-16 px-6 space-y-4">
            <div className="w-12 h-12 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6 text-[#57534E]" />
            </div>
            <p className="font-editorial text-[1.15rem] font-medium text-[#161614]">
              {showTemplates ? '저장된 템플릿이 없습니다' : '생성된 행사가 없습니다'}
            </p>
            <Link
              href="/school/events/manage/new"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{showTemplates ? '템플릿 만들기' : '첫 행사 만들기'}</span>
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-md border border-[#E6E2D9] p-5 relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-editorial text-[1.08rem] font-semibold text-[#161614] truncate">
                        {event.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-sm border ${
                            event.status === 'open'
                              ? 'bg-[#F4F7F5] text-[#2F483B] border-[#C5D6CC]'
                              : event.status === 'closed'
                              ? 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]'
                              : 'bg-[#FAF9F6] text-[#8C877E] border-[#E6E2D9]'
                          }`}
                        >
                          {EVENT_STATUS_LABELS[event.status]}
                        </span>
                        {event.is_template && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9]">
                            템플릿
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setMenuOpen(menuOpen === event.id ? null : event.id)}
                        className="w-10 h-10 rounded-md hover:bg-[#FAF9F6] inline-flex items-center justify-center transition-colors"
                        aria-label="행사 옵션"
                      >
                        <MoreVertical className="w-4 h-4 text-[#57534E]" />
                      </button>

                      {menuOpen === event.id && (
                        <div className="absolute right-0 top-10 z-10 bg-white rounded-md shadow-[0_12px_32px_rgba(22,22,20,0.08)] border border-[#E6E2D9] py-1 min-w-[168px]">
                          {!event.is_template && (
                            <button
                              type="button"
                              onClick={() => copyLink(event.link_token, event.id)}
                              className="w-full px-4 py-2.5 text-left text-[13px] text-[#161614] hover:bg-[#FAF9F6] flex items-center gap-2"
                            >
                              {copiedId === event.id ? (
                                <CheckCircle2 className="w-4 h-4 text-[#2F483B]" />
                              ) : (
                                <Copy className="w-4 h-4 text-[#57534E]" />
                              )}
                              <span>{copiedId === event.id ? '복사됨' : '링크 복사'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleClone(event.id)}
                            className="w-full px-4 py-2.5 text-left text-[13px] text-[#161614] hover:bg-[#FAF9F6] flex items-center gap-2"
                          >
                            <Copy className="w-4 h-4 text-[#57534E]" />
                            <span>복제</span>
                          </button>
                          <Link
                            href={`/school/events/manage/${event.id}`}
                            className="w-full px-4 py-2.5 text-left text-[13px] text-[#161614] hover:bg-[#FAF9F6] flex items-center gap-2"
                          >
                            <Settings className="w-4 h-4 text-[#57534E]" />
                            <span>수정</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(event.id)}
                            className="w-full px-4 py-2.5 text-left text-[13px] text-[#991B1B] hover:bg-[#FEF2F2] flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>삭제</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {event.description && (
                    <p className="text-[13px] text-[#57534E] line-clamp-2 mb-3 leading-relaxed">
                      {event.description}
                    </p>
                  )}

                  <div className="space-y-1.5 text-[12.5px] text-[#57534E] mb-4">
                    {event.start_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#8C877E] shrink-0" />
                        <span>{new Date(event.start_date).toLocaleDateString('ko-KR')}</span>
                      </div>
                    )}
                    {event.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#8C877E] shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    )}
                    {event.deadline && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#8C877E] shrink-0" />
                        <span>마감: {new Date(event.deadline).toLocaleDateString('ko-KR')}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  {!event.is_template && (
                    <Link
                      href={`/school/events/manage/${event.id}/applications`}
                      className="flex items-center justify-between p-3 bg-[#FAF9F6] border border-[#E6E2D9] rounded-md hover:bg-[#F4F1EA] transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#57534E]" />
                        <span className="text-[13px] font-medium text-[#161614]">신청자</span>
                      </div>
                      <span className="font-editorial text-[17px] font-semibold text-[#161614]">
                        {event.application_count}
                        {event.capacity ? `/${event.capacity}` : ''}
                      </span>
                    </Link>
                  )}

                  <div className="flex gap-2">
                    <Link
                      href={`/school/events/manage/${event.id}`}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center text-[13.5px] font-medium text-[#161614] bg-white border border-[#E6E2D9] rounded-md hover:bg-[#F4F1EA] transition-colors"
                    >
                      관리
                    </Link>
                    {!event.is_template && (
                      <Link
                        href={`/school/events/manage/${event.id}/applications`}
                        className="flex-1 min-h-[44px] inline-flex items-center justify-center text-[13.5px] font-medium text-white bg-[#161614] rounded-md hover:bg-[#2C2C28] transition-colors"
                      >
                        신청자
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
