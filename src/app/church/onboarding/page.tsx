'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Building2,
  FileSpreadsheet,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Users,
  Layers,
  Copy,
  Check,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { useChurchContext } from '@/lib/church/useChurchContext'
import type { Church, ChurchWorkspaceType } from '@/lib/church/types'
import ExcelMapperModal from '@/components/church/ExcelMapperModal'

const SUB_GROUP_OPTIONS = ['교구', '목장', '속회', '구역', '순', '셀', '반', '팀']

const WORKSPACE_TYPE_OPTIONS: {
  value: ChurchWorkspaceType
  label: string
  desc: string
  nameLabel: string
  namePlaceholder: string
  defaultDept: string
  defaultSubGroup: string
}[] = [
  {
    value: 'church',
    label: '개척 · 단독 교회',
    desc: '전체 교인·교구 통합 관리',
    nameLabel: '교회명',
    namePlaceholder: '예: 은혜샘교회',
    defaultDept: '장년부',
    defaultSubGroup: '교구',
  },
  {
    value: 'department',
    label: '교회 부서',
    desc: '주일학교·청년부 독립 운영',
    nameLabel: '교회 / 부서명',
    namePlaceholder: '예: 은혜샘교회 중고등부',
    defaultDept: '중고등부',
    defaultSubGroup: '반',
  },
  {
    value: 'group',
    label: '기관 · 학생회',
    desc: '선교단체·학생회·소그룹',
    nameLabel: '기관 / 학생회명',
    namePlaceholder: '예: 한빛 청년선교회',
    defaultDept: '전체',
    defaultSubGroup: '순',
  },
]

function isMissingColumnError(err: any): boolean {
  const msg = String(err?.message ?? '').toLowerCase()
  const code = String(err?.code ?? '')
  return (
    code === '42703' ||
    code === 'PGRST204' ||
    msg.includes('workspace_type') ||
    msg.includes('column')
  )
}

