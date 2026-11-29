'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  MapPin,
  Users,
  Clock,
  AlertCircle,
  Phone,
  User,
  Heart,
  Shield,
} from 'lucide-react'
import { EventRecord, ApplicationInput, CustomField } from '@/types/school/event'

const fieldClass =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B] focus:ring-1 focus:ring-[#2F483B] transition-colors'

export default function EventApplyPage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string

  const [event, setEvent] = useState<
    (EventRecord & { application_count: number; is_expired: boolean; is_full: boolean }) | null
  >(null)
  const [consentTexts, setConsentTexts] = useState<{ privacy: string; photo: string }>({
    privacy: '',
    photo: '',
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [siblingData, setSiblingData] = useState<Record<string, string> | null>(null)
  const [showSiblingPrompt, setShowSiblingPrompt] = useState(false)

  const [form, setForm] = useState<ApplicationInput>({
    student_name: '',
    grade: '',
    department: '',
    birth_date: '',
    gender: 'male',
    parent_name: '',
    parent_phone: '',
    emergency_phone: '',
    health_notes: '',
    allergies: '',
    privacy_consent: false,
    photo_consent: false,
    custom_responses: {},
  })

  useEffect(() => {
    fetch(`/school/api/events/${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error)
          setLoading(false)
          return
        }
        setEvent(data.event)
        setConsentTexts(data.consent_texts)
        setLoading(false)
      })
      .catch(() => {
        setError('행사 정보를 불러올 수 없습니다.')
        setLoading(false)
      })
  }, [token])

  const checkSibling = async (phone: string) => {
    if (phone.length < 8) return
    const res = await fetch(
      `/school/api/events/${token}/check?phone=${encodeURIComponent(phone)}`
    )
    const data = await res.json()
    if (data.sibling) {
      setSiblingData(data.sibling)
      setShowSiblingPrompt(true)
    }
  }

  const applySibling = () => {
    if (!siblingData) return
    setForm((prev) => ({
      ...prev,
      parent_name: siblingData.parent_name || prev.parent_name,
      emergency_phone: siblingData.emergency_phone || prev.emergency_phone,
      health_notes: siblingData.health_notes || prev.health_notes,
      allergies: siblingData.allergies || prev.allergies,
    }))
    setShowSiblingPrompt(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (event?.is_expired) {
      setError('신청 마감일이 지났습니다.')
      return
    }
    if (event?.is_full) {
      setError('정원이 마감되었습니다.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/school/api/events/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        setError(data.error || '신청 중 오류가 발생했습니다.')
        setSubmitting(false)
        return
      }
      if (!data.application?.id) {
        setError('신청 응답이 올바르지 않습니다.')
        setSubmitting(false)
        return
      }
      router.push(`/school/events/${token}/complete?aid=${data.application.id}`)
    } catch {
      setError('신청 중 오류가 발생했습니다. 다시 시도해주세요.')
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-[#FAF9F6]">
        <div className="text-[14px] text-[#57534E]">불러오는 중...</div>
      </div>
    )
  }

  if (error && !event) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-[#FAF9F6] px-5">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8 max-w-sm w-full text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-[#991B1B] mx-auto" />
          <p className="text-[14px] text-[#161614] font-medium">{error}</p>
          <Link
            href="/school"
            className="inline-flex items-center justify-center min-h-[44px] px-4 text-[13.5px] text-[#161614] underline underline-offset-4"
          >
            교회학교 홈으로
          </Link>
        </div>
      </div>
    )
  }

  if (!event) return null

  const isClosed = event.status !== 'open' || event.is_expired || event.is_full

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] py-8 sm:py-12 break-keep">
      <div className="max-w-lg mx-auto px-5">
        {/* Event Info Card */}
        <div className="bg-white rounded-md border border-[#E6E2D9] overflow-hidden mb-6">
          {event.start_date && (
            <div className="bg-[#F4F1EA] border-b border-[#E6E2D9] px-5 py-4">
              <div className="text-[13px] font-medium text-[#161614]">
                {new Date(event.start_date).toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
                {event.end_date &&
                  ` ~ ${new Date(event.end_date).toLocaleDateString('ko-KR', {
                    month: 'long',
                    day: 'numeric',
                  })}`}
              </div>
              <div className="text-[12px] text-[#57534E] mt-0.5">
                {new Date(event.start_date).toLocaleTimeString('ko-KR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {event.end_date &&
                  ` – ${new Date(event.end_date).toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`}
              </div>
            </div>
          )}

          <div className="p-5 sm:p-6">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E] mb-1.5">
              EVENT REGISTRATION
            </p>
            <h1 className="font-editorial text-[1.45rem] font-semibold text-[#161614] mb-3">
              {event.title}
            </h1>
            {event.description && (
              <p className="text-[14px] text-[#57534E] mb-4 whitespace-pre-wrap leading-relaxed">
                {event.description}
              </p>
            )}
            <div className="space-y-2 text-[13.5px] text-[#57534E] pt-3 border-t border-[#E6E2D9]">
              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#8C877E] shrink-0" />
                  <span>{event.location}</span>
                </div>
              )}
              {event.deadline && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#8C877E] shrink-0" />
                  <span>
                    신청 마감: {new Date(event.deadline).toLocaleDateString('ko-KR')}{' '}
                    {new Date(event.deadline).toLocaleTimeString('ko-KR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              )}
              {event.capacity && (
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#8C877E] shrink-0" />
                  <span>
                    정원 {event.capacity}명 (현재 {event.application_count}명 신청)
                  </span>
                </div>
              )}
            </div>

            {isClosed && (
              <div className="mt-4 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#991B1B] shrink-0" />
                <span className="text-[13px] text-[#991B1B]">
                  {event.is_full
                    ? '정원이 마감되었습니다.'
                    : event.is_expired
                    ? '신청 마감일이 지났습니다.'
                    : '현재 신청을 받지 않는 행사입니다.'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Sibling Prompt */}
        {showSiblingPrompt && siblingData && (
          <div className="bg-[#F4F7F5] border border-[#C5D6CC] rounded-md p-4 mb-6">
            <div className="flex items-start gap-3">
              <Heart className="w-4 h-4 text-[#2F483B] shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-[13.5px] font-semibold text-[#161614] mb-1">
                  같은 연락처로 이전 신청 내역이 있습니다.
                </p>
                <p className="text-[12.5px] text-[#57534E] mb-3">
                  보호자 정보를 자동으로 불러올까요?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={applySibling}
                    className="min-h-[40px] px-4 py-2 bg-[#2F483B] text-white text-[13px] font-medium rounded-md hover:bg-[#24382E] transition-colors"
                  >
                    네, 불러오기
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSiblingPrompt(false)}
                    className="min-h-[40px] px-4 py-2 bg-white text-[#161614] text-[13px] font-medium rounded-md border border-[#E6E2D9] hover:bg-[#FAF9F6] transition-colors"
                  >
                    아니요
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Application Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 sm:p-6">
            <h2 className="font-editorial text-[1.08rem] font-semibold text-[#161614] mb-4 flex items-center gap-2 pb-3 border-b border-[#E6E2D9]">
              <User className="w-4 h-4 text-[#57534E]" />
              <span>학생 정보</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  학생 이름 <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.student_name}
                  onChange={(e) => setForm({ ...form, student_name: e.target.value })}
                  className={fieldClass}
                  placeholder="홍길동"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                    학년 <span className="text-[#991B1B]">*</span>
                  </label>
                  <select
                    required
                    value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    className={fieldClass}
                  >
                    <option value="">선택</option>
                    <option>유치부</option>
                    <option>유초등부</option>
                    <option>초등부</option>
                    <option>중등부</option>
                    <option>고등부</option>
                    <option>청년부</option>
                    <option>기타</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                    부서 / 반
                  </label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className={fieldClass}
                    placeholder="예: 1학년"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  생년월일 <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={form.birth_date}
                  onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  성별 <span className="text-[#991B1B]">*</span>
                </label>
                <div className="flex gap-3">
                  <label
                    className={`flex-1 min-h-[44px] flex items-center justify-center px-4 py-2.5 rounded-md border cursor-pointer text-[14px] transition-colors ${
                      form.gender === 'male'
                        ? 'border-[#161614] bg-[#F4F1EA] text-[#161614] font-semibold'
                        : 'border-[#E6E2D9] bg-white text-[#57534E]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={form.gender === 'male'}
                      onChange={() => setForm({ ...form, gender: 'male' })}
                      className="sr-only"
                    />
                    남자
                  </label>
                  <label
                    className={`flex-1 min-h-[44px] flex items-center justify-center px-4 py-2.5 rounded-md border cursor-pointer text-[14px] transition-colors ${
                      form.gender === 'female'
                        ? 'border-[#161614] bg-[#F4F1EA] text-[#161614] font-semibold'
                        : 'border-[#E6E2D9] bg-white text-[#57534E]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={form.gender === 'female'}
                      onChange={() => setForm({ ...form, gender: 'female' })}
                      className="sr-only"
                    />
                    여자
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 sm:p-6">
            <h2 className="font-editorial text-[1.08rem] font-semibold text-[#161614] mb-4 flex items-center gap-2 pb-3 border-b border-[#E6E2D9]">
              <Phone className="w-4 h-4 text-[#57534E]" />
              <span>보호자 정보</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  보호자 이름 <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.parent_name}
                  onChange={(e) => setForm({ ...form, parent_name: e.target.value })}
                  className={fieldClass}
                  placeholder="홍부모"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  보호자 연락처 <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={form.parent_phone}
                  onChange={(e) => {
                    setForm({ ...form, parent_phone: e.target.value })
                    if (e.target.value.length >= 8) checkSibling(e.target.value)
                  }}
                  className={fieldClass}
                  placeholder="010-1234-5678"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  비상연락처
                </label>
                <input
                  type="tel"
                  value={form.emergency_phone}
                  onChange={(e) => setForm({ ...form, emergency_phone: e.target.value })}
                  className={fieldClass}
                  placeholder="010-0000-0000"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 sm:p-6">
            <h2 className="font-editorial text-[1.08rem] font-semibold text-[#161614] mb-4 flex items-center gap-2 pb-3 border-b border-[#E6E2D9]">
              <Heart className="w-4 h-4 text-[#57534E]" />
              <span>건강 정보</span>
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  건강 특이사항
                </label>
                <textarea
                  value={form.health_notes}
                  onChange={(e) => setForm({ ...form, health_notes: e.target.value })}
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B] resize-none"
                  placeholder="질병, 주의사항 등 (없으면 비워두세요)"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  알레르기
                </label>
                <textarea
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B] resize-none"
                  placeholder="음식, 약물 등 (없으면 비워두세요)"
                />
              </div>
            </div>
          </div>

          {/* Custom Fields */}
          {event.custom_fields && event.custom_fields.length > 0 && (
            <div className="bg-white rounded-md border border-[#E6E2D9] p-5 sm:p-6">
              <h2 className="font-editorial text-[1.08rem] font-semibold text-[#161614] mb-4 pb-3 border-b border-[#E6E2D9]">
                추가 정보
              </h2>
              <div className="space-y-4">
                {event.custom_fields.map((field: CustomField) => (
                  <div key={field.id}>
                    <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                      {field.label} {field.required && <span className="text-[#991B1B]">*</span>}
                    </label>
                    <input
                      type="text"
                      required={field.required}
                      value={form.custom_responses?.[field.id] || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          custom_responses: {
                            ...form.custom_responses,
                            [field.id]: e.target.value,
                          },
                        })
                      }
                      className={fieldClass}
                      placeholder={field.placeholder || ''}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Consent */}
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 sm:p-6">
            <h2 className="font-editorial text-[1.08rem] font-semibold text-[#161614] mb-4 flex items-center gap-2 pb-3 border-b border-[#E6E2D9]">
              <Shield className="w-4 h-4 text-[#57534E]" />
              <span>동의</span>
            </h2>
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={form.privacy_consent}
                  onChange={(e) => setForm({ ...form, privacy_consent: e.target.checked })}
                  className="mt-1 w-5 h-5 rounded border-[#E6E2D9] accent-[#161614] shrink-0"
                />
                <div>
                  <span className="text-[13.5px] font-medium text-[#161614]">
                    개인정보 수집·이용 동의 <span className="text-[#991B1B]">*</span>
                  </span>
                  <p className="text-[12.5px] text-[#57534E] mt-1 leading-relaxed">
                    {consentTexts.privacy}
                  </p>
                </div>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.photo_consent}
                  onChange={(e) => setForm({ ...form, photo_consent: e.target.checked })}
                  className="mt-1 w-5 h-5 rounded border-[#E6E2D9] accent-[#161614] shrink-0"
                />
                <div>
                  <span className="text-[13.5px] font-medium text-[#161614]">
                    사진·영상 촬영 동의 (선택)
                  </span>
                  <p className="text-[12.5px] text-[#57534E] mt-1 leading-relaxed">
                    {consentTexts.photo}
                  </p>
                </div>
              </label>
            </div>
          </div>

          {error && (
            <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#991B1B] shrink-0" />
              <span className="text-[13px] text-[#991B1B]">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || isClosed}
            className="w-full min-h-[52px] py-3.5 bg-[#161614] hover:bg-[#2C2C28] text-white font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-[15.5px]"
          >
            {submitting ? '신청 처리 중...' : isClosed ? '신청 마감' : '신청 완료하기'}
          </button>
        </form>

        {event.contact_info && (
          <div className="mt-6 text-center text-[13px] text-[#8C877E]">
            <p>문의: {event.contact_info}</p>
          </div>
        )}
      </div>
    </div>
  )
}
