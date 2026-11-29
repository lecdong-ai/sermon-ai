'use client'

import { useState, useMemo, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useProjects } from '@/lib/school/project/useProjects'
import { PROJECT_STATUS_LABELS } from '@/lib/school/project/types'
import type { ProjectStatus, AdvancedProject } from '@/lib/school/project/types'
import {
  Plus,
  Flame,
  CheckCircle,
  BookOpen,
  FileText,
  Pen,
  Eye,
  Archive,
  Sparkles,
  Zap,
  BarChart2,
  Calendar,
  AlignLeft,
  Trash2,
  Loader2,
  RefreshCw,
  AlertTriangle,
  Lock,
} from 'lucide-react'
import { getStorageItem, setStorageItem } from '@/lib/school/storage'
import type { JohnManuscriptData } from '@/lib/school/project/johnManuscriptData'
import { useAuth } from '@/components/AuthProvider'
import { redirectToMainLogin } from '@/lib/school/auth-redirect'

const STATUS_COLORS: Record<ProjectStatus, { bg: string; text: string; border: string; dot: string }> = {
  research: { bg: 'bg-[#F4F1EA]', text: 'text-[#161614]', border: 'border-[#E6E2D9]', dot: 'bg-[#57534E]' },
  prepare: { bg: 'bg-[#FAF5EB]', text: 'text-[#854D0E]', border: 'border-[#E6D9B8]', dot: 'bg-[#B45309]' },
  writing: { bg: 'bg-[#F4F7F5]', text: 'text-[#2F483B]', border: 'border-[#C5D6CC]', dot: 'bg-[#2F483B]' },
  review: { bg: 'bg-[#F4F1EA]', text: 'text-[#161614]', border: 'border-[#D6D0C4]', dot: 'bg-[#161614]' },
  completed: { bg: 'bg-[#ECFDF5]', text: 'text-[#166534]', border: 'border-[#BBF7D0]', dot: 'bg-[#16A34A]' },
  archived: { bg: 'bg-[#F4F1EA]', text: 'text-[#8C877E]', border: 'border-[#E6E2D9]', dot: 'bg-[#8C877E]' },
}

const STATUS_FILTERS: { key: 'all' | ProjectStatus; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'research', label: '연구 중' },
  { key: 'prepare', label: '준비 중' },
  { key: 'writing', label: '작성 중' },
  { key: 'review', label: '검토 중' },
  { key: 'completed', label: '완료' },
]

const STATUS_ICONS: Record<ProjectStatus, any> = {
  research: BookOpen,
  prepare: AlignLeft,
  writing: Pen,
  review: Eye,
  completed: CheckCircle,
  archived: Archive,
}

const STATUS_PROGRESS: Record<ProjectStatus, number> = {
  research: 10,
  prepare: 35,
  writing: 65,
  review: 85,
  completed: 100,
  archived: 100,
}

function getFallbackProgress(project: AdvancedProject): number {
  return STATUS_PROGRESS[project.status]
}

