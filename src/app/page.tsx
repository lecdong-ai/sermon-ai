'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  BrainCircuit,
  Calendar,
  Check,
  Copy,
  Download,
  FileUp,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Minus,
  Music2,
  PenLine,
  Plus,
  ScrollText,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react'
import FileUpload from '@/components/FileUpload'
import { useAuth } from '@/components/AuthProvider'

type DeskTabId = 'sermon' | 'notion' | 'school' | 'qt' | 'worship'

interface DirectoryItem {
  index: string
  title: string
  description: string
  accessLabel: string
  href: string
  ctaLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}

const DIRECTORY_ITEMS: DirectoryItem[] = [
  {
    index: '01',
    title: '설교 연구와 다섯 가지 양육 자료',
    description:
      '작성하신 설교 원고 한 편을 올리면 성도용 요약, 소그룹 나눔 질문, 카드뉴스, 영상 대본을 함께 정리해 드립니다.',
    accessLabel: '무료 가입 · 평생 무료',
    href: '/workspace',
    ctaLabel: '워크스페이스 열기',
    secondaryHref: '/advanced/bible',
    secondaryLabel: '말씀 연구실',
  },
  {
    index: '02',
    title: '예배 찬양 콘티와 곡 라이브러리',
    description:
      '주일과 수요예배 찬양 셋리스트와 곡별 메모를 팀원과 나누고, 악보·가사·코드를 담은 곡 보관함과 예배 일정까지 한곳에서 정리합니다.',
    accessLabel: '무료 가입 · 평생 무료',
    href: '/conti',
    ctaLabel: '콘티 작업실 열기',
  },
  {
    index: '03',
    title: '교회학교 공지와 수련회 행사',
    description:
      '유치부부터 청년부까지 부서 눈높이에 맞춘 학부모 카카오톡 공지문 작성과 모바일 행사 접수, 현장 출석 체크인을 지원합니다.',
    accessLabel: '무료 가입 · 평생 무료',
    href: '/school',
    ctaLabel: '교회학교 열기',
    secondaryHref: '/school/notice-writer',
    secondaryLabel: '공지문 작성기',
  },
  {
    index: '04',
    title: '온 가족을 위한 세대별 매일 큐티',
    description:
      '어린 자녀의 질문부터 장년의 묵상 해설까지 매일 같은 본문으로 발행되는 아카이브입니다. 가입 없이 바로 읽고 나눌 수 있습니다.',
    accessLabel: '비로그인 즉시 이용',
    href: '/qt',
    ctaLabel: '오늘의 큐티 읽기',
  },
  {
    index: '05',
    title: '사역자 세컨드 브레인',
    description:
      '설교 노트, 성도 심방 기록, 교회 일정을 PARA 체계로 정리하는 전용 웹 스튜디오와 바로 복제해 쓰는 노션 템플릿을 제공합니다.',
    accessLabel: '비로그인 즉시 이용',
    href: '/notion',
    ctaLabel: '스튜디오 열기',
    secondaryHref: '/qt/templates',
    secondaryLabel: '노션 템플릿 복제',
  },
  {
    index: '06',
    title: '묵상 다이어리와 사역 스토어',
    description:
      '출력해 쓰는 성경통독·QT 묵상 팩과 교회 모임에 필요한 준비물 가이드, 비영리 사역을 지탱하는 파트너 스토어를 둘러보실 수 있습니다.',
    accessLabel: '비로그인 둘러보기',
    href: '/shop',
    ctaLabel: '스토어 둘러보기',
    secondaryHref: '/support',
    secondaryLabel: '후원 안내',
  },
]

const DESK_TABS: { id: DeskTabId; label: string }[] = [
  { id: 'sermon', label: '설교 자료 정리' },
  { id: 'notion', label: '세컨드 브레인' },
  { id: 'school', label: '교회학교 공지' },
  { id: 'qt', label: '매일 큐티' },
  { id: 'worship', label: '예배 콘티' },
]

