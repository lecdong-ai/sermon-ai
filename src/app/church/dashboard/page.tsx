'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Link2,
  RefreshCw,
  UserPlus,
  Users,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { useChurchContext } from '@/lib/church/useChurchContext'
import { seedDemoDepartmentData } from '@/lib/church/demoSeed'
import MemberDetailDrawer from '@/components/church/MemberDetailDrawer'
import type { Church, ChurchAttendance, ChurchMember, ChurchVisitation } from '@/lib/church/types'

export default function ChurchDashboardPage() {
  const { user } = useAuth()
  const { church, loading: ctxLoading, refresh } = useChurchContext()
  const [members, setMembers] = useState<ChurchMember[]>([])
  const [attendance, setAttendance] = useState<ChurchAttendance[]>([])
  const [visitations, setVisitations] = useState<ChurchVisitation[]>([])
  const [loading, setLoading] = useState(true)
  const [localInviteCode, setLocalInviteCode] = useState<string | null>(null)
  const [generatingCode, setGeneratingCode] = useState(false)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [copiedTarget, setCopiedTarget] = useState<'code' | 'link' | null>(null)
  const [seedingDemo, setSeedingDemo] = useState(false)
  const [selectedMember, setSelectedMember] = useState<ChurchMember | null>(null)

  const inviteCode =
    localInviteCode ??
    ((church as (Church & { invite_code?: string | null }) | null)?.invite_code || null)

  const handleGenerateInviteCode = async () => {
    if (!church || generatingCode) return
    setGeneratingCode(true)
    setCodeError(null)
    try {
      const raw =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID().replace(/-/g, '')
          : Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
      const nextCode = raw.slice(0, 8).toUpperCase()
      const supabase = createClient()
      const { data, error } = await supabase
        .from('churches')
        .update({ invite_code: nextCode })
        .eq('id', church.id)
        .select('invite_code')
        .single()
      if (error) {
        setCodeError('초대 코드 생성에 실패했습니다.')
      } else {
        const saved = (data as { invite_code?: string | null } | null)?.invite_code ?? nextCode
        setLocalInviteCode(saved)
        await refresh()
      }
    } finally {
      setGeneratingCode(false)
    }
  }

  const handleCopyInvite = async (target: 'code' | 'link') => {
    if (!inviteCode) return
    const text =
      target === 'code'
        ? inviteCode
        : `${typeof window !== 'undefined' ? window.location.origin : ''}/church/onboarding?code=${inviteCode}`
    try {
      await navigator.clipboard.writeText(text)
      setCopiedTarget(target)
      setTimeout(() => setCopiedTarget((prev) => (prev === target ? null : prev)), 2000)
    } catch {
      // Clipboard API unavailable
    }
  }

  useEffect(() => {
    if (ctxLoading) return
    if (!church) {
      setLoading(false)
      return
    }

    const loadData = async () => {
      setLoading(true)
      const supabase = createClient()
      const [mRes, aRes, vRes] = await Promise.all([
        supabase.from('church_members').select('*').eq('church_id', church.id).order('name'),
        supabase.from('church_attendance').select('*').eq('church_id', church.id).order('service_date', { ascending: false }).limit(500),
        supabase.from('church_visitations').select('*').eq('church_id', church.id).eq('followup_completed', false).order('followup_date', { ascending: true }),
      ])
      setMembers((mRes.data as ChurchMember[]) || [])
      setAttendance((aRes.data as ChurchAttendance[]) || [])
      setVisitations((vRes.data as ChurchVisitation[]) || [])
      setLoading(false)
    }
    loadData()
  }, [church, ctxLoading])

  // 최근 2회 예배 날짜 기준 2주 연속 결석자 추출
  const twoWeekAbsentees = useMemo(() => {
    const distinctDates = Array.from(new Set(attendance.map((a) => a.service_date))).sort((a, b) => b.localeCompare(a))
    if (distinctDates.length < 2) return []
    const [d1, d2] = distinctDates
    return members.filter((m) => {
      if (m.status === 'inactive') return false
      const r1 = attendance.find((a) => a.member_id === m.id && a.service_date === d1)
      const r2 = attendance.find((a) => a.member_id === m.id && a.service_date === d2)
      return r1 && r2 && !r1.is_present && !r2.is_present
    })
  }, [members, attendance])

  const newcomers = useMemo(
    () => members.filter((m) => m.status === 'newcomer'),
    [members],
  )

  const memberMap = useMemo(() => {
    const map = new Map<string, ChurchMember>()
    members.forEach((m) => map.set(m.id, m))
    return map
  }, [members])

  const completeFollowup = async (id: string) => {
    const supabase = createClient()
    await supabase.from('church_visitations').update({ followup_completed: true }).eq('id', id)
    setVisitations((prev) => prev.filter((v) => v.id !== id))
  }

  if (ctxLoading || loading) {
    return <div className="py-16 text-center text-sm text-[#64748B]">목양 현황을 불러오는 중...</div>
  }

  if (!church) {
    return (
      <div className="bg-white border border-[#E5E4DF] rounded-xl p-8 text-center space-y-4">
        <h1 className="text-lg font-bold text-[#0F172A]">등록된 교회 워크스페이스가 없습니다</h1>
        <p className="text-sm text-[#475569]">먼저 교회 정보와 교인명부를 등록해 주세요.</p>
        <Link
          href="/church/onboarding"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium"
        >
          초기 세팅 시작하기
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E4DF] pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Ministry Dashboard</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">{church.name} 목양 브리핑</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/church/attendance"
            className="px-3.5 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
          >
            주일 출결 체크
          </Link>
          <Link
            href="/church/visitation"
            className="px-3.5 py-2 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] text-[#0F172A] text-xs font-medium transition-colors"
          >
            심방 기록 작성
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E4DF] rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>전체 재적</span>
            <Users className="w-4 h-4 text-[#0F172A]" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">{members.length}명</p>
        </div>

        <div className="bg-white border border-[#E5E4DF] rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>돌봄 필요 새가족</span>
            <UserPlus className="w-4 h-4 text-[#0F172A]" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">{newcomers.length}명</p>
        </div>

        <div className="bg-white border border-[#E5E4DF] rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>후속 심방 대기</span>
            <CalendarClock className="w-4 h-4 text-[#0F172A]" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">{visitations.length}건</p>
        </div>

        <div className="bg-white border border-amber-300 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-amber-800">
            <span>2주 연속 결석</span>
            <AlertTriangle className="w-4 h-4 text-amber-700" />
          </div>
          <p className="text-2xl font-bold text-amber-900 tabular-nums">{twoWeekAbsentees.length}명</p>
        </div>
      </div>

      {/* 교인 0명일 때 1초 샘플 부서 체험 */}
      {members.length === 0 && (
        <div className="bg-white border border-[#E5E4DF] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#0F172A]">아직 등록된 성도가 없습니다</h2>
            <p className="text-xs text-[#475569]">
              기존 교인명부.xlsx를 업로드하거나, 샘플 부서 데이터(8명 · 2주 출결 · 심방 2건)로 먼저 기능을 체험해 보세요.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/church/members"
              className="px-3.5 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] hover:bg-[#F1F0EC] text-xs font-medium text-[#0F172A]"
            >
              엑셀 업로드
            </Link>
            <button
              type="button"
              disabled={seedingDemo}
              onClick={async () => {
                if (!church || seedingDemo) return
                setSeedingDemo(true)
                try {
                  await seedDemoDepartmentData(church.id, user?.id)
                  const supabase = createClient()
                  const [mRes, aRes, vRes] = await Promise.all([
                    supabase.from('church_members').select('*').eq('church_id', church.id).order('name'),
                    supabase.from('church_attendance').select('*').eq('church_id', church.id).order('service_date', { ascending: false }).limit(500),
                    supabase.from('church_visitations').select('*').eq('church_id', church.id).eq('followup_completed', false).order('followup_date', { ascending: true }),
                  ])
                  setMembers((mRes.data as ChurchMember[]) || [])
                  setAttendance((aRes.data as ChurchAttendance[]) || [])
                  setVisitations((vRes.data as ChurchVisitation[]) || [])
                } finally {
                  setSeedingDemo(false)
                }
              }}
              className="px-4 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 text-white text-xs font-medium transition-colors"
            >
              {seedingDemo ? '생성 중...' : '샘플 부서 1초 체험'}
            </button>
          </div>
        </div>
      )}

      {/* 교사·임원 초대 코드 */}
      <div className="bg-white border border-[#E5E4DF] rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] flex items-center justify-center shrink-0">
            <KeyRound className="w-4 h-4 text-[#0F172A]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0F172A]">교사·임원 초대 코드</p>
            <p className="text-[11px] text-[#64748B]">
              교사·임원이 온보딩에서 이 코드를 입력하면 바로 워크스페이스에 합류할 수 있습니다.
            </p>
            {codeError && <p className="text-[11px] text-rose-700 mt-0.5">{codeError}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {inviteCode ? (
            <>
              <span className="px-3 py-1.5 rounded-md bg-[#F7F7F5] border border-[#E5E4DF] font-mono text-xs font-bold tracking-wider text-[#0F172A]">
                {inviteCode}
              </span>
              <button
                type="button"
                onClick={() => handleCopyInvite('code')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F7F7F5] text-xs font-medium text-[#0F172A] transition-colors"
              >
                {copiedTarget === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5 text-[#475569]" />}
                <span>{copiedTarget === 'code' ? '코드 복사됨' : '코드 복사'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyInvite('link')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
              >
                {copiedTarget === 'link' ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedTarget === 'link' ? '링크 복사됨' : '초대 링크 복사'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={generatingCode}
              onClick={handleGenerateInviteCode}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generatingCode ? 'animate-spin' : ''}`} />
              <span>{generatingCode ? '생성 중...' : '초대 코드 생성'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Actionable Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 1. 2주 연속 결석 경고 */}
        <section className="bg-white border border-[#E5E4DF] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E4DF] pb-3">
            <h2 className="text-sm font-bold text-[#0F172A]">2주 연속 결석자 경고</h2>
            <Link href="/church/attendance" className="text-xs text-[#475569] hover:text-[#0F172A]">
              출결 보기 →
            </Link>
          </div>
          {twoWeekAbsentees.length === 0 ? (
            <p className="text-xs text-[#64748B] py-6 text-center">2주 연속 결석자가 없습니다.</p>
          ) : (
            <ul className="space-y-2.5">
              {twoWeekAbsentees.map((m) => (
                <li key={m.id} className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedMember(m)}
                      className="text-xs font-bold text-[#0F172A] hover:underline text-left"
                    >
                      {m.name}
                    </button>
                    <p className="text-[11px] text-[#64748B]">{m.department} {m.sub_group ? `· ${m.sub_group}` : ''}</p>
                  </div>
                  <span className="text-[11px] font-medium text-amber-900 tabular-nums">
                    {m.parent_phone || m.phone || '연락처 없음'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 2. 이번 주 연락할 새가족 */}
        <section className="bg-white border border-[#E5E4DF] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E4DF] pb-3">
            <h2 className="text-sm font-bold text-[#0F172A]">이번 주 연락할 새가족</h2>
            <Link href="/church/members" className="text-xs text-[#475569] hover:text-[#0F172A]">
              명부 관리 →
            </Link>
          </div>
          {newcomers.length === 0 ? (
            <p className="text-xs text-[#64748B] py-6 text-center">현재 등록된 새가족이 없습니다.</p>
          ) : (
            <ul className="space-y-2.5">
              {newcomers.slice(0, 6).map((m) => (
                <li key={m.id} className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] flex items-center justify-between gap-2">
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedMember(m)}
                      className="text-xs font-bold text-[#0F172A] hover:underline text-left"
                    >
                      {m.name}
                      <span className="ml-1.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#0F172A] text-white">
                        {m.newcomer_week || 1}주차
                      </span>
                    </button>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{m.department}</p>
                  </div>
                  <span className="text-[11px] text-[#475569] tabular-nums">{m.phone || '연락처 없음'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 3. 후속 심방 알림 */}
        <section className="bg-white border border-[#E5E4DF] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E4DF] pb-3">
            <h2 className="text-sm font-bold text-[#0F172A]">후속 심방 예정</h2>
            <Link href="/church/visitation" className="text-xs text-[#475569] hover:text-[#0F172A]">
              심방 비서 →
            </Link>
          </div>
          {visitations.length === 0 ? (
            <p className="text-xs text-[#64748B] py-6 text-center">예정된 후속 심방이 없습니다.</p>
          ) : (
            <ul className="space-y-2.5">
              {visitations.slice(0, 6).map((v) => {
                const target = memberMap.get(v.member_id)
                return (
                  <li key={v.id} className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#0F172A]">{target?.name || '성도'}</p>
                      <span className="text-[11px] font-medium text-[#475569] tabular-nums">
                        {v.followup_date || '일정 미정'}
                      </span>
                    </div>
                    {v.ai_summary && (
                      <p className="text-[11px] text-[#475569] line-clamp-2 leading-relaxed">{v.ai_summary}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => completeFollowup(v.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F172A] hover:underline"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      완료 처리
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <MemberDetailDrawer
        churchId={church.id}
        member={selectedMember}
        subGroupLabel={church.sub_group_label}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  )
}
