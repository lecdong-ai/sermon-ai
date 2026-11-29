'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Share2,
  Users,
  CheckCircle2,
  Clock,
  Calendar,
  Settings,
  Trash2,
  Download,
  MessageCircle,
  Check,
} from 'lucide-react'
import { EventRecord, EventStatus, EVENT_STATUS_LABELS, CustomField } from '@/types/school/event'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'

export default function EventDetailPage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string

  const [event, setEvent] = useState<
    (EventRecord & { application_count: number; checked_in_count: number }) | null
  >(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [gradeData, setGradeData] = useState<{ grade: string; count: number }[]>([])

  const [editForm, setEditForm] = useState<Partial<EventRecord>>({})

  useEffect(() => {
    fetch(`/school/api/manage/events/${eventId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.event) {
          setEvent(data.event)
          setEditForm(data.event)
          setLoading(false)
        } else {
          setLoading(false)
        }
      })
    fetchGradeStats()
  }, [eventId])

  const fetchGradeStats = async () => {
    const res = await fetch(`/school/api/manage/events/${eventId}/applications`)
    const data = await res.json()
    if (data.applications) {
      const gradeMap: Record<string, number> = {}
      data.applications.forEach((app: { grade: string }) => {
        gradeMap[app.grade] = (gradeMap[app.grade] || 0) + 1
      })
      setGradeData(Object.entries(gradeMap).map(([grade, count]) => ({ grade, count })))
    }
  }

  const buildShareText = () => {
    if (!event) return ''
    const url = `${window.location.origin}/school/events/${event.link_token}`
    const parts: string[] = [`📢 [${event.title}] 신청 안내`]
    if (event.start_date) {
      const start = new Date(event.start_date).toLocaleDateString('ko-KR', {
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      })
      const end = event.end_date
        ? new Date(event.end_date).toLocaleDateString('ko-KR', {
            month: 'long',
            day: 'numeric',
            weekday: 'short',
          })
        : null
      parts.push(`📅 ${end ? `${start} ~ ${end}` : start}`)
    }
    if (event.location) parts.push(`📍 ${event.location}`)
    if (event.deadline) {
      const d = new Date(event.deadline)
      parts.push(
        `⏰ 마감: ${d.toLocaleDateString('ko-KR', {
          month: 'long',
          day: 'numeric',
        })} ${d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`
      )
    }
    if (event.capacity) parts.push(`👥 정원: ${event.capacity}명`)
    parts.push('')
    parts.push(`👉 신청하기: ${url}`)
    return parts.join('\n')
  }

  const handleShare = async () => {
    if (!event) return
    const text = buildShareText()
    const url = `${window.location.origin}/school/events/${event.link_token}`
    if (navigator.share) {
      try {
        await navigator.share({ title: event.title, text, url })
      } catch {}
    } else {
      navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const copyLink = async () => {
    if (!event) return
    const text = buildShareText()
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    } catch {}
  }

  const handleSave = async () => {
    setSaving(true)
    const res = await fetch(`/school/api/manage/events/${eventId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    })
    const data = await res.json()
    if (data.event) {
      setEvent({ ...event!, ...data.event })
      setEditing(false)
    }
    setSaving(false)
  }

  const handleStatusChange = async (status: EventStatus) => {
    const res = await fetch(`/school/api/manage/events/${eventId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const data = await res.json()
    if (data.event) setEvent({ ...event!, ...data.event })
  }

  const handleDelete = async () => {
    if (!confirm('정말 삭제하시겠습니까? 모든 신청 내역도 함께 삭제됩니다.')) return
    const res = await fetch(`/school/api/manage/events/${eventId}`, { method: 'DELETE' })
    if (res.ok) router.push('/school/events/manage')
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] py-20 text-center text-[14px] text-[#57534E]">
        불러오는 중...
      </div>
    )
  }
  if (!event) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] py-20 text-center text-[14px] text-[#57534E]">
        행사를 찾을 수 없습니다.
      </div>
    )
  }

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] focus:outline-none focus:border-[#2F483B] focus:ring-1 focus:ring-[#2F483B] transition-colors'

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] py-10 sm:py-12 break-keep">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <Link
          href="/school/events/manage"
          className="inline-flex items-center gap-1.5 min-h-[44px] text-[#57534E] hover:text-[#161614] mb-4 text-[13.5px] font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>행사 목록으로</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E6E2D9] pb-6 mb-8">
          <div className="space-y-2">
            <h1 className="font-editorial text-[1.75rem] sm:text-[2.15rem] font-medium tracking-[-0.02em] text-[#161614]">
              {event.title}
            </h1>
            <div>
              <span
                className={`text-[11.5px] font-medium px-2.5 py-0.5 rounded-sm border ${
                  event.status === 'open'
                    ? 'bg-[#F4F7F5] text-[#2F483B] border-[#C5D6CC]'
                    : event.status === 'closed'
                    ? 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]'
                    : 'bg-white text-[#8C877E] border-[#E6E2D9]'
                }`}
              >
                {EVENT_STATUS_LABELS[event.status]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setEditing(!editing)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[13.5px] font-medium text-[#161614] transition-colors"
            >
              <Settings className="w-4 h-4 text-[#57534E]" />
              <span>{editing ? '취소' : '수정'}</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="w-11 h-11 inline-flex items-center justify-center text-[#991B1B] bg-white border border-[#FECACA] rounded-md hover:bg-[#FEF2F2] transition-colors"
              aria-label="행사 삭제"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Share Card (Clean Editorial Stone) */}
        {!event.is_template && (
          <div className="bg-[#F4F1EA] rounded-md border border-[#E6E2D9] p-6 mb-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614]">
                학부모에게 공유하기
              </h2>
              <span className="text-[12px] text-[#57534E]">
                카카오톡 단톡방에 그대로 붙여넣으세요
              </span>
            </div>

            <div className="bg-white rounded-md border border-[#E6E2D9] p-5 space-y-3">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#E6E2D9]">
                <div className="w-8 h-8 rounded-md bg-[#FEE500] border border-[#E6D67E] flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-[#3C1E1E]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-[#161614] truncate">교회학교</p>
                  <p className="text-[11px] text-[#8C877E]">카카오톡 공유 미리보기</p>
                </div>
              </div>

              <div className="space-y-1.5 text-[13px] text-[#57534E]">
                <p className="text-[14px] font-semibold text-[#161614]">
                  [{event.title}] 신청 안내
                </p>
                {event.start_date && (
                  <p>
                    일시 ·{' '}
                    {new Date(event.start_date).toLocaleDateString('ko-KR', {
                      month: 'long',
                      day: 'numeric',
                      weekday: 'short',
                    })}
                    {event.end_date &&
                      ` ~ ${new Date(event.end_date).toLocaleDateString('ko-KR', {
                        month: 'long',
                        day: 'numeric',
                        weekday: 'short',
                      })}`}
                  </p>
                )}
                {event.location && <p>장소 · {event.location}</p>}
                {event.deadline && (
                  <p>
                    마감 ·{' '}
                    {new Date(event.deadline).toLocaleDateString('ko-KR', {
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                )}
              </div>

              <a
                href={`${typeof window !== 'undefined' ? window.location.origin : ''}/school/events/${event.link_token}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-full min-h-[44px] bg-[#FAF9F6] border border-[#E6E2D9] hover:bg-[#F4F1EA] text-[#161614] text-[13.5px] font-medium rounded-md transition-colors"
              >
                신청 화면 미리 열기 →
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={copyLink}
                className="flex-1 min-h-[44px] py-2.5 px-4 bg-[#FEE500] text-[#3C1E1E] border border-[#E6D67E] font-medium text-[13.5px] rounded-md hover:brightness-95 transition-all flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
                <span>{copied ? '카카오톡 문안이 복사되었습니다' : '카카오톡용 문안 복사'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[44px] px-5 py-2.5 bg-white text-[#161614] text-[13.5px] font-medium rounded-md hover:bg-[#FAF9F6] transition-colors flex items-center justify-center gap-2 border border-[#E6E2D9]"
              >
                <Share2 className="w-4 h-4 text-[#57534E]" />
                <span>공유</span>
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        {!event.is_template && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
              <div className="flex items-center gap-2 text-[#8C877E] mb-1">
                <Users className="w-4 h-4" />
                <span className="text-[12px]">신청자</span>
              </div>
              <p className="font-editorial text-2xl font-semibold text-[#161614]">
                {event.application_count}
                {event.capacity ? ` / ${event.capacity}` : ''}
              </p>
            </div>
            <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
              <div className="flex items-center gap-2 text-[#8C877E] mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-[12px]">체크인</span>
              </div>
              <p className="font-editorial text-2xl font-semibold text-[#2F483B]">
                {event.checked_in_count}
              </p>
            </div>
            <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
              <div className="flex items-center gap-2 text-[#8C877E] mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-[12px]">마감</span>
              </div>
              <p className="text-[14px] font-medium text-[#161614] mt-1">
                {event.deadline ? new Date(event.deadline).toLocaleDateString('ko-KR') : '미설정'}
              </p>
            </div>
            <div className="bg-white rounded-md border border-[#E6E2D9] p-4">
              <div className="flex items-center gap-2 text-[#8C877E] mb-1">
                <Calendar className="w-4 h-4" />
                <span className="text-[12px]">행사일</span>
              </div>
              <p className="text-[14px] font-medium text-[#161614] mt-1">
                {event.start_date ? new Date(event.start_date).toLocaleDateString('ko-KR') : '미설정'}
              </p>
            </div>
          </div>
        )}

        {/* Status Control */}
        {!event.is_template && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-6">
            <h2 className="text-[13.5px] font-semibold text-[#161614] mb-3">신청 상태</h2>
            <div className="flex flex-wrap gap-2">
              {(['open', 'closed', 'cancelled'] as EventStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleStatusChange(s)}
                  className={`min-h-[40px] px-4 py-2 rounded-md text-[13px] font-medium transition-colors ${
                    event.status === s
                      ? 'bg-[#161614] text-white'
                      : 'bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9] hover:text-[#161614]'
                  }`}
                >
                  {EVENT_STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grade Distribution Chart */}
        {!event.is_template && gradeData.length > 0 && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-6">
            <h2 className="text-[13.5px] font-semibold text-[#161614] mb-4">학년별 분포</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={gradeData}>
                <XAxis dataKey="grade" tick={{ fontSize: 12, fill: '#57534E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#57534E' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2F483B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Edit Form / Info */}
        {editing ? (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-6 space-y-4">
            <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614] pb-3 border-b border-[#E6E2D9]">
              행사 수정
            </h2>
            <div>
              <label className="block text-[13px] font-medium text-[#161614] mb-1.5">행사명</label>
              <input
                className={inputClass}
                value={editForm.title || ''}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#161614] mb-1.5">설명</label>
              <textarea
                className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] focus:outline-none focus:border-[#2F483B]"
                rows={3}
                value={editForm.description || ''}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#161614] mb-1.5">장소</label>
              <input
                className={inputClass}
                value={editForm.location || ''}
                onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">시작일시</label>
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={editForm.start_date ? new Date(editForm.start_date).toISOString().slice(0, 16) : ''}
                  onChange={(e) => setEditForm({ ...editForm, start_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">종료일시</label>
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={editForm.end_date ? new Date(editForm.end_date).toISOString().slice(0, 16) : ''}
                  onChange={(e) => setEditForm({ ...editForm, end_date: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#161614] mb-1.5">신청 마감</label>
              <input
                type="datetime-local"
                className={inputClass}
                value={editForm.deadline ? new Date(editForm.deadline).toISOString().slice(0, 16) : ''}
                onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#161614] mb-1.5">정원</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={editForm.capacity ?? ''}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    capacity: e.target.value ? parseInt(e.target.value) : null,
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#161614] mb-1.5">문의 연락처</label>
              <input
                className={inputClass}
                value={editForm.contact_info || ''}
                onChange={(e) => setEditForm({ ...editForm, contact_info: e.target.value })}
              />
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full min-h-[48px] bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium rounded-md transition-colors"
            >
              {saving ? '저장 중...' : '변경사항 저장'}
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-6">
            <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614] mb-4 pb-3 border-b border-[#E6E2D9]">
              행사 정보
            </h2>
            <div className="divide-y divide-[#E6E2D9] text-[14px]">
              <div className="flex gap-4 py-3">
                <span className="text-[#8C877E] w-20 shrink-0">설명</span>
                <span className="text-[#161614] whitespace-pre-wrap">{event.description || '-'}</span>
              </div>
              <div className="flex gap-4 py-3">
                <span className="text-[#8C877E] w-20 shrink-0">장소</span>
                <span className="text-[#161614]">{event.location || '-'}</span>
              </div>
              <div className="flex gap-4 py-3">
                <span className="text-[#8C877E] w-20 shrink-0">일시</span>
                <span className="text-[#161614]">
                  {event.start_date ? new Date(event.start_date).toLocaleString('ko-KR') : '-'}
                  {event.end_date && ` ~ ${new Date(event.end_date).toLocaleString('ko-KR')}`}
                </span>
              </div>
              <div className="flex gap-4 py-3">
                <span className="text-[#8C877E] w-20 shrink-0">마감</span>
                <span className="text-[#161614]">
                  {event.deadline ? new Date(event.deadline).toLocaleString('ko-KR') : '-'}
                </span>
              </div>
              <div className="flex gap-4 py-3">
                <span className="text-[#8C877E] w-20 shrink-0">정원</span>
                <span className="text-[#161614]">{event.capacity || '무제한'}</span>
              </div>
              <div className="flex gap-4 py-3">
                <span className="text-[#8C877E] w-20 shrink-0">문의</span>
                <span className="text-[#161614]">{event.contact_info || '-'}</span>
              </div>
              {event.custom_fields && event.custom_fields.length > 0 && (
                <div className="flex gap-4 py-3">
                  <span className="text-[#8C877E] w-20 shrink-0">추가 질문</span>
                  <div className="flex flex-wrap gap-2">
                    {event.custom_fields.map((f: CustomField) => (
                      <span
                        key={f.id}
                        className="text-[12px] px-2.5 py-0.5 rounded-sm bg-[#FAF9F6] text-[#161614] border border-[#E6E2D9]"
                      >
                        {f.label}
                        {f.required && ' *'}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Links */}
        {!event.is_template && (
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <Link
              href={`/school/events/manage/${event.id}/applications`}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>신청자 관리 ({event.application_count})</span>
            </Link>
            <a
              href={`/school/api/manage/events/${event.id}/applications/export?format=csv`}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[#161614] text-[14px] font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>CSV 다운로드</span>
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
