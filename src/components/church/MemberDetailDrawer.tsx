'use client'

import { useEffect, useState } from 'react'
import { X, Phone, MessageSquare, Calendar, HeartHandshake, CheckCircle2, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { ChurchAttendance, ChurchMember, ChurchVisitation } from '@/lib/church/types'

interface MemberDetailDrawerProps {
  churchId: string
  member: ChurchMember | null
  subGroupLabel?: string
  onClose: () => void
}

export default function MemberDetailDrawer({
  churchId,
  member,
  subGroupLabel = '교구',
  onClose,
}: MemberDetailDrawerProps) {
  const [attendance, setAttendance] = useState<ChurchAttendance[]>([])
  const [visitations, setVisitations] = useState<ChurchVisitation[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!member) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [member, onClose])

  useEffect(() => {
    if (!member) return
    const load = async () => {
      setLoading(true)
      const supabase = createClient()
      const [aRes, vRes] = await Promise.all([
        supabase
          .from('church_attendance')
          .select('*')
          .eq('church_id', churchId)
          .eq('member_id', member.id)
          .order('service_date', { ascending: false })
          .limit(8),
        supabase
          .from('church_visitations')
          .select('*')
          .eq('church_id', churchId)
          .eq('member_id', member.id)
          .order('visited_at', { ascending: false })
          .limit(10),
      ])
      setAttendance((aRes.data as ChurchAttendance[]) || [])
      setVisitations((vRes.data as ChurchVisitation[]) || [])
      setLoading(false)
    }
    load()
  }, [churchId, member])

  if (!member) return null

  const contactPhone = member.parent_phone || member.phone || ''
  const smsBody = encodeURIComponent(
    `${member.name} ${member.parent_phone ? '학부모님' : '성도님'}, 안녕하세요. 한 주간 평안하신지 안부 여쭙고 기도합니다.`,
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex justify-end bg-[#0F172A]/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white border-l border-[#E5E4DF] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E4DF] bg-[#F7F7F5] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#0F172A]">{member.name}</h2>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#E5E4DF] text-[#475569]">
                {member.role_title || '성도'}
              </span>
              {member.status === 'newcomer' && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0F172A] text-white">
                  새가족 {member.newcomer_week || 1}주차
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-1">
              {member.department || '장년부'}
              {member.sub_group ? ` · ${subGroupLabel}: ${member.sub_group}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#E5E4DF]/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quick Contact */}
          <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] space-y-3">
            <div className="text-xs text-[#475569] space-y-1">
              <p>본인 연락처: <strong className="text-[#0F172A] tabular-nums">{member.phone || '미등록'}</strong></p>
              {member.parent_phone && (
                <p>학부모 연락처: <strong className="text-[#0F172A] tabular-nums">{member.parent_phone}</strong></p>
              )}
            </div>
            {contactPhone && (
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${contactPhone}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>전화 걸기</span>
                </a>
                <a
                  href={`sms:${contactPhone}?body=${smsBody}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] text-[#0F172A] text-xs font-medium transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>안부 문자</span>
                </a>
              </div>
            )}
          </div>

          {loading ? (
            <p className="text-xs text-[#64748B] text-center py-6">목양 이력을 불러오는 중...</p>
          ) : (
            <>
              {/* Recent Attendance */}
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>최근 출결 흐름 ({attendance.length}회)</span>
                </h3>
                {attendance.length === 0 ? (
                  <p className="text-xs text-[#64748B]">아직 기록된 출결이 없습니다.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {attendance.map((a) => (
                      <div
                        key={a.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                          a.is_present
                            ? 'bg-white border-[#E5E4DF] text-[#0F172A]'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        {a.is_present ? (
                          <CheckCircle2 className="w-3 h-3 text-[#0F172A]" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-rose-700" />
                        )}
                        <span className="tabular-nums">{a.service_date}</span>
                        <span>{a.is_present ? '출석' : '결석'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Visitation History */}
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5" />
                  <span>심방 기록 & 기도제목 ({visitations.length}건)</span>
                </h3>
                {visitations.length === 0 ? (
                  <p className="text-xs text-[#64748B]">아직 기록된 심방 내역이 없습니다.</p>
                ) : (
                  <div className="space-y-3">
                    {visitations.map((v) => (
                      <div key={v.id} className="p-3.5 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                          <span className="tabular-nums font-medium">{v.visited_at}</span>
                          <span>{v.followup_completed ? '후속 완료' : v.followup_date ? `예정: ${v.followup_date}` : ''}</span>
                        </div>
                        <p className="text-xs font-medium text-[#0F172A] leading-relaxed">
                          {v.ai_summary || v.raw_note}
                        </p>
                        {Array.isArray(v.prayer_topics) && v.prayer_topics.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {v.prayer_topics.map((t, idx) => (
                              <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-white border border-[#E5E4DF] text-[#475569]">
                                🙏 {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