const FAQ_ITEMS = [
  {
    question: '설교 원고를 대신 써 주는 서비스인가요?',
    answer:
      '아닙니다. 설교는 목회자가 말씀 앞에서 기도하며 묵상한 고유의 열매입니다. Bunker 목양은 목회자가 직접 쓰신 설교 원고의 흐름을 그대로 존중하여, 소그룹 나눔 질문·성도용 요약문·카드뉴스 등 사역에 필요한 2차 자료로 정돈해 드리는 연구 보조 도구입니다.',
  },
  {
    question: '정말 모든 기능을 비용 없이 사용할 수 있나요?',
    answer:
      '네. Bunker 목양은 작은 개척교회와 농어촌 교회의 목회자, 주일학교 교사도 재정적 부담 없이 사용하실 수 있도록 만들어진 비영리 사역 프로젝트입니다. 유료 요금제나 카드 등록 없이 계속 무료로 운영됩니다.',
  },
  {
    question: '올린 설교 원고와 사역 기록은 안전하게 보관되나요?',
    answer:
      '모든 원고와 메모는 암호화되어 전송·보관되며 본인 계정에서만 열람할 수 있습니다. 업로드하신 원고가 외부에 공개되거나 모델 학습에 사용되는 일은 없습니다.',
  },
  {
    question: '한글(.hwp) 파일이나 스마트폰에서도 쓸 수 있나요?',
    answer:
      '원고 업로드는 PDF, DOCX, TXT 형식을 지원합니다. 한글(.hwp) 문서는 한글 프로그램에서 "다른 이름으로 저장 → PDF 또는 DOCX"로 저장해 올리시면 정확히 인식됩니다. 큐티 읽기, 공지문 작성, 찬양 콘티 공유는 스마트폰에서도 편하게 사용하실 수 있습니다.',
  },
]