function getClientProgress(project: AdvancedProject): number {
  try {
    const ms = getStorageItem<JohnManuscriptData | null>(`manuscript_${project.id}`, null)
    if (ms?.sections && ms.sections.length > 0) {
      const total = ms.sections.length
      const filled = ms.sections.filter((s) => s.content?.trim().length > 0).length
      if (total > 0) return Math.round((filled / total) * 100)
    }
  } catch {}
  return STATUS_PROGRESS[project.status]
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const c = STATUS_COLORS[status]
  const Icon = STATUS_ICONS[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[11px] font-medium border ${c.bg} ${c.text} ${c.border}`}>
      <Icon className="w-3 h-3" strokeWidth={2} />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  )
}

function ProjectCard({
  project,
  onClick,
  onDelete,
}: {
  project: AdvancedProject
  onClick: () => void
  onDelete?: () => void
}) {
  const [progress, setProgress] = useState(() => getFallbackProgress(project))
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  const c = STATUS_COLORS[project.status]

  useEffect(() => {
    setProgress(getClientProgress(project))
    setDaysLeft(Math.ceil((new Date(project.sermonDate).getTime() - Date.now()) / 86400000))
  }, [project])

  return (
    <div
      onClick={onClick}
      className="group relative rounded-md border border-[#E6E2D9] bg-white hover:border-[#161614]/40 transition-colors cursor-pointer overflow-hidden flex flex-col"
    >
      <div className={`h-0.5 w-full ${c.dot}`} />

      <div className="p-5 flex flex-col gap-4 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-editorial text-[16px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors leading-snug line-clamp-2">
              {project.title}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {project.passages && project.passages.length > 0 ? (
                project.passages.map((p, i) => (
                  <span
                    key={i}
                    className="text-[11.5px] font-medium text-[#2F483B] bg-[#F4F1EA] px-2 py-0.5 rounded-sm border border-[#E6E2D9]"
                  >
                    {p.passage}
                  </span>
                ))
              ) : (
                <span className="text-[11.5px] font-medium text-[#2F483B] bg-[#F4F1EA] px-2 py-0.5 rounded-sm border border-[#E6E2D9]">
                  {project.passage}
                </span>
              )}
              <span className="text-[11px] text-[#8C877E]">{project.sermonType}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete()
                }}
                className="opacity-70 sm:opacity-0 group-hover:opacity-100 w-8 h-8 rounded-md inline-flex items-center justify-center hover:bg-[#FEF2F2] text-[#8C877E] hover:text-[#991B1B] transition-all"
                title="프로젝트 삭제"
                aria-label="프로젝트 삭제"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <StatusBadge status={project.status} />
          </div>
        </div>

        {project.coreMessage ? (
          <p className="text-[13px] text-[#57534E] line-clamp-2 leading-relaxed">
            {project.coreMessage}
          </p>
        ) : (
          <p className="text-[12.5px] text-[#8C877E] italic">핵심 메시지가 아직 없습니다.</p>
        )}

        {project.themeNames.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.themeNames.map((t) => (
              <span
                key={t}
                className="text-[10.5px] px-2 py-0.5 rounded-sm bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9]"
              >
                #{t}
              </span>
            ))}
            {project.tagNames.slice(0, 2).map((t) => (
              <span
                key={t}
                className="text-[10.5px] px-2 py-0.5 rounded-sm bg-[#FAF9F6] text-[#8C877E] border border-[#E6E2D9]"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-[#8C877E] uppercase tracking-wider">작성 진행도</span>
            <span className="font-medium text-[#161614]">{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#F4F1EA] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2F483B] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-[11.5px] text-[#8C877E] pt-3 mt-auto border-t border-[#E6E2D9]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {project.sermonDate}
            </span>
            {daysLeft !== null && daysLeft > 0 && daysLeft < 30 && (
              <span className={`flex items-center gap-1 font-medium ${daysLeft <= 7 ? 'text-[#991B1B]' : 'text-[#854D0E]'}`}>
                <Flame className="w-3.5 h-3.5" />
                D-{daysLeft}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {project.wordCount > 0 && (
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                {project.wordCount.toLocaleString()}자
              </span>
            )}
            <span className="px-1.5 py-0.5 bg-[#FAF9F6] text-[#57534E] rounded-sm text-[10.5px] border border-[#E6E2D9]">
              v{project.version}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function ArchivedProjectCard({
  project,
  onOpen,
  onUnarchive,
  onDelete,
}: {
  project: AdvancedProject
  onOpen: () => void
  onUnarchive: () => void
  onDelete?: () => void
}) {
  return (
    <div className="group relative rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:border-[#161614]/30 transition-colors cursor-pointer overflow-hidden flex flex-col">
      <div className="h-0.5 w-full bg-[#8C877E]" />
      <div className="p-5 flex flex-col gap-4 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0" onClick={onOpen}>
            <h3 className="font-editorial text-[16px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors leading-snug line-clamp-2">
              {project.title}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[11.5px] font-medium text-[#57534E] bg-white px-2 py-0.5 rounded-sm border border-[#E6E2D9]">
                {project.passage}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete()
                }}
                className="opacity-70 sm:opacity-0 group-hover:opacity-100 w-8 h-8 rounded-md inline-flex items-center justify-center hover:bg-[#FEF2F2] text-[#8C877E] hover:text-[#991B1B] transition-all"
                title="프로젝트 삭제"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-medium border bg-white text-[#57534E] border-[#E6E2D9]">
              <Archive className="w-3 h-3" />
              보관됨
            </span>
          </div>
        </div>
        <p className="text-[12.5px] text-[#8C877E] italic">이 프로젝트는 보관되었습니다.</p>
        <div className="flex gap-2 mt-auto pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onUnarchive()
            }}
            className="flex-1 min-h-[40px] text-[12.5px] font-medium bg-white hover:bg-[#F4F1EA] text-[#161614] py-2 rounded-md transition-colors border border-[#E6E2D9]"
          >
            보관 해제
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="flex-1 min-h-[40px] text-[12.5px] font-medium bg-[#161614] hover:bg-[#2C2C28] text-white py-2 rounded-md transition-colors"
          >
            열기
          </button>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string
  value: string | number
  sub?: string
  icon: any
}) {
  return (
    <div className="rounded-md border border-[#E6E2D9] bg-white p-4 sm:p-5 flex flex-col justify-between min-h-[104px]">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#8C877E]">{label}</span>
        <Icon className="w-4 h-4 text-[#57534E]" strokeWidth={1.75} />
      </div>
      <div className="mt-2">
        <span className="font-editorial text-2xl font-semibold text-[#161614]">{value}</span>
        {sub && <span className="text-[12px] text-[#57534E] ml-1.5">{sub}</span>}
      </div>
    </div>
  )
}

function ProjectsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchQuery = searchParams?.get('search') || ''
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all')
  const { isLoggedIn, loading: authLoading } = useAuth()
  const { projects, stats, loading, error, deleteProject, refetch } = useProjects()
  const visibleProjects = projects

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      redirectToMainLogin('/school/projects')
    }
  }, [authLoading, isLoggedIn])

  useEffect(() => {
    if (error === '로그인이 필요합니다.' && !isLoggedIn) {
      redirectToMainLogin('/school/projects')
    }
  }, [error, isLoggedIn])

  const handleDelete = async (id: string) => {
    if (!confirm('정말 이 프로젝트를 삭제하시겠습니까?')) return
    await deleteProject(id)
  }

  const filtered = useMemo(() => {
    let list = visibleProjects
    if (statusFilter !== 'all') {
      list = list.filter((p) => p.status === statusFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.passage.toLowerCase().includes(q) ||
          p.passages?.some((pg) => pg.passage.toLowerCase().includes(q)) ||
          p.coreMessage.toLowerCase().includes(q) ||
          p.sermonType.toLowerCase().includes(q)
      )
    }
    return list
  }, [visibleProjects, searchQuery, statusFilter])

  const inProgress = filtered.filter((p) => !['completed', 'archived'].includes(p.status))
  const done = filtered.filter((p) => p.status === 'completed')
  const archived = filtered.filter((p) => p.status === 'archived')

  const handleUnarchive = async (id: string) => {
    try {
      const custom = getStorageItem<AdvancedProject[]>('custom_projects', [])
      const idx = custom.findIndex((p) => p.id === id)
      if (idx !== -1) {
        custom[idx] = { ...custom[idx], status: 'research', updatedAt: new Date().toISOString() }
        setStorageItem('custom_projects', custom)
      }
      try {
        await fetch(`/school/api/sermons/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'research' }),
        })
      } catch {}
      refetch()
    } catch (e) {
      console.error('보관 해제 실패:', e)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-[#161614] animate-spin" />
          <p className="text-[13px] text-[#57534E] font-medium">프로젝트 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    const isAuthError = error === '로그인이 필요합니다.'
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] flex items-center justify-center px-5">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8 max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center mx-auto">
            {isAuthError ? (
              <Lock className="w-6 h-6 text-[#161614]" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-[#991B1B]" />
            )}
          </div>
          <p className="font-editorial text-[1.15rem] font-semibold text-[#161614]">
            {isAuthError ? '설교 프로젝트를 사용하려면 로그인이 필요합니다' : '프로젝트를 불러오지 못했습니다'}
          </p>
          <p className="text-[13.5px] text-[#57534E]">
            {isAuthError
              ? '로그인하시면 설교 프로젝트를 저장하고 관리할 수 있습니다.'
              : '잠시 후 다시 시도해주세요.'}
          </p>
          {isAuthError ? (
            <button
              type="button"
              onClick={() => redirectToMainLogin('/school/projects')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>로그인하기</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>다시 시도</span>
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] pb-16 break-keep">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6">
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              SERMON PROJECTS
            </p>
            <h1 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
              {searchQuery ? `"${searchQuery}" 검색 결과` : '설교 프로젝트'}
            </h1>
            <p className="text-[14px] text-[#57534E]">
              {searchQuery
                ? `${filtered.length}개의 프로젝트가 검색되었습니다`
                : '진행 중인 설교 원고와 완료된 사역 자료를 차분하게 관리하세요'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refetch}
              className="w-11 h-11 rounded-md bg-white hover:bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] hover:text-[#161614] inline-flex items-center justify-center transition-colors"
              title="새로고침"
              aria-label="새로고침"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => router.push('/school/projects/new')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>새 프로젝트</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        {!searchQuery && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <StatCard label="전체" value={stats.totalProjects} sub="편" icon={BarChart2} />
            <StatCard label="진행 중" value={stats.inProgress} sub="편" icon={Zap} />
            <StatCard label="완료" value={stats.completed} sub="편" icon={CheckCircle} />
            <StatCard label="보관됨" value={stats.archived} sub="편" icon={Archive} />
            <StatCard label="누적 분량" value={(stats.totalWords / 10000).toFixed(1)} sub="만 자" icon={FileText} />
          </div>
        )}

        {/* Filter Tabs */}
        {!searchQuery && (
          <div className="flex items-center gap-4 sm:gap-6 border-b border-[#E6E2D9] overflow-x-auto">
            {STATUS_FILTERS.map((f) => {
              const isActive = statusFilter === f.key
              const count =
                f.key === 'all'
                  ? visibleProjects.length
                  : visibleProjects.filter((p) => p.status === f.key).length
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setStatusFilter(f.key)}
                  className={`min-h-[44px] py-2.5 flex items-center gap-2 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#161614] text-[#161614] font-medium'
                      : 'border-transparent text-[#57534E] hover:text-[#161614]'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="text-[11.5px] px-1.5 py-0.5 rounded-sm bg-[#F4F1EA] text-[#57534E]">
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* List */}
        {filtered.length === 0 ? (
          <div className="rounded-md border border-[#E6E2D9] bg-white p-12 sm:p-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6 text-[#57534E]" />
            </div>
            <p className="font-editorial text-[1.15rem] font-medium text-[#161614]">
              {searchQuery
                ? `"${searchQuery}"에 대한 결과가 없습니다`
                : statusFilter !== 'all'
                ? `'${STATUS_FILTERS.find((f) => f.key === statusFilter)?.label}' 상태의 프로젝트가 없습니다`
                : '아직 설교 프로젝트가 없습니다'}
            </p>
            <p className="text-[13.5px] text-[#57534E]">
              새 프로젝트를 시작하여 성경 본문 연구부터 설교 원고 작성까지 차근차근 준비해 보세요.
            </p>
            <button
              type="button"
              onClick={() => router.push('/school/projects/new')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>첫 프로젝트 시작하기</span>
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {inProgress.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614]">
                  진행 중인 프로젝트 ({inProgress.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {inProgress.map((p) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onClick={() => router.push(`/school/projects/${p.id}`)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {done.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-editorial text-[1.1rem] font-semibold text-[#161614]">
                  완료된 프로젝트 ({done.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {done.map((p) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onClick={() => router.push(`/school/projects/${p.id}`)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {archived.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-editorial text-[1.1rem] font-semibold text-[#57534E]">
                  보관된 프로젝트 ({archived.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {archived.map((p) => (
                    <ArchivedProjectCard
                      key={p.id}
                      project={p}
                      onOpen={() => router.push(`/school/projects/${p.id}`)}
                      onUnarchive={() => handleUnarchive(p.id)}
                      onDelete={() => handleDelete(p.id)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Quick Action Banner */}
        {!searchQuery && (
          <div className="rounded-md border border-[#E6E2D9] bg-[#F4F1EA] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
                SERMON ASSISTANT
              </p>
              <h3 className="font-editorial text-[1.2rem] font-semibold text-[#161614]">
                다음 주일 설교, 본문 연구부터 차분하게 시작하세요
              </h3>
              <p className="text-[13.5px] text-[#57534E]">
                본문을 입력하면 제목 추천, 대지 초안, 원고 정리까지 한 흐름으로 돕습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push('/school/projects/new')}
              className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>새 프로젝트 시작</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-7 h-7 text-[#161614] animate-spin" />
            <p className="text-[13px] text-[#57534E] font-medium">프로젝트 로딩 중...</p>
          </div>
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  )
}
