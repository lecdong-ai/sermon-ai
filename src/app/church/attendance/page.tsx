'use client'

import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import Link from 'next/link'
import {
  AlertTriangle,
  Check,
  Download,
  MessageSquare,
  Phone,
  Search,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { useChurchContext } from '@/lib/church/useChurchContext'
import ContextualStoreCard from '@/components/church/ContextualStoreCard'
import MemberDetailDrawer from '@/components/church/MemberDetailDrawer'
import type { ChurchAttendance, ChurchMember } from '@/lib/church/types'

function getRecentSundayIso(): string {
  const d = new Date()
  d.setDate(d.getDate() - d.getDay())
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function ChurchAttendancePage() {
  const { user } = useAuth()
  const { church, loading: ctxLoading } = useChurchContext()
  const [serviceDate, setServiceDate] = useState(getRecentSundayIso)
  const [departmentFilter, setDepartmentFilter] = useState('전체')
  const [subGroupFilter, setSubGroupFilter] = useState('전체')
  const [search, setSearch] = useState('')

  const [members, setMembers] = useState<ChurchMember[]>([])
  const [records, setRecords] = useState<ChurchAttendance[]>([])
  const [recentHistory, setRecentHistory] = useState<ChurchAttendance[]>([])
  const [loading, setLoading] = useState(true)
  const [alimtalkTarget, setAlimtalkTarget] = useState<ChurchMember | null>(null)
  const [sendingAlimtalk, setSendingAlimtalk] = useState(false)
  const [bulkSaving, setBulkSaving] = useState(false)
  const [selectedMember, setSelectedMember] = useState<ChurchMember | null>(null)

  useEffect(() => {
    if (ctxLoading) return
    if (!church) {
      setLoading(false)
      return
    }
    const load = async () => {
      setLoading(true)
      const supabase = createClient()
      const [y, m, d] = serviceDate.split('-').map(Number)
      const cutoffDate = new Date(y, m - 1, d)
      cutoffDate.setDate(cutoffDate.getDate() - 35)
      const cutoffIso = `${cutoffDate.getFullYear()}-${String(cutoffDate.getMonth() + 1).padStart(2, '0')}-${String(cutoffDate.getDate()).padStart(2, '0')}`

      const [mRes, aRes, hRes] = await Promise.all([
        supabase.from('church_members').select('*').eq('church_id', church.id).neq('status', 'inactive').order('name'),
        supabase.from('church_attendance').select('*').eq('church_id', church.id).eq('service_date', serviceDate),
        supabase
          .from('church_attendance')
          .select('*')
          .eq('church_id', church.id)
          .lt('service_date', serviceDate)
          .gte('service_date', cutoffIso)
          .order('service_date', { ascending: false })
          .limit(3000),
      ])
      setMembers((mRes.data as ChurchMember[]) || [])
      setRecords((aRes.data as ChurchAttendance[]) || [])
      setRecentHistory((hRes.data as ChurchAttendance[]) || [])
      setLoading(false)
    }
    load()
  }, [church, ctxLoading, serviceDate])

  const departments = useMemo(() => {
    const set = new Set<string>(['전체'])
    members.forEach((m) => {
      if (m.department) set.add(m.department)
    })
    return Array.from(set)
  }, [members])

  const subGroups = useMemo(() => {
    const set = new Set<string>(['전체'])
    members.forEach((m) => {
      if (departmentFilter !== '전체' && m.department !== departmentFilter) return
      if (m.sub_group) set.add(m.sub_group)
    })
    return Array.from(set)
  }, [members, departmentFilter])

  const recordMap = useMemo(() => {
    const map = new Map<string, ChurchAttendance>()
    records.forEach((r) => map.set(r.member_id, r))
    return map
  }, [records])

  // 이전 2회 예배 연속 결석 또는 직전 주+금주 결석 감지
  const twoWeekAbsentSet = useMemo(() => {
    const prevDates = Array.from(new Set(recentHistory.map((r) => r.service_date))).sort((a, b) => b.localeCompare(a))
    const set = new Set<string>()
    if (prevDates.length === 0) return set
    const prev1 = prevDates[0]
    const prev2 = prevDates[1]
    members.forEach((m) => {
      const todayRec = recordMap.get(m.id)
      const p1 = recentHistory.find((r) => r.member_id === m.id && r.service_date === prev1)
      const p2 = prev2 ? recentHistory.find((r) => r.member_id === m.id && r.service_date === prev2) : undefined
      if (todayRec && !todayRec.is_present && p1 && !p1.is_present) {
        set.add(m.id)
      } else if (p1 && !p1.is_present && p2 && !p2.is_present) {
        set.add(m.id)
      }
    })
    return set
  }, [members, recentHistory, recordMap])

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter((m) => {
      if (departmentFilter !== '전체' && m.department !== departmentFilter) return false
      if (subGroupFilter !== '전체' && m.sub_group !== subGroupFilter) return false
      if (q && !m.name.toLowerCase().includes(q) && !(m.sub_group || '').toLowerCase().includes(q)) return false
      return true
    })
  }, [members, departmentFilter, subGroupFilter, search])

  const toggleAttendance = async (member: ChurchMember, nextPresent: boolean) => {
    if (!church) return
    const supabase = createClient()
    const existing = recordMap.get(member.id)

    if (existing) {
      const { data, error } = await supabase
        .from('church_attendance')
        .update({ is_present: nextPresent, recorded_by: user?.id ?? null })
        .eq('id', existing.id)
        .select('*')
        .single()
      if (!error && data) {
        setRecords((prev) => prev.map((r) => (r.id === existing.id ? (data as ChurchAttendance) : r)))
      }
    } else {
      const { data, error } = await supabase
        .from('church_attendance')
        .insert({
          church_id: church.id,
          member_id: member.id,
          service_date: serviceDate,
          is_present: nextPresent,
          alimtalk_sent: false,
          recorded_by: user?.id ?? null,
        })
        .select('*')
        .single()
      if (!error && data) {
        setRecords((prev) => [...prev, data as ChurchAttendance])
      }
    }
  }

  const handleExportExcel = () => {
    const exportRows = filteredMembers.map((m) => {
      const rec = recordMap.get(m.id)
      return {
        예배일: serviceDate,
        이름: m.name,
        직분: m.role_title || '성도',
        부서: m.department || '',
        [church?.sub_group_label || '소그룹']: m.sub_group || '',
        출결상태: rec ? (rec.is_present ? '출석' : '결석') : '미체크',
        연속결석경고: twoWeekAbsentSet.has(m.id) ? '2주 연속 결석' : '',
        알림톡발송: rec?.alimtalk_sent ? '발송완료' : '미발송',
      }
    })
    const ws = XLSX.utils.json_to_sheet(exportRows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '주간출결')
    XLSX.writeFile(wb, `${church?.name || '교회'}_출결_${serviceDate}.xlsx`)
  }

  const handleSendAlimtalk = async () => {
    if (!church || !alimtalkTarget) return
    setSendingAlimtalk(true)
    try {
      const supabase = createClient()
      const existing = recordMap.get(alimtalkTarget.id)
      if (existing) {
        const { data } = await supabase
          .from('church_attendance')
          .update({ alimtalk_sent: true })
          .eq('id', existing.id)
          .select('*')
          .single()
        if (data) {
          setRecords((prev) => prev.map((r) => (r.id === existing.id ? (data as ChurchAttendance) : r)))
        }
      } else {
        const { data } = await supabase
          .from('church_attendance')
          .insert({
            church_id: church.id,
            member_id: alimtalkTarget.id,
            service_date: serviceDate,
            is_present: true,
            alimtalk_sent: true,
            recorded_by: user?.id ?? null,
          })
          .select('*')
          .single()
        if (data) setRecords((prev) => [...prev, data as ChurchAttendance])
      }
      setAlimtalkTarget(null)
    } finally {
      setSendingAlimtalk(false)
    }
  }

  const presentCount = filteredMembers.filter((m) => recordMap.get(m.id)?.is_present).length

  if (ctxLoading || loading) {
    return <div className="py-16 text-center text-sm text-[#64748B]">출결 명부를 불러오는 중...</div>
  }

  if (!church) {
    return (
      <div className="bg-white border border-[#E5E4DF] rounded-xl p-8 text-center space-y-3">
        <p className="text-sm text-[#475569]">먼저 교회 초기 세팅을 완료해 주세요.</p>
        <Link href="/church/onboarding" className="inline-block px-4 py-2 rounded-md bg-[#0F172A] text-white text-xs font-medium">
          온보딩으로 이동
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E4DF] pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Weekly Attendance</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">주일·부서 출결 체크</h1>
          <p className="text-xs text-[#64748B] mt-1">
            출석 {presentCount}명 / 조회 {filteredMembers.length}명
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={serviceDate}
            onChange={(e) => setServiceDate(e.target.value)}
            className="px-3 py-2 rounded-md border border-[#E5E4DF] bg-white text-xs font-medium text-[#0F172A]"
          />
          <button
            type="button"
            disabled={bulkSaving || filteredMembers.length === 0}
            onClick={async () => {
              if (!church || filteredMembers.length === 0) return
              setBulkSaving(true)
              try {
                const supabase = createClient()
                const rows = filteredMembers.map((m) => ({
                  church_id: church.id,
                  member_id: m.id,
                  service_date: serviceDate,
                  is_present: true,
                  alimtalk_sent: recordMap.get(m.id)?.alimtalk_sent ?? false,
                  recorded_by: user?.id ?? null,
                }))
                const { data, error } = await supabase
                  .from('church_attendance')
                  .upsert(rows, { onConflict: 'church_id,member_id,service_date' })
                  .select('*')
                if (!error && data) {
                  const updatedMap = new Map(records.map((r) => [r.member_id, r]))
                  ;(data as ChurchAttendance[]).forEach((d) => updatedMap.set(d.member_id, d))
                  setRecords(Array.from(updatedMap.values()))
                }
              } finally {
                setBulkSaving(false)
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] disabled:opacity-40 text-xs font-medium text-[#0F172A] transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{bulkSaving ? '처리 중...' : '현재 목록 전원 출석'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>주간 출결 엑셀 내보내기</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => {
                  setDepartmentFilter(dept)
                  setSubGroupFilter('전체')
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  departmentFilter === dept
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white border border-[#E5E4DF] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="이름 또는 소그룹 검색"
              className="w-full pl-8 pr-3 py-2 rounded-md border border-[#E5E4DF] bg-white text-xs text-[#0F172A] outline-none focus:border-[#0F172A]"
            />
          </div>
        </div>

        {subGroups.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[11px] font-medium text-[#64748B] shrink-0 mr-1">
              {church.sub_group_label || '소그룹'}
            </span>
            {subGroups.map((sg) => (
              <button
                key={sg}
                type="button"
                onClick={() => setSubGroupFilter(sg)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  subGroupFilter === sg
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#F7F7F5] border border-[#E5E4DF] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {sg}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Touch-friendly Attendance List */}
      <div className="bg-white border border-[#E5E4DF] rounded-xl divide-y divide-[#E5E4DF]">
        {filteredMembers.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#64748B]">
            표시할 성도가 없습니다. 교인 명부에서 먼저 등록해 주세요.
          </div>
        ) : (
          filteredMembers.map((member) => {
            const rec = recordMap.get(member.id)
            const isPresent = rec?.is_present === true
            const isAbsent = rec?.is_present === false
            const isTwoWeekWarn = twoWeekAbsentSet.has(member.id)

            return (
              <div
                key={member.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setSelectedMember(member)}
                        className="text-sm font-bold text-[#0F172A] hover:underline text-left"
                      >
                        {member.name}
                      </button>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#F1F0EC] text-[#475569]">
                        {member.department || '장년부'}
                        {member.sub_group ? ` · ${member.sub_group}` : ''}
                      </span>
                      {isTwoWeekWarn && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          2주 연속 결석
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
                      <span className="text-xs text-[#64748B]">
                        {member.parent_phone ? `학부모: ${member.parent_phone}` : member.phone || '연락처 미등록'}
                      </span>
                      {(member.parent_phone || member.phone) && (
                        <span className="inline-flex items-center gap-1.5 text-[11px]">
                          <a
                            href={`tel:${member.parent_phone || member.phone}`}
                            className="inline-flex items-center gap-0.5 text-[#475569] hover:text-[#0F172A] underline"
                          >
                            <Phone className="w-3 h-3" />
                            전화
                          </a>
                          <a
                            href={`sms:${member.parent_phone || member.phone}`}
                            className="inline-flex items-center gap-0.5 text-[#475569] hover:text-[#0F172A] underline"
                          >
                            문자
                          </a>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* One-touch Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleAttendance(member, true)}
                    className={`flex-1 sm:flex-none min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                      isPresent
                        ? 'bg-[#0F172A] border-[#0F172A] text-white'
                        : 'bg-[#F7F7F5] border-[#E5E4DF] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>출석</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAttendance(member, false)}
                    className={`flex-1 sm:flex-none min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                      isAbsent
                        ? 'bg-rose-700 border-rose-700 text-white'
                        : 'bg-[#F7F7F5] border-[#E5E4DF] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>결석</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAlimtalkTarget(member)}
                    className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 transition-colors ${
                      rec?.alimtalk_sent
                        ? 'bg-[#F1F0EC] border-[#CBD5E1] text-[#0F172A]'
                        : 'bg-white border-[#E5E4DF] text-[#475569] hover:bg-[#F7F7F5]'
                    }`}
                    title="학부모 알림톡 미리보기"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">{rec?.alimtalk_sent ? '발송됨' : '알림톡'}</span>
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Contextual Smartstore Recommendation */}
      <ContextualStoreCard
        category="snack"
        contextTitle="주일학교 출결 연계 추천"
        contextDescription="출석 체크 후 공과·소그룹 시간에 바로 나누는 개별 포장 간식"
      />

      <MemberDetailDrawer
        churchId={church.id}
        member={selectedMember}
        subGroupLabel={church.sub_group_label}
        onClose={() => setSelectedMember(null)}
      />

      {/* Solapi Alimtalk Preview Modal */}
      {alimtalkTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40"
          onClick={() => setAlimtalkTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#E5E4DF] rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E5E4DF] bg-[#F7F7F5] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">학부모 카카오 알림톡 미리보기 (Solapi)</h3>
              <button type="button" onClick={() => setAlimtalkTarget(null)} className="text-[#64748B] hover:text-[#0F172A]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="text-xs text-[#475569]">
                수신 번호: <strong className="text-[#0F172A]">{alimtalkTarget.parent_phone || alimtalkTarget.phone || '미등록'}</strong>
              </div>
              <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] text-xs text-[#1E293B] leading-relaxed whitespace-pre-line">
                {`[${church.name} ${alimtalkTarget.department || '주일학교'}]\n안녕하세요, 학부모님.\n오늘(${serviceDate}) ${alimtalkTarget.name} 학생이 예배에 ${
                  recordMap.get(alimtalkTarget.id)?.is_present === false ? '결석하여 안부를 여쭙습니다.' : '은혜 가운데 출석하였습니다.'
                }\n한 주간도 가정과 자녀 위에 평안이 가득하길 기도합니다.`}
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAlimtalkTarget(null)}
                  className="px-4 py-2 rounded-md border border-[#E5E4DF] text-xs font-medium text-[#475569]"
                >
                  닫기
                </button>
                <button
                  type="button"
                  disabled={sendingAlimtalk}
                  onClick={handleSendAlimtalk}
                  className="px-4 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium disabled:opacity-50"
                >
                  {sendingAlimtalk ? '기록 중...' : '알림톡 발송 및 기록'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
