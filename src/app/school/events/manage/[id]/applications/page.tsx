'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Search,
  Download,
  CheckSquare,
  Square,
  Users,
  CheckCircle2,
  Phone,
  AlertCircle,
  LogIn,
} from 'lucide-react'
import { ApplicationRecord, ApplicationStatus, STATUS_LABELS } from '@/types/school/event'

const EDITORIAL_STATUS_BADGE: Record<ApplicationStatus, string> = {
  submitted: 'bg-[#FAF9F6] text-[#57534E] border-[#E6E2D9]',
  confirmed: 'bg-[#F4F7F5] text-[#2F483B] border-[#C5D6CC]',
  waiting_deposit: 'bg-[#FAF5EB] text-[#854D0E] border-[#E6D9B8]',
  deposited: 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0]',
  cancelled: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
}

export default function ApplicationsPage() {
  const params = useParams()
  const eventId = params.id as string

  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [checkinFilter, setCheckinFilter] = useState<string>('all')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [batchStatus, setBatchStatus] = useState<ApplicationStatus>('confirmed')
  const [event, setEvent] = useState<{ title: string; capacity: number | null } | null>(null)

  const fetchApps = useCallback(async () => {
    setLoading(true)
    setApiError(null)
    const queryParams = new URLSearchParams()
    if (statusFilter !== 'all') queryParams.set('status', statusFilter)
    if (checkinFilter !== 'all') queryParams.set('checkin', checkinFilter)
    if (search) queryParams.set('q', search)
    const res = await fetch(`/school/api/manage/events/${eventId}/applications?${queryParams}`)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setApiError(
        data.error || (res.status === 401 ? '로그인이 필요합니다.' : '데이터를 불러올 수 없습니다.')
      )
      setApplications([])
      setLoading(false)
      return
    }
    const data = await res.json()
    setApplications(data.applications || [])
    setLoading(false)
  }, [eventId, statusFilter, checkinFilter, search])

  useEffect(() => {
    fetch(`/school/api/manage/events/${eventId}`)
      .then(async (r) => {
        const data = await r.json()
        if (data.event) setEvent({ title: data.event.title, capacity: data.event.capacity })
      })
      .catch(() => {})
  }, [eventId])

  useEffect(() => {
    fetchApps()
  }, [statusFilter, checkinFilter])

  const toggleSelect = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const toggleSelectAll = () => {
    if (selected.size === applications.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(applications.map((a) => a.id)))
    }
  }

  const handleBatchUpdate = async () => {
    if (selected.size === 0) return
    const res = await fetch(`/school/api/manage/events/${eventId}/applications/batch`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application_ids: Array.from(selected), status: batchStatus }),
    })
    if (res.ok) {
      setSelected(new Set())
      fetchApps()
    }
  }

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    const res = await fetch(`/school/api/manage/events/${eventId}/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) fetchApps()
  }

  const handleCheckinToggle = async (id: string, current: string) => {
    const res = await fetch(`/school/api/manage/events/${eventId}/applications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        check_in_status: current === 'checked_in' ? 'not_checked_in' : 'checked_in',
      }),
    })
    if (res.ok) fetchApps()
  }

  const checkedIn = applications.filter((a) => a.check_in_status === 'checked_in').length

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] py-10 sm:py-12 break-keep">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <Link
          href={`/school/events/manage/${eventId}`}
          className="inline-flex items-center gap-1.5 min-h-[44px] text-[#57534E] hover:text-[#161614] mb-4 text-[13.5px] font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{event?.title || '행사'} 관리로</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6 mb-8">
          <div className="space-y-1">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              APPLICANTS
            </p>
            <h1 className="font-editorial text-[1.75rem] sm:text-[2.1rem] font-medium tracking-[-0.02em] text-[#161614]">
              신청자 목록
            </h1>
          </div>

          <a
            href={`/school/api/manage/events/${eventId}/applications/export?format=csv`}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[13.5px] font-medium text-[#161614] transition-colors self-start sm:self-auto"
          >
            <Download className="w-4 h-4" />
            <span>CSV 다운로드</span>
          </a>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
          <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
            <div className="flex items-center gap-2 text-[#8C877E] mb-1">
              <Users className="w-4 h-4" />
              <span className="text-[12px]">전체</span>
            </div>
            <p className="font-editorial text-2xl font-semibold text-[#161614]">
              {applications.length}
            </p>
          </div>
          <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
            <div className="flex items-center gap-2 text-[#8C877E] mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-[12px]">체크인</span>
            </div>
            <p className="font-editorial text-2xl font-semibold text-[#2F483B]">{checkedIn}</p>
          </div>
          <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
            <div className="flex items-center gap-2 text-[#8C877E] mb-1">
              <Users className="w-4 h-4" />
              <span className="text-[12px]">미체크인</span>
            </div>
            <p className="font-editorial text-2xl font-semibold text-[#57534E]">
              {applications.length - checkedIn}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E]" />
            <input
              type="text"
              placeholder="이름, 보호자, 연락처 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchApps()}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-[#161614] focus:outline-none focus:border-[#2F483B]"
          >
            <option value="all">전체 상태</option>
            <option value="submitted">신청완료</option>
            <option value="confirmed">확정</option>
            <option value="waiting_deposit">입금대기</option>
            <option value="deposited">입금완료</option>
            <option value="cancelled">취소</option>
          </select>
          <select
            value={checkinFilter}
            onChange={(e) => setCheckinFilter(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-[#161614] focus:outline-none focus:border-[#2F483B]"
          >
            <option value="all">체크인 전체</option>
            <option value="checked_in">체크인 완료</option>
            <option value="not_checked_in">미체크인</option>
          </select>
        </div>

        {/* Batch Bar */}
        {selected.size > 0 && (
          <div className="bg-[#F4F1EA] border border-[#E6E2D9] rounded-md p-3.5 mb-4 flex items-center gap-3 flex-wrap">
            <span className="text-[13px] font-semibold text-[#161614]">{selected.size}명 선택</span>
            <select
              value={batchStatus}
              onChange={(e) => setBatchStatus(e.target.value as ApplicationStatus)}
              className="min-h-[40px] px-3 py-1.5 rounded-md border border-[#E6E2D9] bg-white text-[13px]"
            >
              <option value="confirmed">확정</option>
              <option value="waiting_deposit">입금대기</option>
              <option value="deposited">입금완료</option>
              <option value="cancelled">취소</option>
            </select>
            <button
              type="button"
              onClick={handleBatchUpdate}
              className="min-h-[40px] px-4 py-1.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
            >
              일괄 변경
            </button>
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="min-h-[40px] px-2 text-[13px] text-[#57534E] hover:text-[#161614]"
            >
              선택 해제
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-[14px] text-[#57534E]">불러오는 중...</div>
        ) : apiError ? (
          <div className="bg-white rounded-md border border-[#E6E2D9] text-center py-12 px-4 space-y-4">
            <div className="w-12 h-12 rounded-md bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6 text-[#991B1B]" />
            </div>
            <p className="text-[#161614] font-medium">{apiError}</p>
            <p className="text-[13px] text-[#57534E]">행사 관리 페이지는 로그인이 필요합니다.</p>
            <a
              href="/login?redirect=/school/events/manage"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#161614] text-white text-[14px] font-medium rounded-md hover:bg-[#2C2C28] transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>로그인하기</span>
            </a>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-md border border-[#E6E2D9] text-center py-12 space-y-2">
            <Users className="w-8 h-8 text-[#8C877E] mx-auto" />
            <p className="text-[14px] text-[#57534E]">신청자가 없습니다</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-3 px-1">
              <button
                type="button"
                onClick={toggleSelectAll}
                className="flex items-center gap-2 min-h-[40px] text-[13px] font-medium text-[#57534E] hover:text-[#161614]"
              >
                {selected.size === applications.length && applications.length > 0 ? (
                  <CheckSquare className="w-4 h-4 text-[#161614]" />
                ) : (
                  <Square className="w-4 h-4 text-[#8C877E]" />
                )}
                <span>전체 선택</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className={`bg-white rounded-md border p-4 transition-colors ${
                    selected.has(app.id) ? 'border-[#161614] ring-1 ring-[#161614]' : 'border-[#E6E2D9]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSelect(app.id)}
                      className="mt-0.5 w-8 h-8 inline-flex items-center justify-center rounded hover:bg-[#FAF9F6]"
                      aria-label="선택"
                    >
                      {selected.has(app.id) ? (
                        <CheckSquare className="w-4 h-4 text-[#161614]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#8C877E]" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <Link
                          href={`/school/events/manage/${eventId}/applications/${app.id}`}
                          className="font-semibold text-[15px] text-[#161614] hover:underline"
                        >
                          {app.student_name}
                        </Link>
                        <span className="text-[13px] text-[#57534E]">{app.grade}</span>
                        {app.department && (
                          <span className="text-[12.5px] text-[#8C877E]">{app.department}</span>
                        )}
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-sm border ${
                            EDITORIAL_STATUS_BADGE[app.status]
                          }`}
                        >
                          {STATUS_LABELS[app.status]}
                        </span>
                        {app.check_in_status === 'checked_in' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#F4F7F5] text-[#2F483B] border border-[#C5D6CC]">
                            <CheckCircle2 className="w-3 h-3" />
                            체크인
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[12.5px] text-[#57534E]">
                        <div>보호자: {app.parent_name}</div>
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-[#8C877E]" />
                          <a href={`tel:${app.parent_phone}`} className="hover:text-[#161614]">
                            {app.parent_phone}
                          </a>
                        </div>
                        <div>생년월일: {app.birth_date}</div>
                        {app.allergies && (
                          <div className="text-[#854D0E]">알레르기: {app.allergies}</div>
                        )}
                        {app.health_notes && (
                          <div className="text-[#854D0E]">건강: {app.health_notes}</div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 shrink-0">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(app.id, e.target.value as ApplicationStatus)
                        }
                        className="min-h-[36px] px-2.5 py-1 text-[12px] rounded-md border border-[#E6E2D9] bg-white text-[#161614]"
                      >
                        <option value="submitted">신청완료</option>
                        <option value="confirmed">확정</option>
                        <option value="waiting_deposit">입금대기</option>
                        <option value="deposited">입금완료</option>
                        <option value="cancelled">취소</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleCheckinToggle(app.id, app.check_in_status)}
                        className={`min-h-[36px] px-3 py-1 text-[12px] font-medium rounded-md transition-colors border ${
                          app.check_in_status === 'checked_in'
                            ? 'bg-[#F4F7F5] text-[#2F483B] border-[#C5D6CC]'
                            : 'bg-[#FAF9F6] text-[#161614] border-[#E6E2D9] hover:bg-[#F4F1EA]'
                        }`}
                      >
                        {app.check_in_status === 'checked_in' ? '체크인 취소' : '체크인'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
