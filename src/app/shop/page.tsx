'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  ShoppingBag,
  ArrowRight,
  Coffee,
  Apple,
  Sparkles,
  Store,
  Heart,
  HandHeart,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ClipboardList,
  ExternalLink,
  Package,
  BookOpen,
  Search,
  X,
  Layers,
  CheckCircle2,
} from 'lucide-react'

const PREP_GUIDE_BLOG_URL = 'https://blog.naver.com/heebee'

type CatalogCategory = '전체' | '디지털 플래너' | '선물·다과' | '사역 준비 가이드'

interface StoreItem {
  id: string
  category: Exclude<CatalogCategory, '전체' | '사역 준비 가이드'>
  name: string
  subtitle: string
  description: string
  image: string
  alt: string
  tags: string[]
  href: string
  ctaLabel: string
  icon: typeof Sparkles
}

interface PrepGuideItem {
  id: string
  category: '사역 준비 가이드'
  title: string
  description: string
  tags: string[]
  primaryHref?: string
  primaryLabel?: string
  blogLabel: string
  icon: typeof Package
}

const PARTNER_STORES: StoreItem[] = [
  {
    id: 'bunker-diary',
    category: '디지털 플래너',
    name: '벙커 목양',
    subtitle: '굿노트 말씀 다이어리 & QT 플래너',
    description:
      '말씀과 일상을 하나로 잇다. 17개월 올인원 하이퍼링크, 365 성경 통독, SOAP 묵상 서식 등 크리스천의 영적 루틴을 돕는 디지털 플래너 전문 숍입니다.',
    image: '/main.jpg',
    alt: '벙커 목양 굿노트 말씀 다이어리 & 디지털 플래너',
    tags: ['굿노트 다이어리', '하이퍼링크 QT', '성경 통독 365', 'SOAP 묵상'],
    href: 'https://smartstore.naver.com/homeggmi',
    ctaLabel: '스마트스토어 바로가기',
    icon: Sparkles,
  },
  {
    id: 'geochang-bunker',
    category: '선물·다과',
    name: '거창한벙커',
    subtitle: '레터링 수제 캔커피',
    description:
      '감사와 응원의 메시지를 레터링으로 담아 선물하는 수제 캔커피 스토어입니다. 하나하나 수작업으로 제작되어 마음이 그대로 전해집니다.',
    image: '/can.jpg',
    alt: '거창한벙커 수제 레터링 캔커피',
    tags: ['교사 감사', '수련회 기념', '행사 선물', '절기 선물'],
    href: 'https://smartstore.naver.com/geochangbunker/products/4551068056',
    ctaLabel: '스마트스토어 바로가기',
    icon: Coffee,
  },
  {
    id: 'fresh-nature',
    category: '선물·다과',
    name: '프레시 네이쳐',
    subtitle: '신선한 제철 과일 전문',
    description:
      '국내산 제철 과일부터 엄선된 수입 과일까지 합리적인 가격에 만나보세요. 교회 모임과 행사를 신선한 과일로 풍성하게 채워보세요.',
    image: '/fluit.png',
    alt: '프레시 네이쳐 신선한 과일',
    tags: ['친교 간식', '행사 다과', '선물용', '수련회'],
    href: 'https://smartstore.naver.com/roaster',
    ctaLabel: '스마트스토어 바로가기',
    icon: Apple,
  },
]

const PREP_GUIDES: PrepGuideItem[] = [
  {
    id: 'guide-snacks',
    category: '사역 준비 가이드',
    title: '주일학교·수련회 간식',
    description:
      '15명~50명 인원별 100개입 박스 수 계산과 개별포장·알레르기 체크리스트를 무료로 인쇄해 바로 사용합니다.',
    tags: ['간식 수량표', '체크리스트', '수련회', '알레르기'],
    primaryHref: '/ready',
    primaryLabel: '분량표 & 체크리스트 인쇄',
    blogLabel: '추천 간식 블로그 보기',
    icon: Package,
  },
  {
    id: 'guide-stationery',
    category: '사역 준비 가이드',
    title: '부서 비품·행사 문구',
    description:
      '성경학교·수련회 때마다 늘 모자라는 네임택, 지퍼백, 라벨지, 보드마카 묶음 기준을 한눈에 정리했습니다.',
    tags: ['네임택', '행사 문구', '성경학교', '부서 비품'],
    blogLabel: '비품 추천 블로그 보기',
    icon: ClipboardList,
  },
  {
    id: 'guide-study',
    category: '사역 준비 가이드',
    title: '목회자 서재·설교 준비',
    description:
      '강대상 클릭커, 성경 필사 펜, 북스탠드 등 현장에서 오래 쓰기 좋은 실사용 추천 품목을 모았습니다.',
    tags: ['목회자 서재', '클릭커', '성경 필사', '북스탠드'],
    blogLabel: '서재 추천 블로그 보기',
    icon: BookOpen,
  },
]