export default function ChurchOnboardingPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { church, refresh } = useChurchContext()

  const [tab, setTab] = useState<'create' | 'join'>('create')
  const [workspaceType, setWorkspaceType] = useState<ChurchWorkspaceType>('church')
  const [churchName, setChurchName] = useState('')
  const [subGroupLabel, setSubGroupLabel] = useState('교구')
  const [departmentName, setDepartmentName] = useState('장년부')

  const [inviteCodeInput, setInviteCodeInput] = useState('')
  const [joinDepartment, setJoinDepartment] = useState('')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createdChurch, setCreatedChurch] = useState<Church | null>(null)
  const [showMapper, setShowMapper] = useState(false)
  const [importedCount, setImportedCount] = useState<number>(0)
  const [copiedCode, setCopiedCode] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('tab') === 'join') {
        setTab('join')
      }
    }
  }, [])

  const activeChurch = church || createdChurch
  const activeChurchId = activeChurch?.id || null
  const currentTypeOption =
    WORKSPACE_TYPE_OPTIONS.find((o) => o.value === workspaceType) || WORKSPACE_TYPE_OPTIONS[0]

  const handleSelectWorkspaceType = (type: ChurchWorkspaceType) => {
    setWorkspaceType(type)
    const opt = WORKSPACE_TYPE_OPTIONS.find((o) => o.value === type)
    if (opt) {
      setDepartmentName(opt.defaultDept)
      setSubGroupLabel(opt.defaultSubGroup)
    }
  }

  const handleCreateChurch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push('/login?redirect=/church/onboarding')
      return
    }
    if (!churchName.trim()) {
      setError(`${currentTypeOption.nameLabel}을(를) 입력해 주세요.`)
      return
    }

    setSaving(true)
    setError(null)
    try {
      const supabase = createClient()
      let { data: newChurch, error: churchErr } = await supabase
        .from('churches')
        .insert({
          name: churchName.trim(),
          plan_tier: 'free',
          sub_group_label: subGroupLabel,
          workspace_type: workspaceType,
        })
        .select('*')
        .single()

      if (churchErr && isMissingColumnError(churchErr)) {
        const fallback = await supabase
          .from('churches')
          .insert({
            name: churchName.trim(),
            plan_tier: 'free',
            sub_group_label: subGroupLabel,
          })
          .select('*')
          .single()
        newChurch = fallback.data
        churchErr = fallback.error
      }

      if (churchErr) throw churchErr

      const { error: staffErr } = await supabase.from('church_staff').insert({
        church_id: newChurch.id,
        user_id: user.id,
        role: 'admin',
        department_name: departmentName.trim() || '전체',
      })

      if (staffErr) throw staffErr

      setCreatedChurch(newChurch as Church)
      await refresh()
    } catch (err: any) {
      setError(err?.message || '워크스페이스 생성 중 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push('/login?redirect=/church/onboarding?tab=join')
      return
    }
    const cleanCode = inviteCodeInput.trim().toUpperCase()
    if (!cleanCode) {
      setError('8자리 초대 코드를 입력해 주세요.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      const supabase = createClient()
      const { data: joinedChurch, error: rpcErr } = await supabase.rpc('join_church_by_code', {
        p_code: cleanCode,
        p_department: joinDepartment.trim() || null,
      })

      if (rpcErr) {
        const msg = String(rpcErr.message ?? '')
        if (msg.includes('join_church_by_code') && msg.includes('schema cache')) {
          throw new Error('초대 코드 기능이 아직 DB에 마이그레이션되지 않았습니다. 관리자에게 문의해 주세요.')
        }
        throw rpcErr
      }

      if (joinedChurch) {
        setCreatedChurch(joinedChurch as Church)
      }
      await refresh()
    } catch (err: any) {
      setError(err?.message || '초대 코드 확인 중 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const handleCopyInviteCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="border-b border-[#E5E4DF] pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Onboarding</p>
        <h1 className="text-2xl font-bold text-[#0F172A] mt-1">독립 사역 워크스페이스 설정</h1>
        <p className="text-sm text-[#475569] mt-1">
          개척교회·부서·기관·학생회 워크스페이스를 새로 만들거나, 전달받은 초대 코드로 기존 팀에 합류하세요.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Create or Join Workspace */}
      <section className="bg-white border border-[#E5E4DF] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center">
              1
            </div>
            <h2 className="text-base font-bold text-[#0F172A]">워크스페이스 연결</h2>
          </div>
          {activeChurchId && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] bg-[#F1F0EC] px-2.5 py-1 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              연결 완료
            </span>
          )}
        </div>

        {activeChurchId ? (
          <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-[#0F172A] shrink-0" />
              <div>
                <p className="text-sm font-bold text-[#0F172A]">{activeChurch?.name || churchName}</p>
                <p className="text-xs text-[#64748B]">
                  세부 그룹 호칭: {activeChurch?.sub_group_label || subGroupLabel} · 전 기능 100% 무료
                </p>
              </div>
            </div>
            {activeChurch?.invite_code && (
              <button
                type="button"
                onClick={() => handleCopyInviteCode(activeChurch.invite_code!)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] text-xs font-medium text-[#0F172A] self-start sm:self-center"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>초대코드: {activeChurch.invite_code}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F1F0EC] border border-[#E5E4DF]">
              <button
                type="button"
                onClick={() => {
                  setTab('create')
                  setError(null)
                }}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                  tab === 'create'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>새 워크스페이스 만들기</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('join')
                  setError(null)
                }}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                  tab === 'join'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>초대 코드로 합류하기</span>
              </button>
            </div>

            {tab === 'create' ? (
              <form onSubmit={handleCreateChurch} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#334155]">워크스페이스 유형</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {WORKSPACE_TYPE_OPTIONS.map((opt) => {
                      const selected = workspaceType === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelectWorkspaceType(opt.value)}
                          className={`text-left p-3 rounded-lg border transition-colors ${
                            selected
                              ? 'border-[#0F172A] bg-[#F1F0EC]'
                              : 'border-[#E5E4DF] bg-[#F7F7F5] hover:bg-[#F1F0EC]/60'
                          }`}
                        >
                          <p className="text-xs font-bold text-[#0F172A]">{opt.label}</p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">{opt.desc}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#334155]">{currentTypeOption.nameLabel}</label>
                  <input
                    type="text"
                    value={churchName}
                    onChange={(e) => setChurchName(e.target.value)}
                    placeholder={currentTypeOption.namePlaceholder}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] text-sm text-[#0F172A] outline-none focus:border-[#0F172A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#334155]">담당 부서 / 팀</label>
                    <input
                      type="text"
                      value={departmentName}
                      onChange={(e) => setDepartmentName(e.target.value)}
                      placeholder="예: 초등부, 청년부, 1교구"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] text-sm text-[#0F172A] outline-none focus:border-[#0F172A]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#334155]">소그룹 명칭</label>
                    <select
                      value={subGroupLabel}
                      onChange={(e) => setSubGroupLabel(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] text-sm text-[#0F172A] outline-none focus:border-[#0F172A]"
                    >
                      {SUB_GROUP_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 text-white text-sm font-medium transition-colors"
                >
                  {saving ? '워크스페이스 생성 중...' : '독립 워크스페이스 생성하기'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleJoinByCode} className="space-y-4">
                <div className="p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#0F172A] mt-0.5 shrink-0" />
                  <p className="text-xs text-[#475569] leading-relaxed">
                    담당 교역자나 부서 관리자에게 전달받은 8자리 초대 코드를 입력하면 교사·팀원 권한으로 즉시 합류합니다.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#334155]">초대 코드 (8자리)</label>
                  <input
                    type="text"
                    value={inviteCodeInput}
                    onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                    placeholder="예: A1B2C3D4"
                    maxLength={12}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] text-sm font-mono tracking-wider text-[#0F172A] uppercase outline-none focus:border-[#0F172A]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#334155]">담당 부서 / 반 (선택)</label>
                  <input
                    type="text"
                    value={joinDepartment}
                    onChange={(e) => setJoinDepartment(e.target.value)}
                    placeholder="예: 초등부 3반, 청년1팀"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] text-sm text-[#0F172A] outline-none focus:border-[#0F172A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 text-white text-sm font-medium transition-colors"
                >
                  {saving ? '초대 코드 확인 중...' : '초대 코드로 합류하기'}
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {/* Step 2: Excel Upload */}
      <section className={`bg-white border border-[#E5E4DF] rounded-xl p-6 space-y-4 ${!activeChurchId ? 'opacity-60' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#F1F0EC] border border-[#E5E4DF] text-[#0F172A] text-xs font-bold flex items-center justify-center">
              2
            </div>
            <h2 className="text-base font-bold text-[#0F172A]">명부 엑셀 일괄 등록</h2>
          </div>
          {importedCount > 0 && (
            <span className="text-xs font-semibold text-[#0F172A] bg-[#F1F0EC] px-2.5 py-1 rounded-md">
              {importedCount}명 반영됨
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          기존 교회·부서 엑셀 파일의 열을 매핑해 한 번에 업로드합니다. 동일 이름·연락처가 이미 있으면 중복 생성 없이 자동으로 업데이트됩니다.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!activeChurchId}
            onClick={() => setShowMapper(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] hover:bg-[#F1F0EC] disabled:opacity-40 text-xs font-semibold text-[#0F172A] transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>명부.xlsx 열 매핑 업로드</span>
          </button>

          {activeChurchId && (
            <button
              type="button"
              onClick={() => router.push('/church/dashboard')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors ml-auto"
            >
              <span>대시보드로 이동</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {showMapper && activeChurchId && (
        <ExcelMapperModal
          churchId={activeChurchId}
          subGroupLabel={activeChurch?.sub_group_label || subGroupLabel}
          onClose={() => setShowMapper(false)}
          onImported={(count) => setImportedCount((prev) => prev + count)}
        />
      )}
    </div>
  )
}
