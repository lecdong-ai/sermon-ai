'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Download,
  ArrowUpRight,
  Share2,
  Check,
  ArrowRight,
  Clock,
  Search,
  X,
} from 'lucide-react'

const OFFICIAL_MSB_NOTION_URL =
  'https://lava-child-76b.notion.site/Ministry-Second-Brain-PARA-faa57f770752494db4bf529eaf689998'

export interface NotionTemplateItem {
  id: string
  title: string
  subtitle: string
  description: string
  category: '통합 시스템' | '설교·묵상' | '교회학교' | '행정·미디어'
  status: 'published' | 'coming_soon'
  badge?: string
  icon: string
  features: string[]
  tags: string[]
  downloadUrl?: string
  webAppUrl?: string
  webAppLabel?: string
  stats?: {
    downloads?: string
    rating?: string
  }
  isFlagship?: boolean
}

const BUNKER_NOTION_TEMPLATES: NotionTemplateItem[] = [
  {
    id: 'ministry-second-brain',
    title: '사역자 세컨드 브레인 (Ministry Second Brain)',
    subtitle: 'PARA 시스템과 AI 사역 도구가 1:1로 결합된 올인원 마스터 워크스페이스',
    description:
      '설교 준비부터 부서 출석 통계, 주간 공지문 발송, 찬양 콘티까지 — 노션에 마우스 복사 한 번으로 서식 그대로 붙여넣는 전용 웹 도구와 노션 템플릿이 결합된 한국 교회 목회자·교사 전용 시스템입니다.',
    category: '통합 시스템',
    status: 'published',
    badge: 'BUNKER 플래그십 마스터',
    icon: '',
    features: [
      '노션 서식 100% 보존 리치 클립보드',
      '사역 기획실 & 설교 원고 연동',
      '교회학교 4대 부서 맞춤 공지문 작성기',
      '모바일 행사 접수 & 실시간 출석 체크',
    ],
    tags: ['PARA 시스템', '사역 도구', '설교 아카이브', '부서 공지문', '100% 무료'],
    downloadUrl: OFFICIAL_MSB_NOTION_URL,
    webAppUrl: '/notion',
    webAppLabel: '전용 웹사이트 바로가기',
    stats: {
      downloads: '1,250+',
      rating: '5.0',
    },
    isFlagship: true,
  },
  {
    id: 'sermon-expository-vault',
    title: '성경 66권 강해 설교 연구 & 주석 보관함',
    subtitle: '박영선·로이드존스·파이퍼 강해 모델 및 성경 권별 체계적 설교 아카이빙',
    description:
      '구약과 신약 66권 본문별, 절기별, 시리즈별로 지난 설교 원고와 아웃라인, 성경 주석을 체계적으로 분류하고 축적하는 강해 설교 전용 노션 템플릿입니다.',
    category: '설교·묵상',
    status: 'coming_soon',
    badge: '차기 제작 템플릿',
    icon: '',
    features: [
      '성경 66권 권별·장별 데이터베이스',
      '강해 모델(목회적·교리적·본문 중심) 아웃라인 서식',
      '설교 예화 및 헬라어·히브리어 원문 주석 태깅',
    ],
    tags: ['강해 설교', '성경 66권', '설교 아웃라인', '본문 주석', '원고 보관함'],
    webAppUrl: '/',
    webAppLabel: '설교 연구실 연동',
  },
  {
    id: 'church-school-care-hub',
    title: '교회학교 통합 운영 & 학생 심방 케어 노트',
    subtitle: '학생 1:1 기도제목, 분반 공과 피드백, 교사 업무분담 종합 대시보드',
    description:
      '매주 주일 출석률 자동 집계부터 학생별 상담·심방 일지, 분반 교사 회의록을 공유하고 기도제목을 동역하는 교회학교 전용 종합 관리 템플릿입니다.',
    category: '교회학교',
    status: 'coming_soon',
    badge: '차기 제작 템플릿',
    icon: '',
    features: [
      '주간 출석률 & 장기 결석자 자동 알림 뷰',
      '학생별 1:1 심방 케어 및 기도 응답 일지',
      '교사 주간 회의록 & 다음 주 안건 트래커',
    ],
    tags: ['교회학교', '출석 통계', '심방 케어', '교사 회의록', '학생 관리'],
    webAppUrl: '/school/notice-writer',
    webAppLabel: '부서 공지문 작성기 연동',
  },
  {
    id: 'worship-conti-master',
    title: '예배 찬양팀 주간 콘티 & 송폼 아카이브',
    subtitle: '절기별 찬양 선곡, 조옮김(Key), 악보 링크 및 팀원 주간 공유 시스템',
    description:
      '예배 주제와 본문에 맞는 찬양 곡을 데이터베이스화하고, 주간 콘티 시트와 송폼을 작성하여 찬양팀원들에게 1초 만에 공유하는 워십 미니스트리 템플릿입니다.',
    category: '행정·미디어',
    status: 'coming_soon',
    badge: '차기 제작 템플릿',
    icon: '',
    features: [
      '찬양 곡별 Key(조), 박자, 주제별 태그 검색',
      '주간 콘티 시트 에디터 & 송폼 가이드',
      '유튜브 음원 및 악보 클라우드 링크 보관함',
    ],
    tags: ['찬양 콘티', '예배 기획', '송폼 아카이브', '찬양팀 공유'],
    webAppUrl: '/conti',
    webAppLabel: '찬양 콘티 에디터 연동',
  },
]