const CATEGORIES: CatalogCategory[] = ['전체', '디지털 플래너', '선물·다과', '사역 준비 가이드']

const FAQS = [
  {
    q: '쇼핑만 해도 정말 후원이 되나요?',
    a: '네, 그렇습니다! 파트너 스토어(벙커 목양, 거창한벙커, 프레시 네이쳐)에서 상품을 구매하시면 판매 수익금의 일부가 서버 인프라 유지비 및 AI 운영비로 자동 환원됩니다. 별도의 기부 절차 없이 일상적인 쇼핑만으로 사역에 동참하실 수 있습니다.',
  },
  {
    q: '교회 행사에 필요한 상품이 여기 없으면 어떡하나요?',
    a: '파트너 스토어 내에서 원하시는 상품이 없다면 언제든지 건의해 주세요. 또한 직접 계좌 후원을 통해 사역을 지지해 주실 수도 있습니다. 두 가지 방법 모두 큰 힘이 됩니다.',
  },
  {
    q: '직접 계좌 후원도 가능한가요?',
    a: '네! 마음이 닿으시는 대로 1,000원부터 자유롭게 자발적 후원이 가능합니다. 보내주신 소중한 후원금은 서버 운용, AI API 비용, 신규 사역 콘텐츠 개발에 투명하게 사용됩니다.',
  },
  {
    q: '상품 구매 시 배송은 어떻게 되나요?',
    a: '각 파트너 스토어(네이버 스마트스토어)에서 직접 배송 및 관리합니다. 구매 및 배송 관련 문의는 해당 스토어의 고객센터를 통해 문의해 주세요.',
  },
]

