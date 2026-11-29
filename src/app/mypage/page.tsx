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
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Edit3,
  ArrowUpRight,
  Copy,
  Check,
  Settings,
  ArrowRight,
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
      <div className="flex items-center justify-center min-h-[70vh] bg-[#FAF9F6] text-[#161614]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#E6E2D9] border-t-[#161614] rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#57534E]">나의 사역 정보를 불러오는 중입니다...</p>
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
      index: '01',
      href: '/advanced/projects',
      title: '설교 프로젝트',
      desc: '본문 연구부터 개요 작성, 대지 구성 및 완성형 설교 보관함',
      meta: `프로젝트 ${counts.projects}편`,
      cta: '열기',
    },
    {
      index: '02',
      href: '/workspace',
      title: '설교 워크스페이스',
      desc: '설교 원고를 요약·소그룹 나눔·카드뉴스·PPT·유튜브 대본으로 가공',
      meta: '6종 자동 가공',
      cta: '작업하기',
    },
    {
      index: '03',
      href: '/conti',
      title: '예배 찬양 콘티',
      desc: '주간 찬양 선곡, 송폼 구성 및 찬양팀 공유용 콘티 시트',
      meta: '노션 1초 복사 지원',
      cta: '열기',
    },
    {
      index: '04',
      href: '/school/notice-writer',
      title: '스마트 공지문 작성기',
      desc: '상황과 부서별 맞춤 4가지 공지 시안 실시간 생성 및 복사',
      meta: 'SMS · 카톡 · 가정통신문',
      cta: '작성하기',
    },
    {
      index: '05',
      href: '/school/pptx',
      title: 'PPT 스튜디오',
      desc: '예배 및 교육용 프레젠테이션 슬라이드 제작 및 다운로드',
      meta: '템플릿 무제한',
      cta: '제작하기',
    },
    {
      index: '06',
      href: '/school/events/manage',
      title: '교회학교 행사 관리',
      desc: '모바일 참가 신청 링크 생성, 출석 체크인 및 명단 관리',
      meta: '신청자 CSV 지원',
      cta: '관리하기',
    },
    {
      index: '07',
      href: '/qt',
      title: '매일 큐티 아카이브',
      desc: '세대별(유치·초등·청소년) 큐티 나눔 자료 및 묵상 서재',
      meta: '매일 무료 묵상',
      cta: '묵상하기',
    },
    {
      index: '08',
      href: '/notion',
      title: '사역자 세컨드 브레인',
      desc: 'PARA 기반 노션 템플릿과 실시간으로 연동되는 전용 웹 스튜디오',
      meta: '비로그인·무료 연동',
      cta: '바로가기',
    },
    {
      index: '09',
      href: '/advanced/notes',
      title: '통찰 노트',
      desc: '묵상 아이디어, 성경 구절 스크랩 및 사역 메모 보관함',
      meta: `노트 ${counts.notes}개 저장됨`,
      cta: '열기',
    },
  ]

  const metrics = [
    { label: '전체 설교', value: counts.projects, unit: '편', accent: false },
    { label: '진행 중 설교', value: counts.inProgress, unit: '편', accent: false },
    { label: '완료된 설교', value: counts.completed, unit: '편', accent: true },
    { label: '통찰 노트', value: counts.notes, unit: '개', accent: false },
    { label: '보관된 설교', value: counts.archived, unit: '편', accent: false },
  ]

  return (
    <div id="main-content" className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep pb-20">
      {/* ════════════════════════════════════════════
          1. EDITORIAL STONE PROFILE HEADER
         ════════════════════════════════════════════ */}
      <section className="bg-[#F4F1EA] border-b border-[#E6E2D9] py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 min-w-0 flex-1">
              {/* Paper Monogram */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md bg-white border border-[#E6E2D9] flex items-center justify-center font-editorial text-2xl sm:text-3xl font-medium text-[#161614] shrink-0">
                {initial}
              </div>

              <div className="space-y-2.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] font-medium tracking-[0.1em] uppercase">
                  <span className="text-[#8C877E]">PASTORAL ACCOUNT</span>
                  <span className="text-[#E6E2D9]" aria-hidden="true">·</span>
                  <span className="text-[#2F483B]">인증 사역자 · 영구 무료 멤버십</span>
                </div>

                {editingName ? (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="이름을 입력해 주세요"
                      aria-label="프로필 이름"
                      className="min-h-[44px] px-3.5 py-2 rounded-md bg-white border border-[#161614] text-[#161614] text-[15px] font-medium placeholder:text-[#8C877E] focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={saveProfile}
                      disabled={saving}
                      className="min-h-[44px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {saving ? '저장 중...' : '저장'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingName(false)}
                      className="min-h-[44px] px-3.5 py-2 rounded-md bg-white border border-[#E6E2D9] hover:bg-[#FAF9F6] text-[#57534E] text-sm font-medium transition-colors"
                    >
                      취소
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <h1 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] leading-[1.25] text-[#161614]">
                      {displayName}
                    </h1>
                    <button
                      type="button"
                      onClick={() => setEditingName(true)}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md bg-white border border-[#E6E2D9] hover:border-[#161614] text-[#57534E] hover:text-[#161614] transition-colors"
                      title="이름 수정"
                      aria-label="이름 수정"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#57534E]">
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF9F6] px-3 py-1.5 rounded-md border border-[#E6E2D9] hover:border-[#CFC9BD] text-[#161614] transition-colors min-h-[36px]"
                    title="이메일 복사"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#8C877E]" />
                    <span className="truncate max-w-[220px] sm:max-w-none">{user.email}</span>
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[#2F483B]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#8C877E]" />
                    )}
                  </button>

                  {joinDate && (
                    <span className="text-[#57534E]">
                      {joinDate} 가입 · <strong className="font-semibold text-[#161614]">{daysSinceJoin}일째</strong> 동행 중
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap sm:flex-nowrap md:flex-col lg:flex-row gap-2.5 shrink-0">
              <Link
                href="/advanced"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-[14px] transition-colors"
              >
                <span>말씀 연구실 열기</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-white hover:bg-[#FAF9F6] text-[#161614] font-medium text-[14px] border border-[#E6E2D9] transition-colors"
              >
                <span>설교 대시보드</span>
              </Link>
            </div>
          </div>

          {saveMessage && (
            <div
              role="status"
              className={`mt-6 px-4 py-3 rounded-md text-[13.5px] font-medium flex items-center gap-2 border ${
                saveMessage.kind === 'error'
                  ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                  : 'bg-white text-[#2F483B] border-[#E6E2D9]'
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
      </section>

      {/* ════════════════════════════════════════════
          2. 5-COLUMN HAIRLINE METRIC STRIP
         ════════════════════════════════════════════ */}
      <section className="bg-white border-b border-[#E6E2D9] py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              MINISTRY OVERVIEW · 사역 현황 요약
            </p>
            <span className="text-xs text-[#8C877E]">클라우드 실시간 동기화</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-y border-[#E6E2D9] divide-y sm:divide-y-0 lg:divide-x divide-[#E6E2D9]">
            {metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={`py-5 sm:py-6 lg:px-6 lg:first:pl-0 lg:last:pr-0 ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <p className="text-[12.5px] font-medium text-[#57534E]">{metric.label}</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span
                    className={`font-editorial text-[1.9rem] sm:text-[2.25rem] font-medium leading-none tracking-[-0.02em] ${
                      metric.accent ? 'text-[#2F483B]' : 'text-[#161614]'
                    }`}
                  >
                    {metric.value}
                  </span>
                  <span className="text-[13px] text-[#8C877E]">{metric.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          3. ARCHITECTURAL 2-COLUMN SERVICE DIRECTORY
         ════════════════════════════════════════════ */}
      <section className="py-14 sm:py-16 border-b border-[#E6E2D9]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                MINISTRY DIRECTORY
              </p>
              <h2 className="font-editorial text-[1.55rem] sm:text-[1.9rem] font-medium tracking-[-0.02em] text-[#161614]">
                핵심 사역 도구 바로가기
              </h2>
            </div>
            <p className="text-[14.5px] text-[#57534E]">
              자주 쓰는 사역 공간으로 한 번에 이동하세요.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-b border-[#E6E2D9]">
            {coreServices.map((svc) => (
              <Link
                key={svc.href}
                href={svc.href}
                className="group border-t border-[#E6E2D9] py-7 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-editorial text-[14px] text-[#8C877E]">{svc.index}</span>
                    <span className="text-[12px] text-[#57534E]">{svc.meta}</span>
                  </div>

                  <h3 className="font-editorial text-[1.2rem] font-semibold tracking-[-0.015em] text-[#161614] group-hover:text-[#2F483B] transition-colors flex items-center justify-between gap-2">
                    <span>{svc.title}</span>
                    <ArrowRight className="w-4 h-4 text-[#8C877E] group-hover:text-[#2F483B] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </h3>

                  <p className="text-[14px] text-[#57534E] leading-[1.7]">
                    {svc.desc}
                  </p>
                </div>

                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#161614] group-hover:text-[#2F483B] underline underline-offset-4 decoration-[#E6E2D9] group-hover:decoration-[#2F483B] transition-colors">
                    {svc.cta}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          4. FRAMED ACTIVITY HEATMAP & DAILY VERSE BLOCKQUOTE
         ════════════════════════════════════════════ */}
      <section className="bg-white py-14 sm:py-16 border-b border-[#E6E2D9]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Heatmap in Charcoal Ink Editorial Frame */}
            <div className="lg:col-span-8 flex flex-col space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                  ACTIVITY LOG
                </p>
                <span className="text-xs text-[#57534E]">사역 활동 기록</span>
              </div>
              <div className="bg-[#161614] rounded-md p-2 border border-[#161614] flex-1 flex flex-col justify-center">
                <ActivityHeatmap activities={activities} title="나의 사역 발자취" />
              </div>
            </div>

            {/* Daily Verse Blockquote */}
            <div className="lg:col-span-4 flex flex-col space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                  DAILY SCRIPTURE
                </p>
                <span className="text-xs text-[#57534E]">오늘의 묵상 말씀</span>
              </div>

              <blockquote className="bg-[#F4F1EA] rounded-md p-6 sm:p-8 border border-[#E6E2D9] flex-1 flex flex-col justify-between space-y-6">
                <p className="font-editorial text-[1.05rem] sm:text-[1.15rem] text-[#161614] leading-[1.78]">
                  &ldquo;{todayVerse.verse}&rdquo;
                </p>

                <footer className="pt-4 border-t border-[#E6E2D9] flex items-center justify-between gap-3 text-[13px]">
                  <cite className="not-italic font-medium text-[#2F483B]">— {todayVerse.ref}</cite>
                  <Link
                    href="/qt"
                    className="font-medium text-[#161614] hover:text-[#2F483B] underline underline-offset-4 decoration-[#CFC9BD] hover:decoration-[#2F483B] transition-colors"
                  >
                    오늘 큐티 보기 →
                  </Link>
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          5. ACCOUNT & SECURITY SETTINGS
         ════════════════════════════════════════════ */}
      <section className="py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-5">
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              ACCOUNT &amp; SECURITY
            </p>
            <h2 className="font-editorial text-[1.4rem] sm:text-[1.6rem] font-medium text-[#161614]">
              계정 정보 및 보안 설정
            </h2>
          </div>

          <div className="bg-white rounded-md border border-[#E6E2D9] overflow-hidden divide-y divide-[#E6E2D9]">
            {/* Account & Supporter Status */}
            <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#8C877E]">계정 이메일</p>
                <p className="text-[15px] font-medium text-[#161614]">{user.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center text-xs font-medium text-[#2F483B] bg-[#F4F1EA] px-3 py-1.5 rounded-md border border-[#E6E2D9]">
                  영구 무료 목회자 멤버십
                </span>
                <Link
                  href="/support"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#161614] bg-white hover:bg-[#F4F1EA] px-3.5 py-1.5 rounded-md border border-[#E6E2D9] transition-colors"
                >
                  <span>자발적 후원 안내</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#57534E]" />
                </Link>
              </div>
            </div>

            {/* Settings & Security Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E2D9]">
              <Link
                href="/advanced/settings"
                className="flex items-center justify-between min-h-[72px] p-5 sm:p-6 hover:bg-[#FAF9F6] transition-colors group"
              >
                <div className="flex items-center gap-3.5">
                  <Settings className="w-4 h-4 text-[#57534E] group-hover:text-[#161614] shrink-0" />
                  <div>
                    <p className="text-[14.5px] font-medium text-[#161614] group-hover:text-[#2F483B] transition-colors">
                      연구실 설정
                    </p>
                    <p className="text-xs text-[#8C877E] mt-0.5">데이터 및 환경 설정</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8C877E] shrink-0" />
              </Link>

              <Link
                href="/auth/reset-password"
                className="flex items-center justify-between min-h-[72px] p-5 sm:p-6 hover:bg-[#FAF9F6] transition-colors group"
              >
                <div className="flex items-center gap-3.5">
                  <KeyRound className="w-4 h-4 text-[#57534E] group-hover:text-[#161614] shrink-0" />
                  <div>
                    <p className="text-[14.5px] font-medium text-[#161614] group-hover:text-[#2F483B] transition-colors">
                      비밀번호 변경
                    </p>
                    <p className="text-xs text-[#8C877E] mt-0.5">재설정 링크 이메일 발송</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8C877E] shrink-0" />
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center justify-between min-h-[72px] p-5 sm:p-6 hover:bg-[#FAF9F6] transition-colors group text-left"
              >
                <div className="flex items-center gap-3.5">
                  <LogOut className="w-4 h-4 text-[#57534E] group-hover:text-[#161614] shrink-0" />
                  <div>
                    <p className="text-[14.5px] font-medium text-[#161614] group-hover:text-[#2F483B] transition-colors">
                      안전 로그아웃
                    </p>
                    <p className="text-xs text-[#8C877E] mt-0.5">현재 세션 종료</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8C877E] shrink-0" />
              </button>
            </div>

            {/* Danger Zone */}
            <div className="px-6 py-4 bg-[#FAF9F6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-xs text-[#57534E]">
                계정을 삭제하면 저장된 모든 설교·노트 데이터가 영구 삭제됩니다.
              </p>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="min-h-[40px] px-4 py-2 rounded-md text-xs font-medium text-[#991B1B] bg-white hover:bg-[#FEF2F2] border border-[#FECACA] transition-colors disabled:opacity-50 shrink-0"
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
