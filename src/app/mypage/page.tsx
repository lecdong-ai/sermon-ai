'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'
import ActivityHeatmap from '@/components/mypage/ActivityHeatmap'
import { getCustomProjects } from '@/lib/advanced/customProjects'
import {
  Mail,
  LogOut,
  KeyRound,
  Sparkles,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Edit3,
  ArrowUpRight,
  Quote,
  Copy,
  Check,
  BookOpen,
  Wand2,
  Presentation,
  Calendar,
  Shield,
  Lightbulb,
  Activity,
  Heart,
  Music,
  Layers,
  Settings,
  FileText,
} from 'lucide-react'

interface Profile {
  id: string
  email: string
  name: string
  updated_at?: string
}

const DAILY_VERSES = [
  {
    verse: '너는 내게 부르짖으라. 내가 네게 응답하겠고 네가 보지 못하던 큰 일과 알지 못하던 비밀 일을 네게 보일 것이니라.',
    ref: '예레미야 33:3',
  },
  {
    verse: '여호와는 나의 목자시니 내게 부족함이 없으리로다.',
    ref: '시편 23:1',
  },
  {
    verse: '항상 기뻐하라 쉬지 말고 기도하라 범사에 감사하라.',
    ref: '데살로니가전서 5:16-18',
  },
  {
    verse: '너의 행사를 여호와께 맡기라 그러하면 네 모략이 성립하리라.',
    ref: '잠언 16:3',
  },
  {
    verse: '두려워하지 말라 내가 너와 함께 함이니라 놀라지 말라 나는 네 하나님이 됨이라.',
    ref: '이사야 41:10',
  },
  {
    verse: '오직 여호와를 바라는 자는 새 힘을 얻으리니 독수리가 날개치며 올라감 같을 것이요.',
    ref: '이사야 40:31',
  },
]

