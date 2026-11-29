'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, X, Calendar, Save } from 'lucide-react'
import { EventInput, CustomField } from '@/types/event'

export default function NewEventPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState<EventInput>({
    title: '',
    description: '',
    location: '',
    start_date: '',
    end_date: '',
    deadline: '',
    capacity: null,
    status: 'draft',
    contact_info: '',
    is_template: false,
    custom_fields: [],
  })

  const addCustomField = () => {
    setForm({
      ...form,
      custom_fields: [
        ...(form.custom_fields || []),
        { id: `custom_${Date.now()}`, label: '', required: false, placeholder: '' },
      ],
    })
  }

  const updateCustomField = (index: number, field: Partial<CustomField>) => {
    const fields = [...(form.custom_fields || [])]
    fields[index] = { ...fields[index], ...field }
    setForm({ ...form, custom_fields: fields })
  }

  const removeCustomField = (index: number) => {
    const fields = (form.custom_fields || []).filter((_, i) => i !== index)
    setForm({ ...form, custom_fields: fields })
  }

  const handleSubmit = async (publish: boolean) => {
    if (!form.title?.trim()) {
      setError('행사명을 입력해주세요.')
      return
    }
    setSubmitting(true)
    setError('')

    const res = await fetch('/school/api/manage/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, status: publish ? 'open' : 'draft' }),
    })
    const data = await res.json()
    if (data.error) {
      setError(data.error)
      setSubmitting(false)
      return
    }
    router.push('/school/events/manage')
  }

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B] focus:ring-1 focus:ring-[#2F483B] transition-colors'
  const labelClass = 'block text-[13px] font-medium text-[#161614] mb-1.5'

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] py-10 sm:py-12 break-keep">
      <div className="max-w-2xl mx-auto px-5 sm:px-8">
        <Link
          href="/school/events/manage"
          className="inline-flex items-center gap-1.5 min-h-[44px] text-[#57534E] hover:text-[#161614] mb-4 text-[13.5px] font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>행사 목록으로</span>
        </Link>

        <div className="border-b border-[#E6E2D9] pb-5 mb-8 space-y-1">
          <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
            NEW EVENT
          </p>
          <h1 className="font-editorial text-[1.75rem] sm:text-[2.1rem] font-medium tracking-[-0.02em] text-[#161614]">
            새 행사 만들기
          </h1>
        </div>

        {error && (
          <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-[13.5px] text-[#991B1B] mb-6">
            {error}
          </div>
        )}

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-md border border-[#E6E2D9] p-6">
            <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614] mb-4 pb-3 border-b border-[#E6E2D9]">
              기본 정보
            </h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>행사명 *</label>
                <input
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 2026년 여름 수련회"
                />
              </div>
              <div>
                <label className={labelClass}>행사 설명</label>
                <textarea
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B] focus:ring-1 focus:ring-[#2F483B] transition-colors"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="행사에 대한 설명을 입력하세요"
                />
              </div>
              <div>
                <label className={labelClass}>장소</label>
                <input
                  className={inputClass}
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="예: ○○수양관"
                />
              </div>
              <div>
                <label className={labelClass}>문의 연락처</label>
                <input
                  className={inputClass}
                  value={form.contact_info}
                  onChange={(e) => setForm({ ...form, contact_info: e.target.value })}
                  placeholder="예: 010-1234-5678 (김전도사)"
                />
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="bg-white rounded-md border border-[#E6E2D9] p-6">
            <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614] mb-4 pb-3 border-b border-[#E6E2D9] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#2F483B]" />
              <span>일정</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>시작일시</label>
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>종료일시</label>
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-4">
              <label className={labelClass}>신청 마감일시</label>
              <input
                type="datetime-local"
                className={inputClass}
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
            <div className="mt-4">
              <label className={labelClass}>정원 (0 또는 비워두면 무제한)</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={form.capacity ?? ''}
                onChange={(e) =>
                  setForm({ ...form, capacity: e.target.value ? parseInt(e.target.value) : null })
                }
                placeholder="예: 50"
              />
            </div>
          </div>

          {/* Custom Fields */}
          <div className="bg-white rounded-md border border-[#E6E2D9] p-6">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-[#E6E2D9]">
              <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614]">
                추가 질문 (선택)
              </h2>
              <button
                type="button"
                onClick={addCustomField}
                className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>질문 추가</span>
              </button>
            </div>
            <p className="text-[12.5px] text-[#57534E] mb-4">
              기본 항목 외에 추가로 받고 싶은 정보를 설정하세요.
            </p>
            {form.custom_fields && form.custom_fields.length > 0 ? (
              <div className="space-y-3">
                {form.custom_fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-start gap-2.5 p-3.5 bg-[#FAF9F6] border border-[#E6E2D9] rounded-md"
                  >
                    <div className="flex-1 space-y-2.5">
                      <input
                        className={inputClass}
                        value={field.label}
                        onChange={(e) => updateCustomField(index, { label: e.target.value })}
                        placeholder="질문 내용 (예: 참가비 입금자명)"
                      />
                      <input
                        className={inputClass}
                        value={field.placeholder}
                        onChange={(e) => updateCustomField(index, { placeholder: e.target.value })}
                        placeholder="도움말 (선택)"
                      />
                      <label className="flex items-center gap-2 text-[13px] text-[#161614] min-h-[36px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => updateCustomField(index, { required: e.target.checked })}
                          className="w-4 h-4 rounded border-[#E6E2D9] accent-[#161614]"
                        />
                        <span>필수 응답</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCustomField(index)}
                      className="w-10 h-10 inline-flex items-center justify-center text-[#991B1B] hover:bg-[#FEF2F2] rounded-md transition-colors"
                      aria-label="질문 삭제"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[#8C877E] text-center py-4">추가 질문이 없습니다</p>
            )}
          </div>

          {/* Template Option */}
          <div className="bg-white rounded-md border border-[#E6E2D9] p-6">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_template}
                onChange={(e) => setForm({ ...form, is_template: e.target.checked })}
                className="w-5 h-5 mt-0.5 rounded border-[#E6E2D9] accent-[#161614]"
              />
              <div>
                <span className="text-[14px] font-medium text-[#161614]">템플릿으로 저장</span>
                <p className="text-[12.5px] text-[#57534E] mt-0.5">
                  체크하면 행사 목록이 아닌 템플릿으로 저장됩니다. 나중에 복제하여 새 행사를 만들 수 있습니다.
                </p>
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={submitting}
              className="flex-1 min-h-[48px] py-3 bg-white border border-[#E6E2D9] text-[#161614] text-[14px] font-medium rounded-md hover:bg-[#F4F1EA] transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>임시저장</span>
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={submitting}
              className="flex-1 min-h-[48px] py-3 bg-[#161614] text-white text-[14px] font-medium rounded-md hover:bg-[#2C2C28] transition-colors flex items-center justify-center gap-2"
            >
              <span>{submitting ? '저장 중...' : '저장 및 신청 오픈'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