type TemplateCategoryFilter = '전체' | NotionTemplateItem['category']

const CATEGORY_FILTERS: TemplateCategoryFilter[] = [
  '전체',
  '통합 시스템',
  '설교·묵상',
  '교회학교',
  '행정·미디어',
]

export default function QtTemplatesLoungePage() {
  const [templates] = useState<NotionTemplateItem[]>(BUNKER_NOTION_TEMPLATES)
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategoryFilter>('전체')
  const [searchQuery, setSearchQuery] = useState('')
  const [isCopiedLink, setIsCopiedLink] = useState(false)

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href)
        setIsCopiedLink(true)
        setTimeout(() => setIsCopiedLink(false), 2500)
      }
    } catch {}
  }

  const flagship = templates.find((t) => t.isFlagship) || templates[0]

  const filteredTemplates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return templates.filter((tpl) => {
      const catMatch = selectedCategory === '전체' || tpl.category === selectedCategory
      if (!catMatch) return false
      if (!query) return true
      return (
        tpl.title.toLowerCase().includes(query) ||
        tpl.subtitle.toLowerCase().includes(query) ||
        tpl.description.toLowerCase().includes(query) ||
        tpl.tags.some((t) => t.toLowerCase().includes(query))
      )
    })
  }, [templates, selectedCategory, searchQuery])

  return (
    <div id="main-content" className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      {/* ════════════════════════════════════════════
          1. EDITORIAL ARCHIVE HEADER
         ════════════════════════════════════════════ */}
      <section className="pt-12 pb-10 sm:pt-16 sm:pb-12 border-b border-[#E6E2D9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                NOTION TEMPLATES · 100% 영구 무료
              </p>

              <h1 className="font-editorial text-[1.9rem] sm:text-[2.45rem] font-medium tracking-[-0.025em] text-[#161614] leading-[1.28]">
                사역의 질서를 세우는
                <br className="hidden sm:inline" /> 공식 노션 템플릿 아카이브
              </h1>

              <p className="text-[15px] text-[#57534E] leading-[1.75]">
                Bunker 목양 연구소에서 직접 기획하고 현장에서 검증한 노션 템플릿입니다.
                별도의 회원가입이나 비용 없이 누구나 노션에 복제해 바로 사용하실 수 있습니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-sm font-medium transition-colors"
              >
                사역 스토어 보기
              </Link>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] text-sm font-medium transition-colors"
              >
                {isCopiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-[#2F483B]" />
                    <span>링크 복사됨</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 text-[#57534E]" />
                    <span>아카이브 공유</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          2. FLAGSHIP MASTER SPOTLIGHT (Warm Editorial Stone)
         ════════════════════════════════════════════ */}
      <section className="bg-white py-10 sm:py-12 border-b border-[#E6E2D9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                OFFICIAL FLAGSHIP 01
              </p>
              <h2 className="font-editorial text-xl sm:text-2xl font-medium text-[#161614] mt-0.5">
                대표 템플릿 · 사역자 세컨드 브레인
              </h2>
            </div>
            <span className="text-xs font-medium text-[#2F483B]">즉시 복제 가능 · 비로그인 이용</span>
          </div>

          <div className="rounded-md bg-[#F4F1EA] p-6 sm:p-9 border border-[#E6E2D9]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-medium text-[#57534E]">{flagship.badge}</p>
                <div className="space-y-2">
                  <h3 className="font-editorial text-[1.45rem] sm:text-[1.8rem] font-medium text-[#161614] leading-snug">
                    {flagship.title}
                  </h3>
                  <p className="text-[14.5px] text-[#57534E] leading-[1.75]">
                    {flagship.description}
                  </p>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-[13.5px] text-[#161614]">
                  {flagship.features.map((feat) => (
                    <li
                      key={feat}
                      className="bg-white border border-[#E6E2D9] px-3.5 py-2.5 rounded-md font-medium"
                    >
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 bg-white border border-[#E6E2D9] rounded-md p-6 space-y-4 shadow-[0_4px_16px_rgba(22,22,20,0.03)]">
                <div className="space-y-1.5">
                  <p className="text-[11.5px] font-medium tracking-[0.1em] uppercase text-[#8C877E]">
                    FREE DUPLICATION
                  </p>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    별도의 회원가입 없이 노션에 복제하고, 전용 웹 스튜디오와 함께 사역을 정리해 보세요.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <a
                    href={flagship.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-sm transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>노션 템플릿 무료 복제</span>
                    <ArrowUpRight className="w-4 h-4 opacity-80 shrink-0" />
                  </a>

                  {flagship.webAppUrl && (
                    <Link
                      href={flagship.webAppUrl}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#161614] font-medium text-sm border border-[#E6E2D9] transition-colors"
                    >
                      <span>{flagship.webAppLabel || '전용 웹사이트 바로가기'}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  )}
                </div>

                <p className="text-xs text-[#8C877E] text-center">
                  한국 교회를 섬기는 100% 영구 무료 배포 프로젝트입니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          3. FILTERABLE NOTION TEMPLATES CATALOG
         ════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              TEMPLATES LINEUP
            </p>
            <h2 className="font-editorial text-[1.6rem] sm:text-[2rem] font-medium text-[#161614]">
              노션 사역 템플릿 전체 라인업
            </h2>
            <p className="text-sm text-[#57534E]">
              현장 사역에 꼭 필요한 템플릿을 카테고리별로 살펴보고 연동 웹 도구도 함께 체험해 보세요.
            </p>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E6E2D9] pb-4">
            <div
              role="tablist"
              aria-label="템플릿 카테고리 필터"
              className="flex items-center gap-6 overflow-x-auto pb-1 -mb-1"
            >
              {CATEGORY_FILTERS.map((cat) => {
                const isActive = selectedCategory === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[44px] py-2 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                      isActive
                        ? 'border-[#161614] text-[#161614] font-semibold'
                        : 'border-transparent text-[#57534E] hover:text-[#161614]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C877E] pointer-events-none" />
              <input
                type="text"
                placeholder="템플릿 제목 또는 태그 검색..."
                aria-label="노션 템플릿 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-md bg-white border border-[#E6E2D9] text-sm text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#161614] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-[#8C877E] hover:text-[#161614] hover:bg-[#F4F1EA]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="bg-white rounded-md border border-[#E6E2D9] p-12 text-center space-y-3">
              <p className="font-editorial text-lg font-medium text-[#161614]">일치하는 템플릿이 없습니다.</p>
              <p className="text-sm text-[#57534E]">다른 검색어나 카테고리로 다시 찾아보세요.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체')
                  setSearchQuery('')
                }}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-md bg-[#161614] text-white text-sm font-medium"
              >
                전체 템플릿 보기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
              {filteredTemplates.map((tpl) => {
                const isAvailable = tpl.status === 'published'

                return (
                  <article
                    key={tpl.id}
                    className={`bg-white rounded-md p-6 sm:p-8 border flex flex-col justify-between ${
                      tpl.isFlagship ? 'border-[#161614]' : 'border-[#E6E2D9]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4 text-xs">
                        <span className="font-medium text-[#57534E]">{tpl.category}</span>
                        {isAvailable ? (
                          <span className="font-medium text-[#2F483B]">즉시 복제 가능</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#8C877E]">
                            <Clock className="w-3.5 h-3.5" />
                            <span>출시 예정</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-editorial text-[1.25rem] font-semibold text-[#161614] leading-snug mb-1.5">
                        {tpl.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[#57534E] mb-3">
                        {tpl.subtitle}
                      </p>
                      <p className="text-[14px] text-[#57534E] leading-[1.75] mb-5">
                        {tpl.description}
                      </p>

                      <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] mb-5 text-[13.5px] text-[#161614]">
                        {tpl.features.map((feat) => (
                          <li key={feat} className="py-2.5">
                            {feat}
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {tpl.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-medium text-[#57534E] bg-[#FAF9F6] border border-[#E6E2D9] px-2.5 py-0.5 rounded-sm"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E6E2D9] flex flex-col sm:flex-row gap-2.5">
                      {isAvailable && tpl.downloadUrl ? (
                        <>
                          <a
                            href={tpl.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-sm transition-colors"
                          >
                            <Download className="w-4 h-4 shrink-0" />
                            <span>노션 복제</span>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                          </a>
                          {tpl.webAppUrl && (
                            <Link
                              href={tpl.webAppUrl}
                              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] font-medium text-sm transition-colors"
                            >
                              <span>웹 도구 바로가기</span>
                            </Link>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#FAF9F6] text-[#8C877E] border border-[#E6E2D9] text-xs sm:text-sm font-medium">
                            <Clock className="w-4 h-4 shrink-0" />
                            <span>템플릿 제작 중</span>
                          </div>
                          {tpl.webAppUrl && (
                            <Link
                              href={tpl.webAppUrl}
                              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-white hover:bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] font-medium text-sm transition-colors"
                            >
                              <span>연동 웹 도구 체험</span>
                              <ArrowRight className="w-4 h-4 shrink-0" />
                            </Link>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          <div className="p-6 sm:p-8 rounded-md bg-white border border-[#E6E2D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-editorial text-lg font-medium text-[#161614]">
                현장에 꼭 필요한 사역 템플릿이 있으신가요?
              </h3>
              <p className="text-sm text-[#57534E]">
                목회자와 교사분들의 제안을 바탕으로 실무에 바로 쓰는 노션 템플릿을 꾸준히 추가하고 있습니다.
              </p>
            </div>
            <Link
              href="/notion"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-sm transition-colors shrink-0"
            >
              <span>세컨드 브레인 체험</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