export default function MyPage() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [editingName, setEditingName] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [counts, setCounts] = useState<{
    projects: number
    inProgress: number
    notes: number
    completed: number
    archived: number
  }>({
    projects: 0,
    inProgress: 0,
    notes: 0,
    completed: 0,
    archived: 0,
  })
  const [activities, setActivities] = useState<string[]>([])
  const [copied, setCopied] = useState(false)

  const loadAll = useCallback(async () => {
    if (!user) return
    setProfileLoading(true)
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      const { data: p } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      if (p) {
        setProfile(p)
        setName(p.name || '')
      }

      const [sermonsRes, insightsRes, localProjects] = await Promise.all([
        fetch('/api/sermons').then((r) => r.json()).catch(() => ({ data: [] })),
        fetch('/api/insights').then((r) => r.json()).catch(() => ({ data: [] })),
        Promise.resolve(getCustomProjects()),
      ])
      const apiSermons: any[] = Array.isArray(sermonsRes?.data) ? sermonsRes.data : []
      const insightsList = Array.isArray(insightsRes?.data) ? insightsRes.data : []

      const byId = new Map<string, any>()
      for (const s of apiSermons) byId.set(s.id, s)
      for (const s of localProjects) byId.set(s.id, s)
      const sermonList = Array.from(byId.values())

      const completed = sermonList.filter((s: any) => s.status === 'completed').length
      const archived = sermonList.filter((s: any) => s.status === 'archived').length
      const inProgress = sermonList.filter((s: any) => !['completed', 'archived'].includes(s.status)).length
      setCounts({
        projects: sermonList.length,
        inProgress,
        notes: insightsList.length,
        completed,
        archived,
      })

      const acts: string[] = []
      for (const s of sermonList) {
        if (s.createdAt) acts.push(s.createdAt)
        if (s.updatedAt && s.updatedAt !== s.createdAt) acts.push(s.updatedAt)
      }
      for (const n of insightsList) {
        if (n.createdAt) acts.push(n.createdAt)
        if (n.updatedAt && n.updatedAt !== n.createdAt) acts.push(n.updatedAt)
      }
      setActivities(acts)
    } catch (e) {
      console.error('mypage load error:', e)
    } finally {
      setProfileLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?redirect=/mypage')
      return
    }
    if (user) loadAll()
  }, [user, loading, loadAll, router])

  const saveProfile = async () => {
    if (!user) return
    setSaving(true)
    setSaveMessage(null)
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      const { error } = await supabase.from('user_profiles').upsert({
        id: user.id,
        email: user.email,
        name: name.trim(),
        updated_at: new Date().toISOString(),
      })
      if (error) {
        setSaveMessage({ kind: 'error', text: `저장 실패: ${error.message}` })
      } else {
        setSaveMessage({ kind: 'success', text: '프로필 이름이 변경되었습니다.' })
        setEditingName(false)
        loadAll()
      }
    } catch (e: any) {
      setSaveMessage({ kind: 'error', text: `오류: ${e?.message || '네트워크 오류'}` })
    } finally {
      setSaving(false)
      setTimeout(() => setSaveMessage(null), 3000)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  const handleDeleteAccount = async () => {
    if (deleting) return
    if (!confirm('정말 탈퇴하시겠습니까?\n\n모든 사역 데이터가 삭제되며 복구할 수 없습니다.')) return
    if (!confirm('최종 확인: 정말 회원 탈퇴를 진행하시겠습니까?')) return
    setDeleting(true)
    try {
      const res = await fetch('/api/auth/delete', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        await signOut()
        router.push('/')
      } else {
        alert('탈퇴 처리 중 오류: ' + (data.error || '알 수 없는 오류'))
      }
    } catch (err: any) {
      alert('탈퇴 처리 중 오류: ' + (err?.message || '네트워크 오류'))
    } finally {
      setDeleting(false)
    }
  }

  const copyEmail = async () => {
    if (!user?.email) return
    try {
      await navigator.clipboard.writeText(user.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  if (loading || profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] bg-[#FAF8F4]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-[3px] border-[#E6E0D6] border-t-[#D97706] rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#7A8190] font-medium">나의 사역 정보를 불러오는 중입니다...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const metaName = typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : ''
  const displayName = profile?.name || metaName || user.email?.split('@')[0] || '사역자'
  const initial = displayName.slice(0, 1).toUpperCase()
  const joinDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })
    : ''
  const daysSinceJoin = user.created_at
    ? Math.max(1, Math.floor((Date.now() - new Date(user.created_at).getTime()) / 86400000))
    : 1

  const todayVerse = DAILY_VERSES[new Date().getDate() % DAILY_VERSES.length]

  const coreServices = [
    {
      href: '/advanced/projects',
      title: '설교 프로젝트',
      desc: '본문 연구부터 개요 작성, 대지 구성 및 완성형 설교 보관함',
      meta: `프로젝트 ${counts.projects}편`,
      cta: '열기',
      icon: BookOpen,
      accentBg: 'bg-[#EEF2FF]',
      accentText: 'text-[#3B5BDB]',
      accentBorder: 'border-[#C7D2FE]/60',
    },
    {
      href: '/workspace',
      title: '설교 워크스페이스',
      desc: '설교 원고를 요약·소그룹 나눔·카드뉴스·PPT·유튜브 대본으로 가공',
      meta: '6종 자동 가공',
      cta: '작업하기',
      icon: FileText,
      accentBg: 'bg-[#FFFBEB]',
      accentText: 'text-[#D97706]',
      accentBorder: 'border-[#FDE68A]/80',
    },
    {
      href: '/conti',
      title: '예배 찬양 콘티',
      desc: '주간 찬양 선곡, 송폼 구성 및 찬양팀 공유용 콘티 시트',
      meta: '노션 1초 복사 지원',
      cta: '열기',
      icon: Music,
      accentBg: 'bg-[#F0FDF4]',
      accentText: 'text-[#16A34A]',
      accentBorder: 'border-[#BBF7D0]/80',
    },
    {
      href: '/school/notice-writer',
      title: '스마트 공지문 작성기',
      desc: '상황과 부서별 맞춤 4가지 공지 시안 실시간 생성 및 복사',
      meta: 'SMS · 카톡 · 가정통신문',
      cta: '작성하기',
      icon: Wand2,
      accentBg: 'bg-[#F0FDF4]',
      accentText: 'text-[#16A34A]',
      accentBorder: 'border-[#BBF7D0]/80',
    },
    {
      href: '/school/pptx',
      title: 'PPT 스튜디오',
      desc: '예배 및 교육용 프레젠테이션 슬라이드 제작 및 다운로드',
      meta: '템플릿 무제한',
      cta: '제작하기',
      icon: Presentation,
      accentBg: 'bg-[#EEF2FF]',
      accentText: 'text-[#4F46E5]',
      accentBorder: 'border-[#C7D2FE]/60',
    },
    {
      href: '/school/events/manage',
      title: '교회학교 행사 관리',
      desc: '모바일 참가 신청 링크 생성, 출석 체크인 및 명단 관리',
      meta: '신청자 CSV 지원',
      cta: '관리하기',
      icon: Calendar,
      accentBg: 'bg-[#FFFBEB]',
      accentText: 'text-[#D97706]',
      accentBorder: 'border-[#FDE68A]/80',
    },
    {
      href: '/qt',
      title: '매일 큐티 아카이브',
      desc: '세대별(유치·초등·청소년) 큐티 나눔 자료 및 묵상 서재',
      meta: '매일 무료 묵상',
      cta: '묵상하기',
      icon: Heart,
      accentBg: 'bg-[#FFFBEB]',
      accentText: 'text-[#B45309]',
      accentBorder: 'border-[#FDE68A]/80',
    },
    {
      href: '/notion',
      title: '사역자 세컨드 브레인',
      desc: 'PARA 기반 노션 템플릿과 실시간으로 연동되는 전용 웹 스튜디오',
      meta: '비로그인·무료 연동',
      cta: '바로가기',
      icon: Layers,
      accentBg: 'bg-[#EEF2FF]',
      accentText: 'text-[#3B5BDB]',
      accentBorder: 'border-[#C7D2FE]/60',
    },
    {
      href: '/advanced/notes',
      title: '통찰 노트',
      desc: '묵상 아이디어, 성경 구절 스크랩 및 사역 메모 보관함',
      meta: `노트 ${counts.notes}개 저장됨`,
      cta: '열기',
      icon: Lightbulb,
      accentBg: 'bg-[#F3EFE8]',
      accentText: 'text-[#525866]',
      accentBorder: 'border-[#E6E0D6]',
    },
  ]

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1A1D24] font-sans pb-20">
      {/* ════════════════════════════════════════════
          1. PROFILE HERO BANNER (Warm Deep Study Card)
         ════════════════════════════════════════════ */}
      <section className="pt-8 pb-6 sm:pt-12 sm:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#0F1629] text-[#F8F6F1] rounded-3xl p-6 sm:p-8 md:p-10 shadow-elevated relative overflow-hidden">
            <div
              className="absolute -top-24 right-0 w-96 h-72 rounded-full pointer-events-none opacity-20"
              style={{ background: 'radial-gradient(circle, #D97706 0%, transparent 70%)' }}
            />

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              {/* Avatar & Identity */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 min-w-0 w-full md:w-auto">
                <div className="relative shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#1B2542] border border-white/15 flex items-center justify-center font-serif text-2xl sm:text-3xl font-semibold text-[#FDE68A]">
                    {initial}
                  </div>
                  <span
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#16A34A] border-2 border-[#0F1629] flex items-center justify-center text-[11px] text-white font-bold"
                    title="인증됨"
                  >
                    ✓
                  </span>
                </div>

                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#FDE68A] text-xs font-semibold">
                      인증 사역자
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16A34A]/20 border border-[#34D399]/30 text-[#86EFAC] text-xs font-semibold">
                      100% 영구 무료 멤버십
                    </span>
                  </div>

                  {editingName ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="이름을 입력해 주세요"
                        aria-label="프로필 이름"
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 border border-[#F5B942]/60 text-white text-base font-semibold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F5B942]/40"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={saveProfile}
                        disabled={saving}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-sm font-semibold transition-colors disabled:opacity-50"
                      >
                        {saving ? '저장 중...' : '저장'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingName(false)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-sm font-medium transition-colors"
                      >
                        취소
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F6F1] tracking-tight break-keep">
                        {displayName}
                      </h1>
                      <button
                        type="button"
                        onClick={() => setEditingName(true)}
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
                        title="이름 수정"
                        aria-label="이름 수정"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#CBD5E1]">
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-1.5 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10"
                      title="이메일 복사"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#F5B942]" />
                      <span className="truncate max-w-[220px] sm:max-w-none">{user.email}</span>
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>

                    {joinDate && (
                      <span className="text-[#94A3B8]">
                        {joinDate} 가입 · <strong className="text-[#F8F6F1]">{daysSinceJoin}일째</strong> 동행 중
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Primary Quick Actions */}
              <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0">
                <Link
                  href="/advanced"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm transition-colors break-keep"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>말씀 연구실 열기</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#F8F6F1] font-semibold text-sm border border-white/15 transition-colors break-keep"
                >
                  <BookOpen className="w-4 h-4 text-[#FDE68A]" />
                  <span>설교 대시보드</span>
                </Link>
              </div>
            </div>

            {saveMessage && (
              <div
                role="status"
                className={`mt-5 p-3.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
                  saveMessage.kind === 'error'
                    ? 'bg-red-500/20 text-red-200 border border-red-400/30'
                    : 'bg-[#16A34A]/20 text-[#BBF7D0] border border-[#4ADE80]/30'
                }`}
              >
                {saveMessage.kind === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{saveMessage.text}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          2. MINISTRY USAGE OVERVIEW
         ════════════════════════════════════════════ */}
      <section className="py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1A1D24] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#D97706]" />
              <span>사역 현황 요약</span>
            </h2>
            <span className="text-xs text-[#7A8190]">클라우드 실시간 동기화</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <div className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#E6E0D6] shadow-xs">
              <p className="text-xs font-semibold text-[#525866] mb-1.5">전체 설교</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-bold text-[#1A1D24]">{counts.projects}</span>
                <span className="text-xs text-[#7A8190]">편</span>
              </div>
            </div>

            <div className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#E6E0D6] shadow-xs">
              <p className="text-xs font-semibold text-[#B45309] mb-1.5">진행 중 설교</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-bold text-[#D97706]">{counts.inProgress}</span>
                <span className="text-xs text-[#7A8190]">편</span>
              </div>
            </div>

            <div className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#E6E0D6] shadow-xs">
              <p className="text-xs font-semibold text-[#15803D] mb-1.5">완료된 설교</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-bold text-[#16A34A]">{counts.completed}</span>
                <span className="text-xs text-[#7A8190]">편</span>
              </div>
            </div>

            <div className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#E6E0D6] shadow-xs">
              <p className="text-xs font-semibold text-[#3B5BDB] mb-1.5">통찰 노트</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-bold text-[#3B5BDB]">{counts.notes}</span>
                <span className="text-xs text-[#7A8190]">개</span>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-[#FFFFFF] rounded-2xl p-5 border border-[#E6E0D6] shadow-xs">
              <p className="text-xs font-semibold text-[#525866] mb-1.5">보관된 설교</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-bold text-[#525866]">{counts.archived}</span>
                <span className="text-xs text-[#7A8190]">편</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          3. CORE SERVICES 1-CLICK HUB
         ════════════════════════════════════════════ */}
      <section className="py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#1A1D24] break-keep">핵심 사역 도구 바로가기</h2>
              <p className="text-sm text-[#525866] break-keep">
                자주 쓰는 사역 공간으로 한 번에 이동하세요.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {coreServices.map((svc) => {
              const Icon = svc.icon
              return (
                <Link
                  key={svc.href}
                  href={svc.href}
                  className="bg-[#FFFFFF] hover:bg-[#FFFDF9] rounded-2xl p-6 border border-[#E6E0D6] hover:border-[#D97706]/50 shadow-xs hover:shadow-card-hover transition-all group flex flex-col justify-between"
                >
                  <div className="space-y-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl ${svc.accentBg} ${svc.accentText} border ${svc.accentBorder} flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#1A1D24] group-hover:text-[#D97706] transition-colors flex items-center justify-between gap-2 break-keep">
                        <span>{svc.title}</span>
                        <ChevronRight className="w-4 h-4 text-[#7A8190] group-hover:translate-x-0.5 group-hover:text-[#D97706] transition-all shrink-0" />
                      </h3>
                      <p className="text-sm text-[#525866] mt-1.5 leading-relaxed break-keep">
                        {svc.desc}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#F3EFE8] flex items-center justify-between text-xs">
                    <span className="text-[#7A8190] font-medium">{svc.meta}</span>
                    <span className="text-[#3B5BDB] font-semibold group-hover:underline">
                      {svc.cta} →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          4. ACTIVITY HEATMAP & DAILY VERSE
         ════════════════════════════════════════════ */}
      <section className="py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Heatmap in cohesive Deep Study container */}
            <div className="lg:col-span-8 flex flex-col space-y-3">
              <h2 className="text-sm font-bold text-[#1A1D24] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#16A34A]" />
                <span>사역 활동 기록</span>
              </h2>
              <div className="bg-[#0F1629] rounded-2xl p-2 border border-[#1E293B] shadow-xs flex-1 flex flex-col justify-center">
                <ActivityHeatmap activities={activities} title="나의 사역 발자취" />
              </div>
            </div>

            {/* Daily Verse Card */}
            <div className="lg:col-span-4 flex flex-col space-y-3">
              <h2 className="text-sm font-bold text-[#1A1D24] flex items-center gap-2">
                <Quote className="w-4 h-4 text-[#D97706]" />
                <span>오늘의 묵상 말씀</span>
              </h2>

              <div className="bg-[#FFFFFF] rounded-2xl p-6 sm:p-7 border border-[#E6E0D6] shadow-xs flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] flex items-center justify-center">
                    <Quote className="w-5 h-5" />
                  </div>
                  <p className="font-serif text-[15px] sm:text-base text-[#1A1D24] leading-relaxed break-keep">
                    &ldquo;{todayVerse.verse}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F3EFE8] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#B45309]">— {todayVerse.ref}</span>
                  <Link href="/qt" className="text-[#3B5BDB] font-semibold hover:underline">
                    오늘 큐티 보기 →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          5. SUPPORTER STATUS & ACCOUNT SETTINGS
         ════════════════════════════════════════════ */}
      <section className="py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h2 className="text-sm font-bold text-[#1A1D24] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#3B5BDB]" />
            <span>계정 정보 및 보안 설정</span>
          </h2>

          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E0D6] shadow-xs overflow-hidden divide-y divide-[#F3EFE8]">
            {/* Account & Supporter Status */}
            <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#7A8190]">계정 이메일</p>
                <p className="text-sm sm:text-base font-semibold text-[#1A1D24]">{user.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#F0FDF4] px-3 py-1.5 rounded-full border border-[#BBF7D0]">
                  영구 무료 목회자 멤버십
                </span>
                <Link
                  href="/support"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7] px-3.5 py-1.5 rounded-full border border-[#FDE68A] transition-colors"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>자발적 후원 안내</span>
                </Link>
              </div>
            </div>

            {/* Settings & Security Options */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Link
                href="/advanced/settings"
                className="flex items-center justify-between min-h-[64px] p-4 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] border border-[#E6E0D6] transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E6E0D6] text-[#525866] flex items-center justify-center shrink-0">
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1A1D24] group-hover:text-[#3B5BDB] transition-colors">
                      연구실 설정
                    </p>
                    <p className="text-xs text-[#7A8190]">데이터 및 환경 설정</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7A8190] shrink-0" />
              </Link>

              <Link
                href="/auth/reset-password"
                className="flex items-center justify-between min-h-[64px] p-4 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] border border-[#E6E0D6] transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#3B5BDB] flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1A1D24] group-hover:text-[#3B5BDB] transition-colors">
                      비밀번호 변경
                    </p>
                    <p className="text-xs text-[#7A8190]">재설정 링크 이메일 발송</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7A8190] shrink-0" />
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center justify-between min-h-[64px] p-4 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] border border-[#E6E0D6] transition-colors group text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0">
                    <LogOut className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1A1D24] group-hover:text-[#D97706] transition-colors">
                      안전 로그아웃
                    </p>
                    <p className="text-xs text-[#7A8190]">현재 세션 종료</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7A8190] shrink-0" />
              </button>
            </div>

            {/* Danger Zone */}
            <div className="px-6 py-4 bg-[#FAF8F4]/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-xs text-[#7A8190] break-keep">
                계정을 삭제하면 저장된 모든 설교·노트 데이터가 영구 삭제됩니다.
              </p>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50 shrink-0"
              >
                {deleting ? '처리 중...' : '회원 탈퇴'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
