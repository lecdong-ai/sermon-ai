'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import Link from 'next/link'
import { Check, Copy, Download, FileSpreadsheet, KeyRound, Link2, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { useChurchContext } from '@/lib/church/useChurchContext'
import ExcelMapperModal from '@/components/church/ExcelMapperModal'
import MemberDetailDrawer from '@/components/church/MemberDetailDrawer'
import type { Church, ChurchMember, ChurchMemberStatus, ChurchStaff, ChurchStaffRole } from '@/lib/church/types'

export default function ChurchMembersPage() {
  const { user } = useAuth()
  const { church, loading: ctxLoading, refresh } = useChurchContext()
  const [members, setMembers] = useState<ChurchMember[]>([])
  const [staffList, setStaffList] = useState<ChurchStaff[]>([])
  const [selectedMember, setSelectedMember] = useState<ChurchMember | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | ChurchMemberStatus>('all')
  const [showMapper, setShowMapper] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [localInviteCode, setLocalInviteCode] = useState<string | null>(null)
  const [generatingCode, setGeneratingCode] = useState(false)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [copiedTarget, setCopiedTarget] = useState<'code' | 'link' | null>(null)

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

  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newDept, setNewDept] = useState('장년부')
  const [newSubGroup, setNewSubGroup] = useState('')
  const [newParentPhone, setNewParentPhone] = useState('')
  const [newStatus, setNewStatus] = useState<ChurchMemberStatus>('active')

  const loadMembers = useCallback(async () => {
    if (!church) return
    setLoading(true)
    const supabase = createClient()
    const [mRes, sRes] = await Promise.all([
      supabase.from('church_members').select('*').eq('church_id', church.id).order('name'),
      supabase.from('church_staff').select('*').eq('church_id', church.id).order('created_at', { ascending: true }),
    ])
    setMembers((mRes.data as ChurchMember[]) || [])
    setStaffList((sRes.data as ChurchStaff[]) || [])
    setLoading(false)
  }, [church])

  useEffect(() => {
    if (ctxLoading) return
    if (!church) {
      setLoading(false)
      return
    }
    loadMembers()
  }, [church, ctxLoading, loadMembers])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !(m.department || '').toLowerCase().includes(q) &&
        !(m.sub_group || '').toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [members, search, statusFilter])

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!church || !newName.trim()) return
    const supabase = createClient()
    const { data, error } = await supabase
      .from('church_members')
      .insert({
        church_id: church.id,
        name: newName.trim(),
        phone: newPhone.trim() || null,
        department: newDept.trim() || '장년부',
        sub_group: newSubGroup.trim() || null,
        parent_phone: newParentPhone.trim() || null,
        status: newStatus,
        newcomer_week: newStatus === 'newcomer' ? 1 : 0,
      })
      .select('*')
      .single()

    if (!error && data) {
      setMembers((prev) => [...prev, data as ChurchMember].sort((a, b) => a.name.localeCompare(b.name)))
      setNewName('')
      setNewPhone('')
      setNewSubGroup('')
      setNewParentPhone('')
      setShowAddForm(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 성도를 명부에서 삭제하시겠습니까?')) return
    const supabase = createClient()
    await supabase.from('church_members').delete().eq('id', id)
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }

  const handleExport = () => {
    const exportRows = filtered.map((m) => ({
      이름: m.name,
      연락처: m.phone || '',
      직분: m.role_title || '성도',
      부서: m.department || '',
      [church?.sub_group_label || '교구']: m.sub_group || '',
      학부모연락처: m.parent_phone || '',
      상태: m.status === 'newcomer' ? '새가족' : m.status === 'inactive' ? '휴면' : '일반',
    }))
    const ws = XLSX.utils.json_to_sheet(exportRows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '교인명부')
    XLSX.writeFile(wb, `${church?.name || '교회'}_교인명부.xlsx`)
  }

  if (ctxLoading || loading) {
    return <div className="py-16 text-center text-sm text-[#64748B]">교인 명부를 불러오는 중...</div>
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E4DF] pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Church Directory</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">교인·학생 명부 ({members.length}명)</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] text-xs font-medium text-[#0F172A]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>개별 추가</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMapper(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>엑셀 일괄 업로드</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] hover:bg-[#F1F0EC] text-xs font-medium text-[#475569]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>엑셀 내보내기</span>
          </button>
        </div>
      </div>

      {/* 교사·임원 초대 코드 */}
      <div className="bg-white border border-[#E5E4DF] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-[#F7F7F5] border border-[#E5E4DF] flex items-center justify-center shrink-0">
            <KeyRound className="w-3.5 h-3.5 text-[#0F172A]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0F172A]">교사·임원 초대 코드</p>
            <p className="text-[11px] text-[#64748B]">
              동역자·교사가 이 코드로 명부와 출결을 함께 관리할 수 있습니다.
            </p>
            {codeError && <p className="text-[11px] text-rose-700 mt-0.5">{codeError}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {inviteCode ? (
            <>
              <span className="px-2.5 py-1 rounded-md bg-[#F7F7F5] border border-[#E5E4DF] font-mono text-xs font-bold tracking-wider text-[#0F172A]">
                {inviteCode}
              </span>
              <button
                type="button"
                onClick={() => handleCopyInvite('code')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F7F7F5] text-xs font-medium text-[#0F172A] transition-colors"
              >
                {copiedTarget === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5 text-[#475569]" />}
                <span>{copiedTarget === 'code' ? '복사됨' : '코드 복사'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyInvite('link')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generatingCode ? 'animate-spin' : ''}`} />
              <span>{generatingCode ? '생성 중...' : '초대 코드 생성'}</span>
            </button>
          )}
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddMember} className="bg-white border border-[#E5E4DF] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#334155]">이름 *</label>
            <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#334155]">연락처</label>
            <input type="text" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#334155]">부서</label>
            <input type="text" value={newDept} onChange={(e) => setNewDept(e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#334155]">{church.sub_group_label}</label>
            <input type="text" value={newSubGroup} onChange={(e) => setNewSubGroup(e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#334155]">구분</label>
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as ChurchMemberStatus)} className="w-full px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs">
              <option value="active">일반</option>
              <option value="newcomer">새가족</option>
              <option value="inactive">휴면</option>
            </select>
          </div>
          <button type="submit" className="px-4 py-2 rounded-md bg-[#0F172A] text-white text-xs font-medium">
            등록
          </button>
        </form>
      )}

      {/* Search & Status Tabs */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-1.5">
          {(
            [
              { key: 'all', label: '전체' },
              { key: 'active', label: '일반' },
              { key: 'newcomer', label: '새가족' },
              { key: 'inactive', label: '휴면' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatusFilter(t.key)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                statusFilter === t.key
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white border border-[#E5E4DF] text-[#475569]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="이름, 부서, 소그룹 검색"
            className="w-full pl-8 pr-3 py-2 rounded-md border border-[#E5E4DF] bg-white text-xs text-[#0F172A]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E4DF] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F7F5] text-[#475569] border-b border-[#E5E4DF]">
              <tr>
                <th className="px-4 py-3 font-semibold">이름</th>
                <th className="px-4 py-3 font-semibold">부서</th>
                <th className="px-4 py-3 font-semibold">{church.sub_group_label}</th>
                <th className="px-4 py-3 font-semibold">연락처</th>
                <th className="px-4 py-3 font-semibold">학부모</th>
                <th className="px-4 py-3 font-semibold">상태</th>
                <th className="px-4 py-3 font-semibold text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4DF]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                    등록된 성도가 없습니다. &lsquo;엑셀 일괄 업로드&rsquo;로 10초 만에 명부를 등록하세요.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F7F7F5]/60">
                    <td className="px-4 py-3 font-bold text-[#0F172A]">
                      <button
                        type="button"
                        onClick={() => setSelectedMember(m)}
                        className="hover:underline text-left"
                      >
                        {m.name}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{m.department || '—'}</td>
                    <td className="px-4 py-3 text-[#475569]">{m.sub_group || '—'}</td>
                    <td className="px-4 py-3 text-[#475569] tabular-nums">{m.phone || '—'}</td>
                    <td className="px-4 py-3 text-[#475569] tabular-nums">{m.parent_phone || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                          m.status === 'newcomer'
                            ? 'bg-[#0F172A] text-white'
                            : m.status === 'inactive'
                            ? 'bg-[#F1F0EC] text-[#64748B]'
                            : 'bg-[#F1F0EC] text-[#1E293B]'
                        }`}
                      >
                        {m.status === 'newcomer' ? '새가족' : m.status === 'inactive' ? '휴면' : '일반'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(m.id)}
                        className="p-1.5 rounded hover:bg-rose-50 text-[#64748B] hover:text-rose-700"
                        title="삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 함께하는 교사·사역자 관리 */}
      <section className="bg-white border border-[#E5E4DF] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E4DF] pb-3">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">함께하는 교사·사역자 ({staffList.length}명)</h2>
            <p className="text-xs text-[#64748B] mt-0.5">초대 코드로 합류한 교역자와 교사의 권한을 관리합니다.</p>
          </div>
        </div>
        {staffList.length === 0 ? (
          <p className="text-xs text-[#64748B] py-4 text-center">등록된 교역자·교사가 없습니다.</p>
        ) : (
          <div className="divide-y divide-[#E5E4DF]">
            {staffList.map((s) => {
              const isMe = s.user_id === user?.id
              return (
                <div key={s.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {isMe ? '나 (현재 로그인 계정)' : `사역자 (${s.user_id.slice(0, 8)})`}
                    </span>
                    {s.department_name && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#F1F0EC] text-[#475569]">
                        {s.department_name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={s.role}
                      disabled={isMe}
                      onChange={async (e) => {
                        const nextRole = e.target.value as ChurchStaffRole
                        const supabase = createClient()
                        await supabase.from('church_staff').update({ role: nextRole }).eq('id', s.id)
                        setStaffList((prev) => prev.map((x) => (x.id === s.id ? { ...x, role: nextRole } : x)))
                      }}
                      className="px-2.5 py-1 rounded border border-[#E5E4DF] bg-[#F7F7F5] text-xs text-[#0F172A] disabled:opacity-60"
                    >
                      <option value="admin">관리자</option>
                      <option value="pastor">교역자</option>
                      <option value="teacher">교사·임원</option>
                    </select>
                    {!isMe && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('이 사역자/교사의 접근 권한을 해제하시겠습니까?')) return
                          const supabase = createClient()
                          await supabase.from('church_staff').delete().eq('id', s.id)
                          setStaffList((prev) => prev.filter((x) => x.id !== s.id))
                        }}
                        className="px-2.5 py-1 rounded border border-[#E5E4DF] hover:bg-rose-50 text-xs text-rose-700"
                      >
                        해제
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <MemberDetailDrawer
        churchId={church.id}
        member={selectedMember}
        subGroupLabel={church.sub_group_label}
        onClose={() => setSelectedMember(null)}
      />

      {showMapper && (
        <ExcelMapperModal
          churchId={church.id}
          subGroupLabel={church.sub_group_label}
          onClose={() => setShowMapper(false)}
          onImported={() => loadMembers()}
        />
      )}
    </div>
  )
}