export default function ShopPage() {
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory>('전체')
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedAccount, setCopiedAccount] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText('3333-07-0197297')
      setCopiedAccount(true)
      setTimeout(() => setCopiedAccount(false), 2500)
    } catch {
      alert('계좌번호: 카카오뱅크 3333-07-0197297')
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredStores = useMemo(() => {
    if (selectedCategory === '사역 준비 가이드') return []
    return PARTNER_STORES.filter((store) => {
      const catMatch = selectedCategory === '전체' || store.category === selectedCategory
      if (!catMatch) return false
      if (!normalizedQuery) return true
      return (
        store.name.toLowerCase().includes(normalizedQuery) ||
        store.subtitle.toLowerCase().includes(normalizedQuery) ||
        store.description.toLowerCase().includes(normalizedQuery) ||
        store.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
      )
    })
  }, [selectedCategory, normalizedQuery])

  const filteredGuides = useMemo(() => {
    if (selectedCategory === '디지털 플래너' || selectedCategory === '선물·다과') return []
    return PREP_GUIDES.filter((guide) => {
      if (!normalizedQuery) return true
      return (
        guide.title.toLowerCase().includes(normalizedQuery) ||
        guide.description.toLowerCase().includes(normalizedQuery) ||
        guide.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
      )
    })
  }, [selectedCategory, normalizedQuery])

  const totalVisible = filteredStores.length + filteredGuides.length

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1A1D24] font-sans">
      {/* ════════════════════════════════════════════
          1. EDITORIAL CATALOG HEADER
         ════════════════════════════════════════════ */}
      <section className="pt-12 pb-10 sm:pt-16 sm:pb-12 border-b border-[#E6E0D6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-xs font-semibold">
                <ShoppingBag className="w-3.5 h-3.5 text-[#D97706]" />
                <span>BUNKER 사역 스토어 · 추가 비용 없는 선한 소비</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D24] leading-tight break-keep">
                교회와 일상에 필요한 물건,
                <br className="hidden sm:inline" /> 따뜻한 사역 스토어
              </h1>
              <p className="text-sm sm:text-base text-[#525866] leading-relaxed break-keep">
                말씀 다이어리, 수련회·교사 선물, 행사 준비물 가이드까지 한곳에 모았습니다.
                파트너 스토어 구매 수익금의 일부는 모든 사역 도구를 무료로 유지하는 데 사용됩니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/qt/templates"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F3EFE8] text-[#1A1D24] border border-[#E6E0D6] text-sm font-semibold transition-colors"
              >
                <Layers className="w-4 h-4 text-[#3B5BDB]" />
                <span>무료 노션 템플릿</span>
              </Link>
              <Link
                href="/support"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F3EFE8] text-[#1A1D24] border border-[#E6E0D6] text-sm font-semibold transition-colors"
              >
                <Heart className="w-4 h-4 text-[#D97706]" />
                <span>직접 후원 안내</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          2. FILTER BAR + UNIFIED CATALOG
         ════════════════════════════════════════════ */}
      <section id="stores" className="py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Category Pills & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="스토어 카테고리 필터"
              className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
            >
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                      isActive
                        ? 'bg-[#1A1D24] text-[#FAF8F4] border-[#1A1D24]'
                        : 'bg-[#FFFFFF] text-[#525866] border-[#E6E0D6] hover:border-[#1A1D24]/40 hover:text-[#1A1D24]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8190] pointer-events-none" />
              <input
                type="text"
                placeholder="스토어, 상품, 준비물 검색..."
                aria-label="스토어 및 준비물 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E6E0D6] text-sm text-[#1A1D24] placeholder:text-[#7A8190] focus:outline-none focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-[#7A8190] hover:text-[#1A1D24] hover:bg-[#F3EFE8]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {totalVisible === 0 && (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E0D6] p-12 text-center space-y-3">
              <p className="text-base font-semibold text-[#1A1D24]">일치하는 항목이 없습니다.</p>
              <p className="text-sm text-[#525866]">검색어나 카테고리를 변경해 다시 확인해 보세요.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체')
                  setSearchQuery('')
                }}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-xl bg-[#1A1D24] text-white text-sm font-semibold"
              >
                전체 보기
              </button>
            </div>
          )}

          {/* Partner Stores Grid */}
          {filteredStores.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#1A1D24] flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#D97706]" />
                  <span>파트너 스토어</span>
                  <span className="text-xs font-medium text-[#7A8190]">({filteredStores.length})</span>
                </h2>
                <span className="text-xs text-[#7A8190] hidden sm:inline">
                  일반 소비자가와 동일 · 추가 수수료 없음
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStores.map((store) => {
                  const Icon = store.icon
                  return (
                    <article
                      key={store.id}
                      className="bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#E6E0D6] shadow-xs hover:shadow-card-hover transition-all flex flex-col"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#F3EFE8] relative">
                        <img
                          src={store.image}
                          alt={store.alt}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FFFFFF]/95 border border-[#E6E0D6] text-[11px] font-semibold text-[#1A1D24] shadow-xs">
                          {store.category}
                        </span>
                      </div>

                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-center gap-2.5 mb-3">
                          <div className="w-9 h-9 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] text-[#B45309] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#1A1D24] truncate">{store.name}</h3>
                            <p className="text-xs text-[#7A8190] truncate">{store.subtitle}</p>
                          </div>
                        </div>

                        <p className="text-sm text-[#525866] leading-relaxed mb-4 flex-1 break-keep">
                          {store.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {store.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[11px] font-medium text-[#525866] bg-[#F3EFE8] px-2.5 py-1 rounded-md"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>

                        <a
                          href={store.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm transition-colors mt-auto"
                        >
                          <Store className="w-4 h-4" />
                          <span>{store.ctaLabel}</span>
                          <ArrowRight className="w-4 h-4" />
                        </a>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          )}

          {/* Ministry Prep Guides Grid */}
          {filteredGuides.length > 0 && (
            <div className="space-y-4 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#1A1D24] flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-[#16A34A]" />
                    <span>사역 준비물 장보기 가이드</span>
                    <span className="text-xs font-medium text-[#7A8190]">({filteredGuides.length})</span>
                  </h2>
                  <p className="text-sm text-[#525866] mt-0.5 break-keep">
                    인원별 수량표와 체크리스트는 무료로 인쇄하고, 실제 추천 품목은 블로그 가이드에서 확인하세요.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredGuides.map((guide) => {
                  const Icon = guide.icon
                  return (
                    <article
                      key={guide.id}
                      className="bg-[#FFFFFF] rounded-2xl p-6 border border-[#E6E0D6] shadow-xs flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] flex items-center justify-center">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">
                            무료 가이드
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-[#1A1D24] break-keep">{guide.title}</h3>
                        <p className="text-sm text-[#525866] leading-relaxed break-keep">
                          {guide.description}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 pt-2 border-t border-[#F3EFE8]">
                        {guide.primaryHref && guide.primaryLabel && (
                          <Link
                            href={guide.primaryHref}
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B5BDB] hover:bg-[#364FC7] text-white font-semibold text-sm transition-colors"
                          >
                            <ClipboardList className="w-4 h-4 shrink-0" />
                            <span>{guide.primaryLabel}</span>
                          </Link>
                        )}
                        {PREP_GUIDE_BLOG_URL.trim() ? (
                          <a
                            href={PREP_GUIDE_BLOG_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF8F4] hover:bg-[#F3EFE8] text-[#1A1D24] font-semibold text-sm border border-[#E6E0D6] transition-colors"
                          >
                            <ExternalLink className="w-4 h-4 shrink-0 text-[#525866]" />
                            <span>{guide.blogLabel}</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF8F4] text-[#7A8190] font-semibold text-sm border border-[#E6E0D6] opacity-50 cursor-not-allowed"
                          >
                            <ExternalLink className="w-4 h-4 shrink-0" />
                            <span>{guide.blogLabel}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>

              {/* 삭제 금지: 파트너스 고지 */}
              <p className="text-xs text-[#7A8190] leading-relaxed break-keep">
                쿠팡 상품 링크가 포함된 블로그 글로 연결됩니다. 해당 글에는 파트너스 고지가 표시되어 있으며, 수수료가 발생할 수 있습니다.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════════
          3. HOW IT WORKS + DIRECT DONATION COMPACT STRIP
         ════════════════════════════════════════════ */}
      <section id="donate" className="py-12 sm:py-16 bg-[#F3EFE8]/60 border-y border-[#E6E0D6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: How Store Supports Ministry */}
            <div className="lg:col-span-6 bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-[#E6E0D6] shadow-xs flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                  <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
                  <span>쇼핑이 곧 후원이 되는 구조</span>
                </span>
                <h2 className="font-serif text-2xl font-semibold text-[#1A1D24] break-keep">
                  추가 비용 없이 일상 소비로 함께하세요
                </h2>
                <p className="text-sm text-[#525866] leading-relaxed break-keep">
                  파트너 스토어 상품 가격은 일반 소비자가와 동일합니다. 교회 행사 다과, 교사 감사 선물,
                  말씀 플래너를 구매하시면 수익금 일부가 서버 및 AI 운영비로 자동 환원됩니다.
                </p>
              </div>
              <div className="pt-4 border-t border-[#F3EFE8] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#7A8190]">무료 노션 사역 템플릿도 찾으시나요?</span>
                <Link
                  href="/qt/templates"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B5BDB] hover:underline min-h-[40px]"
                >
                  <span>노션 템플릿 아카이브 보기</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right: Direct Donation Card */}
            <div className="lg:col-span-6 bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 border border-[#E6E0D6] shadow-xs flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                  <HandHeart className="w-4 h-4 text-[#16A34A]" />
                  <span>자발적 직접 후원</span>
                </span>
                <h2 className="font-serif text-2xl font-semibold text-[#1A1D24] break-keep">
                  마음이 닿을 때 자유롭게 응원해 주세요
                </h2>
                <div className="rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#7A8190]">카카오뱅크</p>
                    <p className="text-xl sm:text-2xl font-bold tracking-wider text-[#1A1D24] font-mono select-all">
                      3333-07-0197297
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors shrink-0 ${
                      copiedAccount
                        ? 'bg-[#16A34A] text-white'
                        : 'bg-[#D97706] hover:bg-[#B45309] text-white'
                    }`}
                  >
                    {copiedAccount ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>복사 완료</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>계좌 복사</span>
                      </>
                    )}
                  </button>
                </div>
                {copiedAccount && (
                  <p role="status" className="text-xs font-medium text-[#15803D]">
                    계좌번호가 복사되었습니다. 은행 앱에서 바로 붙여넣기 하실 수 있습니다.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[#F3EFE8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A8190]">
                <span>
                  제휴·정기 후원 문의:{' '}
                  <a href="mailto:support@churchschool.kr" className="underline hover:text-[#1A1D24]">
                    support@churchschool.kr
                  </a>
                </span>
                <Link href="/support" className="font-semibold text-[#B45309] hover:underline">
                  후원 철학 자세히 보기 →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          4. FAQ ACCORDION
         ════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1D24] flex items-center justify-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#D97706]" />
              <span>자주 묻는 질문</span>
            </h2>
            <p className="text-sm text-[#525866]">스토어 이용과 후원에 관한 궁금증을 정리했습니다.</p>
          </div>

          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E0D6] shadow-xs divide-y divide-[#F3EFE8] overflow-hidden">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-[15px] text-[#1A1D24] hover:bg-[#FAF8F4] transition-colors"
                  >
                    <span className="break-keep">Q. {faq.q}</span>
                    <span className="w-8 h-8 rounded-lg bg-[#F3EFE8] text-[#525866] flex items-center justify-center shrink-0">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#D97706]" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-[#525866] leading-relaxed break-keep">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          5. CLOSING BANNER
         ════════════════════════════════════════════ */}
      <section className="py-14 sm:py-16 bg-[#0F1629] text-[#F8F6F1]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight leading-snug break-keep">
            오늘의 작은 선택이
            <br />
            다음 세대의 신앙 교육을 지킵니다
          </h2>
          <p className="text-sm sm:text-[15px] text-[#CBD5E1] max-w-lg mx-auto leading-relaxed break-keep">
            모든 목회자와 교회학교 교사는 계속 무료로 Bunker 목양의 전체 도구를 이용하실 수 있습니다.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/school/"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm transition-colors"
            >
              <span>교회학교 서비스 이용하기</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/qt/templates"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-[#F8F6F1] font-semibold text-sm border border-white/15 transition-colors"
            >
              <span>무료 노션 템플릿 보기</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