export default function HomePage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [activeTab, setActiveTab] = useState<DeskTabId>('sermon')
  const [showDashboardModal, setShowDashboardModal] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const isLoggedIn = !loading && !!user
  const userName = user?.user_metadata?.name as string | undefined

  useEffect(() => {
    if (!showDashboardModal) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowDashboardModal(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showDashboardModal])

  const handleUploadSuccess = (sermonId: string) => {
    router.push(`/workspace?id=${sermonId}`)
  }

  const handleCopySnippet = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    }
  }

  return (
    <div id="main-content" className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* ════════════════════════════════════════════════════════════
          1. EDITORIAL SPLIT HERO — Sunlit Study & Calm Serif Heading
         ════════════════════════════════════════════════════════════ */}
      <section className="border-b border-[#E6E2D9] py-14 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#57534E]">
                MINISTRY JOURNAL · 한국 교회를 위한 비영리 사역 도구
              </p>

              <h1 className="font-editorial text-[2rem] sm:text-[2.65rem] lg:text-[3.1rem] font-medium tracking-[-0.025em] leading-[1.24] text-[#161614]">
                말씀을 연구하고
                <br />
                영혼을 돌보는 일에만
                <br />
                온전히 마음을 쏟으실 수 있도록.
              </h1>

              <p className="text-[15.5px] sm:text-[16.5px] text-[#57534E] leading-[1.78] max-w-lg">
                토요일 밤 설교 원고의 깊은 묵상부터 주일학교 학부모 공지, 예배 찬양 콘티,
                온 가족의 매일 큐티까지. 반복되는 문서 작업은 덜어내고 목회의 본질에 머무르세요.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                {!isLoggedIn ? (
                  <a
                    href="#demo-upload"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                  >
                    <span>설교 원고 올려보기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowDashboardModal(true)}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                  >
                    <span>사역 대시보드 열기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                <Link
                  href="/notion"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-[14.5px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors"
                >
                  <span>세컨드 브레인 둘러보기</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              <p className="pt-2 text-[13px] text-[#8C877E]">
                큐티·세컨드 브레인 비로그인 즉시 이용 · 가입과 사용 모두 평생 무료
              </p>
            </div>

            <div className="lg:col-span-6">
              <figure className="space-y-2.5">
                <div className="overflow-hidden rounded-md border border-[#E6E2D9] bg-[#F4F1EA]">
                  <img
                    src="/images/editorial/hero-study.jpg"
                    alt="아침 햇살이 드는 목회자의 원목 책상 위 펼쳐진 성경과 노트"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <figcaption className="flex items-center justify-between text-[12px] text-[#8C877E]">
                  <span>묵상과 설교 준비가 머무는 고요한 서재</span>
                  <span>01 / PASTORAL STUDY</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          2. ARCHITECTURAL DIRECTORY INDEX — 2×3 Hairline Grid
         ════════════════════════════════════════════════════════════ */}
      <section id="ministry-hub" className="bg-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-12 lg:mb-16">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                MINISTRY DIRECTORY
              </p>
              <h2 className="font-editorial text-[1.75rem] sm:text-[2.25rem] font-medium tracking-[-0.02em] leading-[1.3] text-[#161614]">
                오늘 어떤 사역을 준비하시나요
              </h2>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start gap-3">
              <p className="text-[15px] text-[#57534E] leading-relaxed">
                필요한 도구만 찾아 바로 열어보실 수 있도록 사역의 흐름대로 정돈했습니다.
              </p>
              {isLoggedIn && (
                <button
                  type="button"
                  onClick={() => setShowDashboardModal(true)}
                  className="text-[13.5px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614]"
                >
                  내 사역 공간 빠른 이동 →
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-b border-[#E6E2D9]">
            {DIRECTORY_ITEMS.map((item) => (
              <article
                key={item.index}
                className="border-t border-[#E6E2D9] py-8 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-editorial text-[14px] text-[#8C877E]">
                      {item.index}
                    </span>
                    <span className="text-[12px] text-[#57534E]">{item.accessLabel}</span>
                  </div>

                  <h3 className="font-editorial text-[1.25rem] font-semibold tracking-[-0.015em] text-[#161614]">
                    {item.title}
                  </h3>

                  <p className="text-[14.5px] text-[#57534E] leading-[1.75]">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 min-h-[40px] text-[14px] font-medium text-[#161614] hover:text-[#2F483B] transition-colors"
                  >
                    <span>{item.ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  {item.secondaryHref && item.secondaryLabel && (
                    <Link
                      href={item.secondaryHref}
                      className="inline-flex items-center min-h-[40px] text-[13.5px] text-[#57534E] hover:text-[#161614] underline underline-offset-4 decoration-[#E6E2D9] hover:decoration-[#8C877E] transition-colors"
                    >
                      {item.secondaryLabel}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          3. MAGAZINE FEATURE SHOWCASE — Printed Paper Previews
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-[#F4F1EA] border-y border-[#E6E2D9] py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6E2D9] pb-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                IN PRACTICE
              </p>
              <h2 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
                실제 목회 현장에서 쓰이는 서식
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="사역 도구 서식 미리보기"
              className="flex items-center gap-5 sm:gap-7 overflow-x-auto pb-1 -mb-1"
            >
              {DESK_TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[44px] py-2 text-[14px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                      isActive
                        ? 'border-[#161614] text-[#161614] font-medium'
                        : 'border-transparent text-[#57534E] hover:text-[#161614]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {activeTab === 'sermon' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-editorial text-[1.5rem] font-medium leading-[1.38] text-[#161614]">
                  원고 한 편으로 정리되는
                  <br />
                  다섯 가지 양육 자료
                </h3>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  준비하신 설교 원고(PDF · DOCX · TXT)를 올리면 성도용 요약, 소그룹 나눔 질문,
                  카드뉴스 문구와 영상·쇼츠 대본까지 문맥을 살려 정리합니다.
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] text-[14px] text-[#161614]">
                  <li className="py-3">박영선 · 로이드존스 · 존 파이퍼 강해 모델 연구 지원</li>
                  <li className="py-3">노션(Notion)에 서식 그대로 붙여넣는 1초 복사</li>
                  <li className="py-3">원고 대필이 아닌 목회자 본문 중심 2차 양육 설계</li>
                </ul>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/workspace"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <span>워크스페이스 열기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/advanced/bible"
                    className="text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614]"
                  >
                    말씀 연구실 보기
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-7 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6E2D9] text-[12.5px] text-[#8C877E]">
                  <span className="font-medium text-[#161614]">로마서 8장 28절 · 설교 연구 메모</span>
                  <span>5종 가공 예시</span>
                </div>

                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <p className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#8C877E]">
                      SMALL GROUP QUESTION
                    </p>
                    <p className="font-editorial text-[16.5px] leading-[1.7] text-[#161614]">
                      &ldquo;우리의 연약함에도 불구하고, 하나님이 모든 것을 합력하여 선을 이루셨던
                      개인적인 은혜의 순간은 언제였습니까?&rdquo;
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#E6E2D9] space-y-1.5">
                    <p className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#8C877E]">
                      CARD NEWS HEADLINE
                    </p>
                    <p className="text-[15.5px] leading-[1.7] text-[#57534E]">
                      &ldquo;지금 겪는 고난의 조각도, 하나님의 손에서는 거룩한 퍼즐이 됩니다.&rdquo;
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E6E2D9] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[12.5px] text-[#8C877E]">
                    노션 콜아웃 및 목록 서식 그대로 복사
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopySnippet('로마서 8:28 소그룹 나눔 및 설교 요약 예시', 'sermon')
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
                  >
                    {copiedKey === 'sermon' ? (
                      <Check className="w-3.5 h-3.5 text-[#2F483B]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'sermon' ? '복사되었습니다' : '서식 복사 체험'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notion' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-editorial text-[1.5rem] font-medium leading-[1.38] text-[#161614]">
                  흩어진 목회 메모를
                  <br />
                  PARA 체계로 단정히 정리
                </h3>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  수첩과 메신저에 흩어져 있던 설교 원고, 성도 심방 기록, 행사 기획을
                  PARA(Projects, Areas, Resources, Archives) 구조로 엮었습니다.
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] text-[14px] text-[#161614]">
                  <li className="py-3">성경 66권 주석 &amp; 설교 아카이브 1:1 매핑</li>
                  <li className="py-3">설치 없이 바로 여는 전용 웹 스튜디오(/notion)</li>
                  <li className="py-3">노션 공식 마스터 템플릿 무료 복제</li>
                </ul>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/notion"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <span>세컨드 브레인 열기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/qt/templates"
                    className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614]"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>노션 템플릿 복제</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-7 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D9] text-[12.5px] text-[#8C877E]">
                  <span className="font-medium text-[#161614]">Bunker 사역자 세컨드 브레인</span>
                  <span>PARA ARCHIVE</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="border-t border-[#E6E2D9] pt-4 space-y-1">
                    <p className="text-[11px] font-medium tracking-[0.1em] text-[#8C877E]">PROJECTS</p>
                    <p className="font-editorial text-[16px] font-medium text-[#161614]">가을 특별 새벽기도회</p>
                    <p className="text-[13px] text-[#57534E]">설교 10회차 원고 · 기도표 · 안내지</p>
                  </div>
                  <div className="border-t border-[#E6E2D9] pt-4 space-y-1">
                    <p className="text-[11px] font-medium tracking-[0.1em] text-[#8C877E]">AREAS</p>
                    <p className="font-editorial text-[16px] font-medium text-[#161614]">3교구 심방과 기도제목</p>
                    <p className="text-[13px] text-[#57534E]">가정별 심방 일지 · 응답 기록</p>
                  </div>
                  <div className="border-t border-[#E6E2D9] pt-4 space-y-1">
                    <p className="text-[11px] font-medium tracking-[0.1em] text-[#8C877E]">RESOURCES</p>
                    <p className="font-editorial text-[16px] font-medium text-[#161614]">성경 66권 주석 연구</p>
                    <p className="text-[13px] text-[#57534E]">헬라어 · 히브리어 원어 노트</p>
                  </div>
                  <div className="border-t border-[#E6E2D9] pt-4 space-y-1">
                    <p className="text-[11px] font-medium tracking-[0.1em] text-[#8C877E]">ARCHIVES</p>
                    <p className="font-editorial text-[16px] font-medium text-[#161614]">절기 설교 보관함</p>
                    <p className="text-[13px] text-[#57534E]">부활절 · 추수감사절 · 성탄절 원고</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'school' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-editorial text-[1.5rem] font-medium leading-[1.38] text-[#161614]">
                  학부모 공지문과 행사 접수를
                  <br />
                  차분하게 3분 만에
                </h3>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  유치부·초등부·청소년부·청년부 각 부서 어조에 맞춘 가정통신문과 카카오톡 안내문을
                  작성하고, 모바일 수련회 참가 신청 링크를 바로 발행합니다.
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] text-[14px] text-[#161614]">
                  <li className="py-3">부서별 맞춤 문체와 정중한 안내 양식</li>
                  <li className="py-3">수련회·성경학교 현장 QR 출석 체크인</li>
                  <li className="py-3">참석자 명단 CSV 내보내기</li>
                </ul>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/school/notice-writer"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <span>공지문 작성하기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/school"
                    className="text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614]"
                  >
                    교회학교 홈
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-7 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D9] text-[12.5px] text-[#8C877E]">
                  <span className="font-medium text-[#161614]">가정통신문 · 카카오톡 발송 초안</span>
                  <span>유초등부 예시</span>
                </div>

                <div className="space-y-3 text-[14.5px] leading-[1.75] text-[#161614] bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-5">
                  <p className="font-semibold">[유초등부 여름성경학교 신청 안내]</p>
                  <p className="text-[#57534E]">
                    샬롬, 학부모님. 무더운 여름, 아이들의 믿음이 자라나는 여름성경학교가 열립니다.
                  </p>
                  <div className="border-l-2 border-[#2F483B] pl-3.5 py-1 text-[13.5px] text-[#57534E] space-y-0.5">
                    <p>일시 · 8월 14일(토) – 15일(주일)</p>
                    <p>주제 · 믿음의 여정을 떠나요 (히브리서 11:1)</p>
                    <p>신청 · bunker.ai.kr/school</p>
                  </div>
                  <p className="text-[13.5px] text-[#57534E]">기도로 함께 동역해 주시길 부탁드립니다.</p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopySnippet('유초등부 여름성경학교 카카오톡 공지문 예시', 'school')
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
                  >
                    {copiedKey === 'school' ? (
                      <Check className="w-3.5 h-3.5 text-[#2F483B]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'school' ? '복사되었습니다' : '공지문 복사 체험'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'qt' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-editorial text-[1.5rem] font-medium leading-[1.38] text-[#161614]">
                  온 가족이 같은 본문으로
                  <br />
                  매일 묵상하고 나눕니다
                </h3>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  어린 자녀의 질문부터 청소년, 장년을 위한 깊이 있는 묵상 해설까지
                  날마다 같은 본문으로 발행되는 세대 통합 큐티 아카이브입니다.
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] text-[14px] text-[#161614]">
                  <li className="py-3">유치부 · 초등부 · 청소년 · 장년 4단계 본문 매일 제공</li>
                  <li className="py-3">가정 식탁 나눔 질문과 카카오톡 나눔 카드</li>
                  <li className="py-3">출력해 쓰는 묵상 다이어리 팩 연동</li>
                </ul>
                <div className="pt-2">
                  <Link
                    href="/qt"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <span>오늘의 큐티 읽기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-7 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D9] text-[12.5px] text-[#8C877E]">
                  <span className="font-medium text-[#161614]">오늘의 말씀과 묵상</span>
                  <span>시편 23편 1–3절</span>
                </div>

                <blockquote className="font-editorial text-[17.5px] sm:text-[19px] leading-[1.72] text-[#161614]">
                  &ldquo;여호와는 나의 목자시니 내게 부족함이 없으리로다.
                  그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다.&rdquo;
                </blockquote>

                <div className="pt-5 border-t border-[#E6E2D9] space-y-2 text-[14.5px] text-[#57534E] leading-relaxed">
                  <p>
                    <strong className="font-semibold text-[#161614]">오늘의 한 줄 묵상</strong> — 목자 되신
                    주님께 나의 염려를 맡길 때, 영혼에 비로소 참된 쉼이 시작됩니다.
                  </p>
                  <p className="text-[13.5px] text-[#8C877E]">
                    식탁 나눔 · 오늘 하루 하나님께 가장 먼저 맡기고 싶은 마음의 짐은 무엇인가요?
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'worship' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-editorial text-[1.5rem] font-medium leading-[1.38] text-[#161614]">
                  예배 찬양 선곡부터
                  <br />
                  팀 공유까지 한 번에
                </h3>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  예배 주제에 맞춰 곡별 메모를 팀원들과 공유하고,
                  악보·가사·코드를 담은 곡 라이브러리와 예배 일정까지 한곳에서 정리합니다.
                </p>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9] text-[14px] text-[#161614]">
                  <li className="py-3">찬양팀원을 위한 모바일 콘티 공유 링크</li>
                  <li className="py-3">곡별 악보·가사·코드 라이브러리 보관</li>
                  <li className="py-3">절기별 · 주제별 찬양 곡 데이터베이스 보관</li>
                </ul>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/conti"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <span>콘티 작업실 열기</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-7 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)] space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D9] text-[12.5px] text-[#8C877E]">
                  <span className="font-medium text-[#161614]">주일 예배 찬양 순서</span>
                  <span>팀 공유용 콘티</span>
                </div>

                <div className="divide-y divide-[#E6E2D9]">
                  {[
                    { num: '01', title: '꽃들도 (Flowers)', key: 'Key G → A', note: '경배 · 인트로 잔잔하게' },
                    { num: '02', title: '은혜 아니면 (Grace Alone)', key: 'Key C', note: '회중 찬양 · 후렴 2회' },
                    { num: '03', title: '주 은혜임을 (Lord, It Is Your Grace)', key: 'Key D', note: '말씀 전 결단 찬양' },
                  ].map((song) => (
                    <div key={song.num} className="py-4 flex items-center justify-between gap-4">
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="font-editorial text-[13px] text-[#8C877E] shrink-0">
                          {song.num}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[15px] font-medium text-[#161614] truncate">{song.title}</p>
                          <p className="text-[13px] text-[#57534E] mt-0.5">{song.note}</p>
                        </div>
                      </div>
                      <span className="text-[12.5px] font-mono text-[#57534E] shrink-0">
                        {song.key}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          4. TWO-UP EDITORIAL PHOTO STORIES — Worship & Family QT
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="mb-12 space-y-2 max-w-xl">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              WORSHIP &amp; DAILY LIFE
            </p>
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] text-[#161614]">
              주일의 강단에서 가정의 식탁까지
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
            <article className="space-y-4">
              <Link href="/conti" className="block overflow-hidden rounded-md border border-[#E6E2D9] bg-[#F4F1EA] group">
                <img
                  src="/images/editorial/worship-sheet.jpg"
                  alt="나무 테이블 위 통기타와 손으로 정리한 찬양 악보"
                  className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </Link>
              <div className="space-y-2 pt-1">
                <p className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
                  WORSHIP SETLIST
                </p>
                <h3 className="font-editorial text-[1.3rem] font-medium text-[#161614]">
                  찬양팀과 방송실이 함께 보는 예배 콘티
                </h3>
                <p className="text-[14.5px] text-[#57534E] leading-relaxed">
                  곡 목록과 조옮김 메모, A4 악보 편집과 공유 링크까지 한 자리에서 차분히 준비하세요.
                </p>
                <Link
                  href="/conti"
                  className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-medium text-[#161614] hover:text-[#2F483B] transition-colors"
                >
                  <span>예배 콘티 스튜디오 열기</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>

            <article className="space-y-4">
              <Link href="/qt" className="block overflow-hidden rounded-md border border-[#E6E2D9] bg-[#F4F1EA] group">
                <img
                  src="/images/editorial/family-qt.jpg"
                  alt="따뜻한 아침 식탁 위 나란히 펼쳐진 두 권의 묵상집과 찻잔"
                  className="w-full aspect-[4/3] object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </Link>
              <div className="space-y-2 pt-1">
                <p className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
                  GENERATIONAL QT
                </p>
                <h3 className="font-editorial text-[1.3rem] font-medium text-[#161614]">
                  부모와 자녀가 함께 여는 매일의 말씀
                </h3>
                <p className="text-[14.5px] text-[#57534E] leading-relaxed">
                  어린이부터 장년까지 세대별 눈높이로 정리된 오늘의 큐티를 회원가입 없이 바로 읽을 수 있습니다.
                </p>
                <Link
                  href="/qt"
                  className="inline-flex items-center gap-1.5 pt-1 text-[14px] font-medium text-[#161614] hover:text-[#2F483B] transition-colors"
                >
                  <span>오늘의 큐티 아카이브 보기</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          5. CALM SERMON UPLOAD SECTION (#demo-upload)
         ════════════════════════════════════════════════════════════ */}
      <section
        id="demo-upload"
        className="scroll-mt-20 bg-[#F4F1EA] border-y border-[#E6E2D9] py-20 lg:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                  SERMON WORKFLOW
                </p>
                <h2 className="font-editorial text-[1.75rem] sm:text-[2.2rem] font-medium tracking-[-0.02em] leading-[1.3] text-[#161614]">
                  설교 원고 파일 하나만 올려보세요
                </h2>
                <p className="text-[15px] text-[#57534E] leading-[1.75]">
                  준비하신 설교문을 올리시면 성도용 요약, 소그룹 질문, 카드뉴스, 영상 대본까지 한 흐름으로 정돈해 드립니다.
                </p>
              </div>

              <ol className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                {[
                  {
                    step: '01',
                    title: '원고 올리기',
                    desc: 'PDF · DOCX · TXT 설교 원고 파일을 선택하거나 끌어다 놓습니다.',
                  },
                  {
                    step: '02',
                    title: '다섯 가지 자료 정리',
                    desc: '요약문, 소그룹 질문, 카드뉴스, 영상 대본, 쇼츠 대본을 자동 정리합니다.',
                  },
                  {
                    step: '03',
                    title: '노션 바로 활용',
                    desc: '서식 그대로 노션에 복사해 사역 자료로 바로 씁니다.',
                  },
                ].map((item) => (
                  <li key={item.step} className="py-4 flex items-baseline gap-4">
                    <span className="font-editorial text-[13.5px] text-[#8C877E] shrink-0">
                      {item.step}
                    </span>
                    <div className="space-y-0.5">
                      <h3 className="text-[15px] font-medium text-[#161614]">{item.title}</h3>
                      <p className="text-[13.5px] text-[#57534E] leading-relaxed">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="text-[12.5px] text-[#8C877E] leading-relaxed">
                모든 원고는 암호화되어 본인 계정에서만 열람할 수 있으며, 외부 공개나 모델 학습에 사용되지 않습니다.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E6E2D9] rounded-md p-6 sm:p-10 shadow-[0_6px_24px_rgba(22,22,20,0.04)]">
              {isLoggedIn ? (
                <FileUpload onSuccess={handleUploadSuccess} />
              ) : (
                <div className="py-6 sm:py-8 text-center space-y-5 max-w-md mx-auto">
                  <p className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
                    FREE SERMON ARCHIVE
                  </p>
                  <h3 className="font-editorial text-[1.45rem] font-medium text-[#161614] leading-snug">
                    이메일 로그인 한 번으로
                    <br />
                    원고를 안전하게 보관하고 정리하세요
                  </h3>
                  <p className="text-[14.5px] text-[#57534E] leading-relaxed">
                    설교 원고를 개인 서재에 안전하게 저장하기 위해 간단한 무료 로그인 후 업로드를 시작합니다.
                  </p>
                  <p className="text-[12.5px] text-[#8C877E]">
                    지원 형식: PDF · DOCX · TXT (한글 .hwp는 PDF 저장 후 업로드)
                  </p>
                  <div className="pt-2 flex flex-col sm:flex-row justify-center items-center gap-4">
                    <Link
                      href="/login?redirect=/#demo-upload"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14.5px] font-medium transition-colors"
                    >
                      <span>무료로 시작하고 원고 올리기</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/qt"
                      className="inline-flex items-center min-h-[44px] text-[14px] font-medium text-[#57534E] hover:text-[#161614] underline underline-offset-4 decoration-[#E6E2D9] hover:decoration-[#8C877E] transition-colors"
                    >
                      큐티 먼저 둘러보기
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          6. MAGAZINE PULL-QUOTE MANIFESTO
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 lg:py-28">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <div className="border-y border-[#E6E2D9] py-14 sm:py-16 space-y-6">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              OUR PROMISE
            </p>
            <blockquote className="font-editorial text-[1.5rem] sm:text-[2rem] font-medium leading-[1.48] tracking-[-0.02em] text-[#161614]">
              &ldquo;기술은 결코 성령의 감동과
              <br className="hidden sm:inline" /> 목회자의 눈물을 대신할 수 없습니다.&rdquo;
            </blockquote>
            <p className="text-[15px] text-[#57534E] leading-[1.8] max-w-xl mx-auto">
              우리는 설교를 기계로 대체하려는 것이 아닙니다. 목회자가 말씀을 묵상하고
              영혼을 심방하는 본질적인 시간에 머무르실 수 있도록, 반복되는 행정과 문서의 짐을
              덜어드리는 조용한 도구가 되고자 합니다.
            </p>
            <div className="pt-2">
              <Link
                href="/support"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors"
              >
                <span>비영리 사역 철학과 후원 안내</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          7. MINIMAL 2-COLUMN ACCORDION FAQ
         ════════════════════════════════════════════════════════════ */}
      <section className="bg-[#FAF9F6] border-t border-[#E6E2D9] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
              <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                QUESTIONS
              </p>
              <h2 className="font-editorial text-[1.65rem] sm:text-[2rem] font-medium tracking-[-0.02em] text-[#161614]">
                자주 묻는 질문
              </h2>
              <p className="text-[14.5px] text-[#57534E] leading-relaxed">
                사역자분들이 가장 자주 물어보시는 내용을 정리했습니다.
              </p>
            </div>

            <div className="lg:col-span-8 border-t border-[#E6E2D9]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx
                return (
                  <div key={item.question} className="border-b border-[#E6E2D9]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full min-h-[60px] py-5 flex items-center justify-between gap-6 text-left group"
                    >
                      <span className="font-editorial text-[16px] sm:text-[17px] font-medium text-[#161614] group-hover:text-[#2F483B] transition-colors">
                        {item.question}
                      </span>
                      <span className="text-[#57534E] shrink-0">
                        {isOpen ? (
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="pb-6 pr-8 text-[14.5px] text-[#57534E] leading-[1.8]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          8. LOGGED-IN DASHBOARD QUICK-LAUNCHER MODAL (Editorial Studio)
         ════════════════════════════════════════════════════════════ */}
      {showDashboardModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboard-modal-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#161614]/50 backdrop-blur-[2px] p-3 sm:p-5 animate-fade-in"
          onClick={() => setShowDashboardModal(false)}
        >
          <div
            className="w-full max-w-3xl rounded-xl bg-white border border-[#E6E2D9] shadow-[0_24px_64px_rgba(22,22,20,0.22)] text-left max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-7 sm:py-5 bg-[#FAF9F6] border-b border-[#E6E2D9] shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#8C877E]">
                    MINISTRY LAUNCHER
                  </span>
                  {userName && (
                    <>
                      <span className="text-[#D5CFC3]">·</span>
                      <span className="text-[12px] font-medium text-[#2F483B]">
                        샬롬, {userName}님
                      </span>
                    </>
                  )}
                </div>
                <h3
                  id="dashboard-modal-title"
                  className="font-editorial text-[1.25rem] sm:text-[1.4rem] font-medium tracking-[-0.02em] text-[#161614]"
                >
                  어느 사역 공간으로 이동할까요
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDashboardModal(false)}
                className="w-9 h-9 rounded-lg border border-transparent hover:border-[#E6E2D9] hover:bg-white flex items-center justify-center text-[#57534E] hover:text-[#161614] transition-colors shrink-0"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-7 space-y-6 overflow-y-auto">
              {[
                {
                  group: '말씀 · 설교 준비',
                  items: [
                    {
                      href: '/dashboard',
                      title: '설교 대시보드',
                      desc: '원고 분석 · 5종 가공 · 시리즈',
                      icon: LayoutDashboard,
                    },
                    {
                      href: '/advanced/bible',
                      title: '말씀 연구실',
                      desc: '성경 본문 연구 · 강해 · 지식 그래프',
                      icon: ScrollText,
                    },
                    {
                      href: '/study-guide',
                      title: '구역·소그룹 교재',
                      desc: '설교 기반 성경공부 · 나눔지 제작',
                      icon: BookMarked,
                    },
                  ],
                },
                {
                  group: '목양 · 교회 사역',
                  items: [
                    {
                      href: '/church',
                      title: '목양 데스크',
                      desc: '교인 관리 · 심방 기록 · 주일 출석',
                      icon: Users,
                    },
                    {
                      href: '/school',
                      title: '교회학교 솔루션',
                      desc: '부서 공지문 · 행사 접수 · 체크인',
                      icon: GraduationCap,
                    },
                    {
                      href: '/conti',
                      title: '예배 콘티',
                      desc: '찬양 셋리스트 · 악보 · 곡 관리',
                      icon: Music2,
                    },
                  ],
                },
                {
                  group: '매일 묵상 · 기록 아카이브',
                  items: [
                    {
                      href: '/qt',
                      title: '큐티 아카이브',
                      desc: '세대별 매일 묵상 · 나눔 카드',
                      icon: BookOpen,
                    },
                    {
                      href: '/notion',
                      title: '세컨드 브레인',
                      desc: 'PARA 목회 워크스페이스',
                      icon: BrainCircuit,
                    },
                  ],
                },
              ].map((section) => (
                <div key={section.group} className="space-y-2.5">
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8C877E]">
                    {section.group}
                  </p>
                  <div
                    className={`grid grid-cols-1 gap-2.5 ${
                      section.items.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                    }`}
                  >
                    {section.items.map((hub) => {
                      const Icon = hub.icon
                      return (
                        <Link
                          key={hub.href}
                          href={hub.href}
                          onClick={() => setShowDashboardModal(false)}
                          className="group flex items-start gap-3 rounded-lg border border-[#E6E2D9] bg-white hover:border-[#2F483B]/45 hover:bg-[#FAF9F6] p-3.5 transition-all"
                        >
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#2F483B] group-hover:bg-[#2F483B] group-hover:border-[#2F483B] group-hover:text-white transition-colors">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="text-[13.5px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors truncate">
                                {hub.title}
                              </h4>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#B5AFA4] group-hover:text-[#2F483B] shrink-0 transition-colors" />
                            </div>
                            <p className="text-[12px] leading-snug text-[#57534E] mt-0.5">
                              {hub.desc}
                            </p>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Tools & Resources Strip */}
              <div className="pt-4 border-t border-[#E6E2D9]">
                <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8C877E] mb-2.5">
                  도구 · 자료
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { href: '/diary', label: '묵상 다이어리 제작', icon: Calendar },
                    { href: '/qt/templates', label: '노션 템플릿 라운지', icon: Layers },
                    { href: '/shop', label: '사역 스토어', icon: ShoppingBag },
                  ].map((tool) => {
                    const ToolIcon = tool.icon
                    return (
                      <Link
                        key={tool.href}
                        href={tool.href}
                        onClick={() => setShowDashboardModal(false)}
                        className="group flex items-center justify-between gap-2 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] hover:border-[#D5CFC3] px-3 py-2.5 text-[12.5px] font-medium text-[#161614] transition-colors"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <ToolIcon className="w-3.5 h-3.5 text-[#2F483B] shrink-0" aria-hidden="true" />
                          <span className="truncate">{tool.label}</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#8C877E] group-hover:text-[#161614] shrink-0" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 sm:px-7 bg-[#F4F1EA] border-t border-[#E6E2D9] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/workspace"
                  onClick={() => setShowDashboardModal(false)}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
                >
                  <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>설교 원고 바로 올리기</span>
                </Link>
                <Link
                  href="/sermon/new"
                  onClick={() => setShowDashboardModal(false)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#FAF9F6] text-[#161614] text-[13px] font-medium transition-colors"
                >
                  <PenLine className="w-3.5 h-3.5 text-[#2F483B]" aria-hidden="true" />
                  <span>새 설교 쓰기</span>
                </Link>
              </div>
              <Link
                href="/mypage"
                onClick={() => setShowDashboardModal(false)}
                className="inline-flex items-center gap-1 min-h-[36px] px-2 text-[13px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
              >
                <span>마이페이지</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
