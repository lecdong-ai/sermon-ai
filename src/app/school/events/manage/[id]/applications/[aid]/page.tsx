'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Phone,
  User,
  Heart,
  Shield,
  CheckCircle2,
  Clock,
  FileText,
} from 'lucide-react'
import {
  ApplicationRecord,
  ApplicationStatus,
  STATUS_LABELS,
  PaymentStatus,
} from '@/types/event'

const EDITORIAL_STATUS_BADGE: Record<ApplicationStatus, string> = {
  submitted: 'bg-[#FAF9F6] text-[#57534E] border-[#E6E2D9]',
  confirmed: 'bg-[#F4F7F5] text-[#2F483B] border-[#C5D6CC]',
  waiting_deposit: 'bg-[#FAF5EB] text-[#854D0E] border-[#E6D9B8]',
  deposited: 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0]',
  cancelled: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
}

export default function ApplicationDetailPage() {
  const params = useParams()
  const eventId = params.id as string
  const aid = params.aid as string

  const [app, setApp] = useState<(ApplicationRecord & { events?: { title: string } }) | null>(null)
  const [loading, setLoading] = useState(true)
  const [event, setEvent] = useState<{
    title: string
    custom_fields: { id: string; label: string }[]
  } | null>(null)

  useEffect(() => {
    fetch(`/school/api/manage/events/${eventId}/applications/${aid}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.application) setApp(data.application)
        setLoading(false)
      })
    fetch(`/school/api/manage/events/${eventId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.event)
          setEvent({ title: data.event.title, custom_fields: data.event.custom_fields })
      })
  }, [eventId, aid])

  const handleStatusChange = async (
    field: 'status' | 'payment_status',
    value: ApplicationStatus | PaymentStatus
  ) => {
    const res = await fetch(`/school/api/manage/events/${eventId}/applications/${aid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
    })
    const data = await res.json()
    if (data.application) setApp(data.application)
  }

  const handleCheckinToggle = async () => {
    const newVal = app?.check_in_status === 'checked_in' ? 'not_checked_in' : 'checked_in'
    const res = await fetch(`/school/api/manage/events/${eventId}/applications/${aid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ check_in_status: newVal }),
    })
    const data = await res.json()
    if (data.application) setApp(data.application)
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] py-20 text-center text-[14px] text-[#57534E]">
        불러오는 중...
      </div>
    )
  }
  if (!app) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] py-20 text-center text-[14px] text-[#57534E]">
        신청자를 찾을 수 없습니다.
      </div>
    )
  }

  const InfoRow = ({ label, value }: { label: string; value: string | null | undefined }) => (
    <div className="flex gap-4 py-2.5 border-b border-[#E6E2D9] last:border-0 text-[14px]">
      <span className="text-[#8C877E] w-28 shrink-0">{label}</span>
      <span className="text-[#161614] flex-1">{value || '-'}</span>
    </div>
  )

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] py-10 sm:py-12 break-keep">
      <div className="max-w-2xl mx-auto px-5 sm:px-8">
        <Link
          href={`/school/events/manage/${eventId}/applications`}
          className="inline-flex items-center gap-1.5 min-h-[44px] text-[#57534E] hover:text-[#161614] mb-4 text-[13.5px] font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>신청자 목록으로</span>
        </Link>

        <div className="flex items-center gap-3 flex-wrap border-b border-[#E6E2D9] pb-5 mb-6">
          <h1 className="font-editorial text-[1.75rem] font-medium text-[#161614]">
            {app.student_name}
          </h1>
          <span
            className={`text-[11.5px] font-medium px-2.5 py-0.5 rounded-sm border ${
              EDITORIAL_STATUS_BADGE[app.status]
            }`}
          >
            {STATUS_LABELS[app.status]}
          </span>
          {app.check_in_status === 'checked_in' && (
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium px-2.5 py-0.5 rounded-sm bg-[#F4F7F5] text-[#2F483B] border border-[#C5D6CC]">
              <CheckCircle2 className="w-3 h-3" />
              체크인 완료
            </span>
          )}
        </div>

        {/* Status Controls */}
        <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-5">
          <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-4">
            상태 관리
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] text-[#57534E] mb-1.5">신청 상태</label>
              <select
                value={app.status}
                onChange={(e) => handleStatusChange('status', e.target.value as ApplicationStatus)}
                className="w-full min-h-[44px] px-3 py-2 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-[#161614] focus:outline-none focus:border-[#2F483B]"
              >
                <option value="submitted">신청완료</option>
                <option value="confirmed">확정</option>
                <option value="waiting_deposit">입금대기</option>
                <option value="deposited">입금완료</option>
                <option value="cancelled">취소</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] text-[#57534E] mb-1.5">입금 상태</label>
              <select
                value={app.payment_status}
                onChange={(e) =>
                  handleStatusChange('payment_status', e.target.value as PaymentStatus)
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-[#161614] focus:outline-none focus:border-[#2F483B]"
              >
                <option value="pending">대기</option>
                <option value="waiting_deposit">입금대기</option>
                <option value="deposited">입금완료</option>
                <option value="cancelled">취소</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckinToggle}
            className={`w-full min-h-[48px] mt-4 py-3 font-medium text-[14px] rounded-md transition-colors flex items-center justify-center gap-2 ${
              app.check_in_status === 'checked_in'
                ? 'bg-[#F4F7F5] text-[#2F483B] border border-[#C5D6CC]'
                : 'bg-[#161614] text-white hover:bg-[#2C2C28]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{app.check_in_status === 'checked_in' ? '체크인 취소' : '체크인 처리'}</span>
          </button>
        </div>

        {/* Student Info */}
        <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-4">
          <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-3 flex items-center gap-2">
            <User className="w-4 h-4 text-[#57534E]" />
            <span>학생 정보</span>
          </h2>
          <InfoRow label="이름" value={app.student_name} />
          <InfoRow label="학년" value={app.grade} />
          <InfoRow label="부서" value={app.department} />
          <InfoRow label="생년월일" value={app.birth_date} />
          <InfoRow label="성별" value={app.gender === 'male' ? '남자' : '여자'} />
        </div>

        {/* Parent Info */}
        <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-4">
          <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-3 flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#57534E]" />
            <span>보호자 정보</span>
          </h2>
          <InfoRow label="보호자 이름" value={app.parent_name} />
          <div className="flex gap-4 py-2.5 border-b border-[#E6E2D9] text-[14px]">
            <span className="text-[#8C877E] w-28 shrink-0">보호자 연락처</span>
            <a href={`tel:${app.parent_phone}`} className="text-[#161614] underline flex-1">
              {app.parent_phone}
            </a>
          </div>
          <div className="flex gap-4 py-2.5 text-[14px]">
            <span className="text-[#8C877E] w-28 shrink-0">비상연락처</span>
            {app.emergency_phone ? (
              <a href={`tel:${app.emergency_phone}`} className="text-[#161614] underline flex-1">
                {app.emergency_phone}
              </a>
            ) : (
              <span className="text-[#161614] flex-1">-</span>
            )}
          </div>
        </div>

        {/* Health Info */}
        <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-4">
          <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#57534E]" />
            <span>건강 정보</span>
          </h2>
          <InfoRow label="건강 특이사항" value={app.health_notes} />
          <InfoRow label="알레르기" value={app.allergies} />
        </div>

        {/* Custom Responses */}
        {event?.custom_fields && event.custom_fields.length > 0 && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-4">
            <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#57534E]" />
              <span>추가 정보</span>
            </h2>
            {event.custom_fields.map((field) => (
              <InfoRow
                key={field.id}
                label={field.label}
                value={app.custom_responses?.[field.id]}
              />
            ))}
          </div>
        )}

        {/* Consent */}
        <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-4">
          <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#57534E]" />
            <span>동의 내역</span>
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3.5 bg-[#F4F7F5] border border-[#C5D6CC] rounded-md">
              <CheckCircle2 className="w-4 h-4 text-[#2F483B] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13.5px] font-medium text-[#161614]">
                  개인정보 수집·이용 동의
                </p>
                <p className="text-[12.5px] text-[#57534E] mt-1">{app.privacy_consent_text}</p>
                <p className="text-[11.5px] text-[#8C877E] mt-1">
                  동의일시:{' '}
                  {app.privacy_consented_at
                    ? new Date(app.privacy_consented_at).toLocaleString('ko-KR')
                    : '-'}
                </p>
              </div>
            </div>
            <div
              className={`flex items-start gap-3 p-3.5 rounded-md border ${
                app.photo_consent
                  ? 'bg-[#F4F7F5] border-[#C5D6CC]'
                  : 'bg-[#FAF9F6] border-[#E6E2D9]'
              }`}
            >
              {app.photo_consent ? (
                <CheckCircle2 className="w-4 h-4 text-[#2F483B] shrink-0 mt-0.5" />
              ) : (
                <div className="w-4 h-4 rounded-full border-2 border-[#E6E2D9] shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-[13.5px] font-medium text-[#161614]">
                  사진·영상 촬영 동의 {app.photo_consent ? '(동의)' : '(미동의)'}
                </p>
                {app.photo_consent_text && (
                  <p className="text-[12.5px] text-[#57534E] mt-1">{app.photo_consent_text}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Meta */}
        <div className="bg-white rounded-md border border-[#E6E2D9] p-5">
          <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#57534E]" />
            <span>신청 정보</span>
          </h2>
          <InfoRow label="신청일시" value={new Date(app.created_at).toLocaleString('ko-KR')} />
          {app.check_in_at && (
            <InfoRow
              label="체크인 일시"
              value={new Date(app.check_in_at).toLocaleString('ko-KR')}
            />
          )}
        </div>
      </div>
    </div>
  )
}
