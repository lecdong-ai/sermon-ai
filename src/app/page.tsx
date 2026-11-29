'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  ScrollText,
  Heart,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  Download,
  Music2,
  ShieldCheck,
  MessageSquare,
  Check,
  LayoutDashboard,
  Crown,
  Church,
  X,
  GraduationCap,
  Copy,
  BookMarked,
  ChevronDown,
  Upload,
  Sparkles,
  Share2,
  Store,
  Lock,
  UserCheck,
} from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import { useAuth } from '@/components/AuthProvider';
import AnimatedSacredBackground from '@/components/AnimatedSacredBackground';

type DeskTabId = 'sermon' | 'notion' | 'school' | 'qt' | 'worship';

interface ServiceHubItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  href: string;
  ctaLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  accessLabel: string;
  accessTone: 'emerald' | 'indigo' | 'amber';
  icon: typeof BookOpen;
  iconBg: string;
  iconColor: string;
}

const SERVICE_HUB_ITEMS: ServiceHubItem[] = [
  {
    id: 'sermon',
    title: 'AI 설교 연구 & 6종 가공',
    subtitle: '원고 한 편으로 양육 자료 완성',
    description:
      '설교 원고를 올리면 성도용 요약, 소그룹 나눔 질문, 카드뉴스, 유튜브 대본, 16:9 PPT를 한 번에 정리합니다.',
    href: '/workspace',
    ctaLabel: '설교 워크스페이스 열기',
    secondaryHref: '/advanced',
    secondaryLabel: '말씀 연구실',
    accessLabel: '무료 가입 · 평생 무료',
    accessTone: 'indigo',
    icon: BookOpen,
    iconBg: 'bg-[#EEF2FF]',
    iconColor: 'text-[#3B5BDB]',
  },
  {
    id: 'worship',
    title: '예배 찬양 콘티 & PPT',
    subtitle: '찬양팀과 방송실의 호흡을 하나로',
    description:
      '예배 셋리스트와 조옮김(Key)을 팀원과 공유하고, 성경 구절·찬양 가사 슬라이드를 빠르게 제작합니다.',
    href: '/conti',
    ctaLabel: '예배 콘티 만들기',
    secondaryHref: '/school/ppt-studio',
    secondaryLabel: 'PPT 스튜디오',
    accessLabel: '무료 가입 · 평생 무료',
    accessTone: 'indigo',
    icon: Music2,
    iconBg: 'bg-[#F3E8FF]',
    iconColor: 'text-[#7C3AED]',
  },
  {
    id: 'school',
    title: '교회학교 공지 & 행사',
    subtitle: '교사의 토요일 밤을 가볍게',
    description:
      '유치부~청년부 맞춤 학부모 카카오톡 공지문 작성과 수련회 모바일 접수·QR 출석 체크인을 지원합니다.',
    href: '/school',
    ctaLabel: '교회학교 도구 열기',
    secondaryHref: '/school/notice-writer',
    secondaryLabel: '공지문 작성기',
    accessLabel: '무료 가입 · 평생 무료',
    accessTone: 'indigo',
    icon: GraduationCap,
    iconBg: 'bg-[#ECFDF5]',
    iconColor: 'text-[#15803D]',
  },
  {
    id: 'qt',
    title: '세대별 매일 큐티',
    subtitle: '온 가족이 같은 본문으로 묵상',
    description:
      '어린이부터 장년까지 눈높이에 맞춘 매일 묵상 본문과 가정 식탁 나눔 질문을 바로 읽고 나눌 수 있습니다.',
    href: '/qt',
    ctaLabel: '오늘의 큐티 읽기',
    accessLabel: '비로그인 즉시 이용',
    accessTone: 'emerald',
    icon: Heart,
    iconBg: 'bg-[#FFF1F2]',
    iconColor: 'text-[#E11D48]',
  },
  {
    id: 'notion',
    title: '사역자 세컨드 브레인',
    subtitle: 'PARA 기반 목회 메모·노션 허브',
    description:
      '흩어진 설교 메모, 성도 심방 기록, 교회 일정을 PARA 체계로 정리하는 전용 웹 스튜디오와 노션 템플릿.',
    href: '/notion',
    ctaLabel: '세컨드 브레인 열기',
    secondaryHref: '/qt/templates',
    secondaryLabel: '노션 복제',
    accessLabel: '비로그인 즉시 이용',
    accessTone: 'emerald',
    icon: Crown,
    iconBg: 'bg-[#FEF3C7]',
    iconColor: 'text-[#B45309]',
  },
  {
    id: 'shop',
    title: '묵상 다이어리 & 스토어',
    subtitle: '출판용 묵상 팩 & 노션 템플릿',
    description:
      '교회와 가정에서 출력해 쓰는 성경통독·QT 묵상 팩과 검증된 사역 템플릿 컬렉션을 한곳에서 둘러보세요.',
    href: '/shop',
    ctaLabel: '스토어 둘러보기',
    secondaryHref: '/qt/templates',
    secondaryLabel: '템플릿 라운지',
    accessLabel: '비로그인 둘러보기',
    accessTone: 'amber',
    icon: Store,
    iconBg: 'bg-[#F3EFE8]',
    iconColor: 'text-[#92400E]',
  },
];

const DESK_TABS: { id: DeskTabId; label: string; icon: typeof BookOpen }[] = [
  { id: 'sermon', label: '설교 연구 & 6종 가공', icon: BookOpen },
  { id: 'notion', label: '사역자 세컨드 브레인', icon: Crown },
  { id: 'school', label: '교회학교 공지문', icon: MessageSquare },
  { id: 'qt', label: '세대별 매일 큐티', icon: Heart },
  { id: 'worship', label: '예배 콘티 & PPT', icon: Music2 },
];

const FAQ_ITEMS = [
  {
    question: 'AI가 설교 원고를 대신 써 주는 방식인가요?',
    answer:
      '아닙니다. 설교는 하나님과 목회자 간의 깊은 기도와 묵상에서 나오는 고유한 영적 열매입니다. Bunker 목양은 목회자가 직접 작성하신 설교 원고의 맥락을 존중하여, 소그룹 나눔 질문·성도용 요약문·카드뉴스·예배 PPT 등 사역에 꼭 필요한 2차 양육 자료로 정리해 드리는 연구 보조 도구입니다.',
  },
  {
    question: '정말 모든 기능이 평생 무료인가요?',
    answer:
      '네, 그렇습니다. Bunker 목양은 한국 교회를 섬기기 위해 시작된 비영리 사역 프로젝트입니다. 작은 개척교회나 농어촌 교회의 교역자와 주일학교 교사도 재정적 부담 없이 사용하실 수 있도록 카드 등록이나 유료 전환 없이 평생 무료로 개방합니다.',
  },
  {
    question: '올린 설교 원고와 성도 정보는 안전하게 보호되나요?',
    answer:
      '모든 데이터는 암호화되어 전송·보관되며 오직 목회자님 개인 계정에서만 열람할 수 있습니다. 업로드하신 설교 원고와 사역 메모는 외부에 공개되거나 상업적 AI 모델 재학습에 사용되지 않으니 안심하고 이용하셔도 됩니다.',
  },
  {
    question: '한글(.hwp) 파일이나 스마트폰에서도 사용할 수 있나요?',
    answer:
      '현재 설교 원고 업로드는 PDF, DOCX, TXT 형식을 지원합니다. 한글(.hwp) 문서는 한글 프로그램에서 "다른 이름으로 저장 → PDF 또는 DOCX"로 저장해 올리시면 정확하게 인식됩니다. 매일 큐티, 공지문 작성, 찬양 콘티 공유는 스마트폰 브라우저에서도 편하게 이용하실 수 있습니다.',
  },
];

const UPLOAD_STEPS = [
  {
    step: '01',
    title: '원고 올리기',
    desc: 'PDF · DOCX · TXT 설교 원고 파일을 선택하거나 끌어다 놓으세요.',
    icon: Upload,
  },
  {
    step: '02',
    title: '6종 자동 가공',
    desc: '성도용 요약, 소그룹 질문, 카드뉴스, 대본, PPT 초안을 자동 정리합니다.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: '노션·PPT 바로 활용',
    desc: '서식 그대로 노션에 1초 복사하거나 예배 슬라이드로 바로 내려받으세요.',
    icon: Share2,
  },
];

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<DeskTabId>('sermon');
  const [showDashboardModal, setShowDashboardModal] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const isLoggedIn = !loading && !!user;
  const userName = user?.user_metadata?.name as string | undefined;

  useEffect(() => {
    if (!showDashboardModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowDashboardModal(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDashboardModal]);

  const handleUploadSuccess = (sermonId: string) => {
    router.push(`/workspace?id=${sermonId}`);
  };

  const handleCopySnippet = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const getAccessBadgeClass = (tone: ServiceHubItem['accessTone']) => {
    if (tone === 'emerald') {
      return 'bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]';
    }
    if (tone === 'amber') {
      return 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]';
    }
    return 'bg-[#EEF2FF] text-[#3B5BDB] border border-[#DBE4FF]';
  };

  return (
    <div className="relative min-h-screen font-sans break-keep selection:bg-[#F5B942]/25 selection:text-[#F8F6F1]">
      {/* Subtle candlelight study background behind dark sections */}
      <AnimatedSacredBackground />

      {/* ════════════════════════════════════════════════════════════
          1. HERO SECTION — Warm Pastoral Study (Deep Ink Navy)
         ════════════════════════════════════════════════════════════ */}
      <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-20 md:pt-20 md:pb-24 text-[#F8F6F1] overflow-hidden">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          {/* Calm Editorial Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[#E2E8F0] text-xs sm:text-sm font-medium backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-[#F5B942]" aria-hidden="true" />
            <span>한국 교회를 섬기는 비영리 사역 연구실 · 100% 영구 무료</span>
          </div>

          {/* Headline */}
          <h1 className="mt-7 text-3xl sm:text-5xl md:text-[3.5rem] font-extrabold tracking-tight leading-[1.24] text-[#F8F6F1]">
            말씀을 연구하고 영혼을 돌보는 일에만,
            <br className="hidden sm:inline" />{' '}
            <span className="text-[#F5B942]">온전히 마음을 쏟으실 수 있도록.</span>
          </h1>

          {/* Subcopy */}
          <p className="mt-6 text-base sm:text-lg text-[#C5CEDE] leading-relaxed max-w-2xl mx-auto font-normal">
            토요일 밤 설교 원고의 깊은 묵상부터 주일학교 학부모 공지, 예배 찬양 콘티, 온 가족 매일 큐티까지 —
            반복되는 문서 작업은 덜어내고 목양의 본질에 머무르실 수 있게 돕습니다.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-9 flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-3.5 max-w-md sm:max-w-none mx-auto">
            {!isLoggedIn ? (
              <a
                href="#demo-upload"
                className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-base shadow-lg shadow-[#F5B942]/15 active:scale-[0.99] transition-all"
              >
                <BookOpen className="w-5 h-5 text-[#0B1020]" />
                <span>설교 원고 1초 체험하기</span>
                <ArrowRight className="w-4 h-4 text-[#0B1020]" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setShowDashboardModal(true)}
                className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-base shadow-lg shadow-[#F5B942]/15 active:scale-[0.99] transition-all"
              >
                <LayoutDashboard className="w-5 h-5 text-[#0B1020]" />
                <span>사역 대시보드 바로가기</span>
                <ArrowRight className="w-4 h-4 text-[#0B1020]" />
              </button>
            )}

            <Link
              href="/notion"
              className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-6 py-3.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] text-[#F8F6F1] font-semibold text-base border border-white/15 active:scale-[0.99] transition-all"
            >
              <Crown className="w-4 h-4 text-[#F5B942]" />
              <span>사역자 세컨드 브레인 열기</span>
              <ArrowUpRight className="w-4 h-4 text-[#9CA7BC]" />
            </Link>
          </div>

          {/* Calm Trust Highlights */}
          <div className="mt-9 pt-7 border-t border-white/10 flex flex-wrap justify-center items-center gap-x-8 gap-y-3 text-sm text-[#9CA7BC] font-medium">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>큐티·세컨드 브레인 비로그인 즉시 이용</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>신용카드 등록·유료 전환 없음</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>개척교회·주일학교 현장 맞춤 설계</span>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          2. TASK-FIRST SERVICE HUB — Warm Ivory Editorial Surface
         ════════════════════════════════════════════════════════════ */}
      <section
        id="ministry-hub"
        className="relative bg-[#FAF8F4] text-[#1A1D24] py-16 sm:py-20 md:py-24 border-y border-[#E6E0D6]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B45309]">
                MINISTRY WORKSPACE HUB
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#1A1D24] leading-tight">
                오늘 어떤 사역을 준비하시나요?
              </h2>
              <p className="text-sm sm:text-base text-[#525866] leading-relaxed">
                찾아 헤맬 필요 없이 지금 필요한 도구를 바로 열어보세요. 모든 핵심 기능은 무료로 제공됩니다.
              </p>
            </div>
            {isLoggedIn && (
              <button
                type="button"
                onClick={() => setShowDashboardModal(true)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F3EFE8] text-[#1A1D24] text-sm font-semibold border border-[#E6E0D6] shadow-xs transition-colors self-start md:self-auto"
              >
                <LayoutDashboard className="w-4 h-4 text-[#3B5BDB]" />
                <span>빠른 이동 메뉴 열기</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICE_HUB_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="group bg-white rounded-2xl border border-[#E6E0D6] hover:border-[#CFC6B8] p-6 flex flex-col justify-between shadow-card hover:shadow-elevated transition-all duration-200"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getAccessBadgeClass(
                          item.accessTone
                        )}`}
                      >
                        {item.accessLabel}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold text-[#1A1D24] tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-xs font-semibold text-[#7A7265]">{item.subtitle}</p>
                      <p className="text-sm text-[#525866] leading-relaxed pt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F0ECE4] flex items-center justify-between gap-2">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#1A1D24] hover:text-[#3B5BDB] transition-colors"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>

                    {item.secondaryHref && item.secondaryLabel && (
                      <Link
                        href={item.secondaryHref}
                        className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F3EFE8] hover:bg-[#EAE3D7] text-xs font-semibold text-[#525866] hover:text-[#1A1D24] transition-colors shrink-0"
                      >
                        {item.secondaryLabel}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          3. LIVE MINISTRY DESK — Interactive 5-Tab Showcase (Deep Ink)
         ════════════════════════════════════════════════════════════ */}
      <section className="relative bg-[#0F1629] text-[#F8F6F1] py-16 sm:py-20 md:py-24 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <p className="text-xs font-bold text-[#F5B942] tracking-[0.14em] uppercase">
              LIVE MINISTRY DESK
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#F8F6F1] tracking-tight">
              실제 사역 현장의 서식을 미리 살펴보세요
            </h2>
            <p className="text-sm sm:text-base text-[#9CA7BC] leading-relaxed">
              복잡한 설정 없이, 목회 현장에서 바로 쓰이는 5가지 결과물을 탭으로 눌러 확인해 보세요.
            </p>
          </div>

          {/* Mobile-Friendly Scrollable Tab Bar */}
          <div className="relative -mx-5 px-5 sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="사역 도구 미리보기 탭"
              className="flex items-center justify-start lg:justify-center gap-2 overflow-x-auto pb-2"
            >
              {DESK_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold shrink-0 transition-all ${
                      isActive
                        ? 'bg-[#F5B942] text-[#0B1020] shadow-md shadow-[#F5B942]/15'
                        : 'bg-[#151D33] text-[#C5CEDE] border border-white/10 hover:bg-white/10 hover:text-[#F8F6F1]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#0B1020]' : 'text-[#9CA7BC]'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Preview Canvas */}
          <div className="rounded-3xl border border-white/10 bg-[#151D33] shadow-2xl p-6 sm:p-8 md:p-10">
            {/* TAB 1: 설교 연구 & 6종 가공 */}
            {activeTab === 'sermon' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-5 text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-200 text-xs font-bold border border-indigo-400/25">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>설교 준비의 품격을 지키는 연구실</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8F6F1] leading-snug">
                    원고 한 편으로 완성되는
                    <br />
                    6가지 목회 양육 자료
                  </h3>
                  <p className="text-sm text-[#C5CEDE] leading-relaxed">
                    작성하신 설교문(PDF · DOCX · TXT)을 올리면 본문의 성경적 원맥을 정리하고,
                    성도용 요약문, 구역·소그룹 나눔 질문, 교회 SNS 카드뉴스, 유튜브 쇼츠 대본까지 서식 그대로 완성합니다.
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>박영선·로이드존스·존 파이퍼 강해 모델 기반 연구 지원</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>노션(Notion)에 1초 만에 붙여넣는 서식 보존 복사</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>설교 대필이 아닌, 목회자 원고 기반 2차 양육 설계</span>
                    </li>
                  </ul>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      href="/workspace"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm transition-all"
                    >
                      <span>이 기능 바로 써보기</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/advanced"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-[#F8F6F1] font-semibold text-sm border border-white/10 transition-all"
                    >
                      <span>말씀 연구실</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0B1020] rounded-2xl border border-white/10 p-5 sm:p-6 space-y-4 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-300/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                      <span className="text-[#C5CEDE] font-medium ml-1.5">
                        로마서 8:28 설교 연구 프로젝트
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F5B942]/15 text-[#F5B942] font-semibold">
                      6종 가공 완료
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-[#151D33]/90 p-4 rounded-xl border border-white/[0.08] space-y-1.5">
                      <span className="text-xs font-bold text-indigo-300">소그룹 나눔 질문 1선</span>
                      <p className="text-sm text-[#F8F6F1] leading-relaxed">
                        &ldquo;우리의 연약함에도 불구하고, 하나님이 모든 것을 합력하여 선을 이루셨던 개인적인 은혜의 순간은 언제였습니까?&rdquo;
                      </p>
                    </div>

                    <div className="bg-[#151D33]/90 p-4 rounded-xl border border-white/[0.08] space-y-1.5">
                      <span className="text-xs font-bold text-emerald-300">
                        교회 인스타그램 카드뉴스 헤드라인
                      </span>
                      <p className="text-sm text-[#F8F6F1] leading-relaxed">
                        &ldquo;지금 겪는 고난의 조각도, 하나님의 손에서는 거룩한 퍼즐이 됩니다.&rdquo;
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#9CA7BC]">
                      <span>노션(Notion) 콜아웃·목록 서식 100% 호환</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopySnippet('로마서 8:28 소그룹 나눔 및 설교 요약 예시', 'sermon')
                        }
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#F8F6F1] font-semibold transition-all"
                      >
                        {copiedKey === 'sermon' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedKey === 'sermon' ? '복사 완료!' : '노션 서식 복사 체험'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: 사역자 세컨드 브레인 */}
            {activeTab === 'notion' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-5 text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5B942]/15 text-[#F5B942] text-xs font-bold border border-[#F5B942]/30">
                    <Crown className="w-3.5 h-3.5" />
                    <span>노션 기반 마스터 워크스페이스 · 비로그인 이용</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8F6F1] leading-snug">
                    흩어진 모든 목회 메모를
                    <br />
                    PARA 구조로 단번에 정리
                  </h3>
                  <p className="text-sm text-[#C5CEDE] leading-relaxed">
                    노트북, 카톡, 수첩에 흩어져 있던 설교 원고, 성도 심방 기록, 행사 기획, 찬양 콘티를
                    검증된 PARA(Projects, Areas, Resources, Archives) 체계로 묶어낸 사역자 전용 템플릿과 웹 스튜디오입니다.
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>성경 66권 주석 &amp; 설교 아카이브 1:1 매핑 데이터베이스</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>설치 없이 바로 쓰는 전용 웹 스튜디오(/notion) 제공</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>1초 복제 가능한 공식 노션 템플릿 무료 배포</span>
                    </li>
                  </ul>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      href="/notion"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm transition-all"
                    >
                      <span>이 기능 바로 써보기</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/qt/templates"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-[#F8F6F1] font-semibold text-sm border border-white/10 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>노션 템플릿 복제</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0B1020] rounded-2xl border border-white/10 p-5 sm:p-6 space-y-4 text-left">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5 text-xs">
                    <span className="font-bold text-[#F8F6F1]">Bunker 사역자 세컨드 브레인 DB</span>
                    <span className="text-[#9CA7BC] font-mono">PARA MASTER HUB</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="p-4 rounded-xl bg-[#151D33]/90 border border-white/[0.08] space-y-1">
                      <span className="text-xs font-bold text-indigo-300">PROJECTS</span>
                      <p className="font-bold text-[#F8F6F1]">가을 특별 새벽기도회</p>
                      <p className="text-xs text-[#9CA7BC]">설교 10회차 원고 · 포스터 · 기도표</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#151D33]/90 border border-white/[0.08] space-y-1">
                      <span className="text-xs font-bold text-emerald-300">AREAS</span>
                      <p className="font-bold text-[#F8F6F1]">3교구 심방 &amp; 기도제목</p>
                      <p className="text-xs text-[#9CA7BC]">가정별 심방 일지 · 응답 기록</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#151D33]/90 border border-white/[0.08] space-y-1">
                      <span className="text-xs font-bold text-[#F5B942]">RESOURCES</span>
                      <p className="font-bold text-[#F8F6F1]">성경 66권 주석 연구</p>
                      <p className="text-xs text-[#9CA7BC]">헬라어·히브리어 원어 단어장</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#151D33]/90 border border-white/[0.08] space-y-1">
                      <span className="text-xs font-bold text-purple-300">ARCHIVES</span>
                      <p className="font-bold text-[#F8F6F1]">지난 3년간의 절기 설교</p>
                      <p className="text-xs text-[#9CA7BC]">부활절·성탄절 원고 보관함</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: 교회학교 스마트 공지문 */}
            {activeTab === 'school' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-5 text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-200 text-xs font-bold border border-emerald-400/25">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>주일학교 교사의 토요일 밤을 지키는 도구</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8F6F1] leading-snug">
                    학부모 카카오톡 공지문과
                    <br />
                    수련회 모바일 접수를 3분 만에
                  </h3>
                  <p className="text-sm text-[#C5CEDE] leading-relaxed">
                    문자, 카카오톡 알림 문구, 가정통신문 등 부서별·상황별 맞춤 안내문을 자동 작성하고,
                    학부모님이 스마트폰에서 터치 한 번으로 등록하는 참가 신청 링크를 제공합니다.
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>유치부·초등부·청소년부·청년부 4대 부서 맞춤 톤앤매너</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>수련회·성경학교 현장 QR 모바일 출석 체크인 지원</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>참석자 명단 엑셀(CSV) 1-클릭 다운로드</span>
                    </li>
                  </ul>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      href="/school/notice-writer"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm transition-all"
                    >
                      <span>이 기능 바로 써보기</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/school"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-[#F8F6F1] font-semibold text-sm border border-white/10 transition-all"
                    >
                      <span>교회학교 홈</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0B1020] rounded-2xl border border-white/10 p-5 sm:p-6 space-y-4 text-left">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5 text-xs">
                    <span className="font-bold text-[#F8F6F1]">카카오톡 학부모 공지문 미리보기</span>
                    <span className="text-emerald-300 font-semibold">복사 즉시 전송 가능</span>
                  </div>

                  <div className="bg-[#FAE100] text-[#1A1D24] p-4 sm:p-5 rounded-2xl rounded-tl-sm space-y-2.5 max-w-md shadow-md text-sm leading-relaxed">
                    <p className="font-bold text-sm">[유초등부 여름성경학교 신청 안내]</p>
                    <p className="text-xs sm:text-sm">
                      샬롬, 학부모님! 무더운 여름, 우리 아이들의 영적 성장을 위한 여름성경학교가 열립니다.
                    </p>
                    <div className="bg-black/[0.07] p-3 rounded-xl text-xs space-y-1 font-medium">
                      <p>• 일시: 8월 14일(토) ~ 15일(주일)</p>
                      <p>• 주제: 믿음의 모험을 떠나요 (히브리서 11:1)</p>
                      <p>• 모바일 신청: bunker.ai.kr/school</p>
                    </div>
                    <p className="text-xs text-[#374151]">기도로 함께 동역해 주시길 부탁드립니다.</p>
                  </div>

                  <div className="flex items-center justify-end pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopySnippet('유초등부 여름성경학교 카카오톡 공지문 예시', 'school')
                      }
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#F8F6F1] text-xs font-semibold transition-all"
                    >
                      {copiedKey === 'school' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'school' ? '복사 완료!' : '카카오톡 서식 복사 체험'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: 세대별 매일 큐티 */}
            {activeTab === 'qt' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-5 text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-200 text-xs font-bold border border-rose-400/25">
                    <Heart className="w-3.5 h-3.5" />
                    <span>가정과 온 성도를 위한 말씀 서재 · 비로그인 이용</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8F6F1] leading-snug">
                    온 가족이 같은 본문으로
                    <br />
                    매일 묵상하고 식탁에서 나눕니다
                  </h3>
                  <p className="text-sm text-[#C5CEDE] leading-relaxed">
                    어린 자녀의 눈높이에 맞춘 질문부터 청소년, 장년을 위한 깊이 있는 묵상 해설까지
                    날마다 같은 본문으로 채워지는 세대 통합 큐티 아카이브와 출력용 묵상 팩을 제공합니다.
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>유치부·초등부·청소년·장년 4단계 묵상 본문 매일 제공</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>가정 식탁 나눔 질문 &amp; 카카오톡 은혜 나눔 카드</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>출력하여 바로 쓰는 QT 묵상 다이어리 팩 연동</span>
                    </li>
                  </ul>
                  <div className="pt-2">
                    <Link
                      href="/qt"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm transition-all"
                    >
                      <span>이 기능 바로 써보기</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0B1020] rounded-2xl border border-white/10 p-5 sm:p-6 space-y-4 text-left">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5 text-xs">
                    <span className="font-bold text-[#F8F6F1]">오늘의 말씀과 묵상</span>
                    <span className="text-[#F5B942] font-semibold">시편 23편 1–3절</span>
                  </div>
                  <div className="p-5 rounded-xl bg-[#151D33]/90 border border-white/[0.08] space-y-3.5">
                    <p className="text-base font-serif font-medium text-[#FDE68A] leading-relaxed">
                      &ldquo;여호와는 나의 목자시니 내게 부족함이 없으리로다. 그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다.&rdquo;
                    </p>
                    <div className="pt-3 border-t border-white/10 space-y-2 text-sm text-[#C5CEDE]">
                      <p>
                        <strong className="text-[#F8F6F1]">오늘의 한 줄 묵상:</strong> 목자 되신 주님께 나의 염려를 맡길 때, 영혼에 비로소 참된 쉼이 시작됩니다.
                      </p>
                      <p className="text-xs text-[#9CA7BC]">
                        식탁 나눔 질문 · 오늘 하루 하나님께 가장 먼저 맡기고 싶은 마음의 짐은 무엇인가요?
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: 예배 콘티 & PPT */}
            {activeTab === 'worship' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-5 text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 text-purple-200 text-xs font-bold border border-purple-400/25">
                    <Music2 className="w-3.5 h-3.5" />
                    <span>찬양팀과 방송실의 호흡을 잇다</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8F6F1] leading-snug">
                    은혜로운 찬양 선곡부터
                    <br />
                    예배 슬라이드까지 10분 완성
                  </h3>
                  <p className="text-sm text-[#C5CEDE] leading-relaxed">
                    예배 주제에 맞춘 찬양 곡별 조옮김(Key), 송폼, 레퍼런스 링크를 팀원들과 실시간으로 공유하고,
                    성경 구절과 가사를 담은 깔끔한 16:9 와이드 PPT를 클릭 한 번으로 내려받습니다.
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>찬양팀원을 위한 모바일 콘티 공유 링크 생성</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>예배 봉독 성경 구절 &amp; 가사 자동 슬라이드 분할 PPT</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                      <span>절기별·주제별 찬양 곡 데이터베이스 보관</span>
                    </li>
                  </ul>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      href="/conti"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm transition-all"
                    >
                      <span>이 기능 바로 써보기</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/school/ppt-studio"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-[#F8F6F1] font-semibold text-sm border border-white/10 transition-all"
                    >
                      <span>PPT 스튜디오</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0B1020] rounded-2xl border border-white/10 p-5 sm:p-6 space-y-3.5 text-left">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5 text-xs">
                    <span className="font-bold text-[#F8F6F1]">주일 예배 찬양 콘티 (셋리스트)</span>
                    <span className="text-purple-300 font-semibold">16:9 PPT 바로 생성</span>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    {[
                      { num: 1, title: '꽃들도 (Flowers)', key: 'Key: G → A', note: '경배 · 인트로 잔잔하게' },
                      { num: 2, title: '은혜 아니면 (Grace Alone)', key: 'Key: C', note: '회중 찬양 · 후렴 2회' },
                      { num: 3, title: '주 은혜임을 (Lord, It Is Your Grace)', key: 'Key: D', note: '말씀 전 결단 찬양' },
                    ].map((song) => (
                      <div
                        key={song.num}
                        className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-[#151D33]/90 border border-white/[0.08]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-white/10 text-xs font-bold flex items-center justify-center text-[#F5B942] shrink-0">
                            {song.num}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#F8F6F1] truncate">{song.title}</p>
                            <p className="text-xs text-[#9CA7BC]">{song.note}</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-md bg-purple-500/15 text-purple-200 border border-purple-400/20">
                          {song.key}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          4. 1-SECOND SERMON UPLOAD EXPERIENCE (#demo-upload)
         ════════════════════════════════════════════════════════════ */}
      <section
        id="demo-upload"
        className="relative scroll-mt-20 bg-[#0B1020]/95 text-[#F8F6F1] py-16 sm:py-20 md:py-24 border-b border-white/10"
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <p className="text-xs font-bold text-[#F5B942] tracking-[0.14em] uppercase">
              1-SECOND SERMON WORKFLOW
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#F8F6F1] tracking-tight">
              지금 설교 원고 파일 하나만 올려보세요
            </h2>
            <p className="text-sm sm:text-base text-[#C5CEDE] leading-relaxed">
              준비하신 설교 원고(PDF · DOCX · TXT)를 올리면 소그룹 나눔지부터 카드뉴스, 예배 PPT 초안까지 한 번에 정리됩니다.
            </p>
          </div>

          {/* 3-Step Visual Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {UPLOAD_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl bg-[#151D33]/80 border border-white/10 flex items-start gap-4 text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F5B942]/15 border border-[#F5B942]/25 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#F5B942]" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#F5B942]">{item.step}</span>
                      <h3 className="text-sm sm:text-base font-bold text-[#F8F6F1]">{item.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#9CA7BC] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Upload Sandbox Container */}
          <div className="max-w-2xl mx-auto rounded-3xl border border-white/10 bg-[#151D33] p-6 sm:p-8 shadow-2xl">
            {isLoggedIn ? (
              <FileUpload onSuccess={handleUploadSuccess} dark />
            ) : (
              <div className="space-y-6 text-center py-3">
                <div className="w-14 h-14 rounded-2xl bg-[#F5B942]/15 border border-[#F5B942]/25 flex items-center justify-center mx-auto">
                  <ScrollText className="w-7 h-7 text-[#F5B942]" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg sm:text-xl font-bold text-[#F8F6F1]">
                    이메일 로그인 한 번으로 무제한 무료 가공
                  </h3>
                  <p className="text-sm text-[#C5CEDE] leading-relaxed max-w-md mx-auto">
                    목회자님의 설교 원고를 안전하게 개인 보관함에 저장하기 위해 간단한 무료 로그인 후 업로드를 시작합니다.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#C5CEDE]">
                  <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">
                    지원 형식: PDF · DOCX · TXT
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">
                    한글(.hwp)은 PDF 저장 후 업로드
                  </span>
                </div>

                <div className="pt-1 flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-3">
                  <Link
                    href="/login?redirect=/#demo-upload"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm sm:text-base shadow-lg shadow-[#F5B942]/15 active:scale-[0.99] transition-all"
                  >
                    <span>무료로 시작하고 원고 올리기</span>
                    <ArrowRight className="w-4 h-4 text-[#0B1020]" />
                  </Link>
                  <Link
                    href="/qt"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 py-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-[#F8F6F1] font-semibold text-sm border border-white/10 transition-all"
                  >
                    <span>로그인 없이 큐티 먼저 보기</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Privacy & Reassurance Footer inside card */}
            <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-2 text-xs text-[#9CA7BC]">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>원고는 암호화되어 본인 계정에서만 열람</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>외부 공개 및 AI 모델 재학습 미사용</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          5. MINISTRY MANIFESTO & ACCORDION FAQ — Warm Ivory Editorial
         ════════════════════════════════════════════════════════════ */}
      <section className="relative bg-[#FAF8F4] text-[#1A1D24] py-16 sm:py-20 md:py-24 border-b border-[#E6E0D6]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-20">
          {/* Part A: Pastoral Manifesto */}
          <div className="space-y-10">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <p className="text-xs font-bold text-[#B45309] tracking-[0.14em] uppercase">
                OUR MINISTRY PROMISE
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#1A1D24] leading-snug">
                &ldquo;기술은 결코 성령의 감동과
                <br className="hidden sm:inline" /> 목회자의 눈물을 대신할 수 없습니다.&rdquo;
              </h2>
              <p className="text-sm sm:text-base text-[#525866] leading-relaxed">
                우리는 설교를 기계로 대체하려는 것이 아닙니다. 목회자가 말씀을 묵상하고 영혼을 심방하는 본질적인 목양의 시간에 머무르실 수 있도록, 반복되는 문서 작업과 행정의 짐을 덜어드리는 묵묵한 도구가 되고자 합니다.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
              {[
                {
                  num: '01',
                  title: '말씀의 권위와 깊이 보존',
                  body: '단순 요약이나 임의 생성이 아닌, 목회자가 작성하신 성경 원맥과 강해 모델의 맥락을 존중하여 2차 양육 자료로 확장합니다.',
                },
                {
                  num: '02',
                  title: '목회 현장 1:1 밀착 서식',
                  body: '노션 서식 100% 보존 복사, 학부모 카카오톡 공지문, 16:9 예배 슬라이드 등 주일 사역 현장에서 바로 쓰이는 실무 서식을 제공합니다.',
                },
                {
                  num: '03',
                  title: '재정적 장벽 없는 영구 무료',
                  body: '작은 개척교회도, 시골 교회의 유일한 교사도 비용 부담 없이 최고의 사역 도구를 누리실 수 있도록 평생 무료로 운영합니다.',
                },
              ].map((pillar) => (
                <div
                  key={pillar.num}
                  className="p-6 rounded-2xl bg-white border border-[#E6E0D6] space-y-3 shadow-card"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-mono font-bold text-sm">
                    {pillar.num}
                  </div>
                  <h3 className="text-base font-bold text-[#1A1D24]">{pillar.title}</h3>
                  <p className="text-sm text-[#525866] leading-relaxed">{pillar.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Part B: Concise Accordion FAQ */}
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A1D24] tracking-tight">
                자주 묻는 질문
              </h2>
              <p className="text-sm text-[#525866]">
                사역자분들이 가장 자주 물어보시는 궁금증을 정리했습니다.
              </p>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.question}
                    className={`rounded-2xl border bg-white transition-colors ${
                      isOpen ? 'border-[#D4C8B6] shadow-card' : 'border-[#E6E0D6]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#1A1D24]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#7A7265] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#B45309]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-0 text-sm text-[#525866] leading-relaxed border-t border-[#F3EFE8]">
                        <p className="pt-3.5">{item.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="text-center pt-2">
              <Link
                href="/support"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-semibold text-[#525866] hover:text-[#1A1D24] transition-colors"
              >
                <span>비영리 사역 후원 및 운영 안내 보기</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          6. GENTLE CLOSING INVITATION (Deep Ink Navy)
         ════════════════════════════════════════════════════════════ */}
      <section className="relative bg-[#0F1629] text-[#F8F6F1] py-16 sm:py-20 text-center">
        <div className="max-w-2xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-[#F5B942]/15 border border-[#F5B942]/25 flex items-center justify-center mx-auto text-[#F5B942]">
            <Church className="w-6 h-6" />
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#F8F6F1] leading-snug">
            오늘도 묵묵히 사역의 자리를 지키시는
            <br className="hidden sm:inline" /> 당신의 수고를 깊이 응원합니다.
          </h2>

          <p className="text-sm sm:text-base text-[#C5CEDE] leading-relaxed">
            번잡한 행정 노동은 Bunker에 맡기시고,
            <br className="hidden sm:inline" /> 오직 기도와 말씀, 영혼을 돌보는 기쁨을 회복하세요.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-3.5">
            {isLoggedIn ? (
              <button
                type="button"
                onClick={() => setShowDashboardModal(true)}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm sm:text-base shadow-lg shadow-[#F5B942]/15 transition-all"
              >
                <span>사역 대시보드 열기</span>
                <ArrowRight className="w-4 h-4 text-[#0B1020]" />
              </button>
            ) : (
              <Link
                href="/login?redirect=/"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] font-bold text-sm sm:text-base shadow-lg shadow-[#F5B942]/15 transition-all"
              >
                <span>무료로 시작하기</span>
                <ArrowRight className="w-4 h-4 text-[#0B1020]" />
              </Link>
            )}
            <Link
              href="/notion"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] text-[#F8F6F1] font-semibold text-sm sm:text-base border border-white/15 transition-all"
            >
              <span>세컨드 브레인 스튜디오 열기</span>
              <ArrowUpRight className="w-4 h-4 text-[#9CA7BC]" />
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          7. LOGGED-IN DASHBOARD QUICK-LAUNCHER MODAL
         ════════════════════════════════════════════════════════════ */}
      {showDashboardModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboard-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowDashboardModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#0F1629] border border-white/15 p-6 sm:p-7 shadow-2xl text-left max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="space-y-1">
                {userName && (
                  <p className="text-xs font-semibold text-[#F5B942] flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>샬롬, {userName}님</span>
                  </p>
                )}
                <h3
                  id="dashboard-modal-title"
                  className="text-lg font-extrabold text-[#F8F6F1]"
                >
                  어느 사역 공간으로 이동할까요?
                </h3>
                <p className="text-xs sm:text-sm text-[#9CA7BC]">
                  원하시는 도구를 선택하면 바로 작업 화면이 열립니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDashboardModal(false)}
                className="w-11 h-11 rounded-xl bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-[#9CA7BC] hover:text-[#F8F6F1] transition-colors shrink-0"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  href: '/dashboard',
                  title: '설교 대시보드',
                  desc: '설교 원고 분석 · 6종 가공',
                  icon: LayoutDashboard,
                  iconWrap: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/25',
                },
                {
                  href: '/advanced',
                  title: '말씀 연구실',
                  desc: '설교 프로젝트 · 본문 연구',
                  icon: ScrollText,
                  iconWrap: 'bg-purple-500/20 text-purple-300 border-purple-400/25',
                },
                {
                  href: '/school',
                  title: '교회학교 솔루션',
                  desc: '공지문 · 행사 모바일 체크인',
                  icon: GraduationCap,
                  iconWrap: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/25',
                },
                {
                  href: '/qt',
                  title: '큐티 아카이브',
                  desc: '세대별 매일 묵상 · 나눔 카드',
                  icon: BookMarked,
                  iconWrap: 'bg-rose-500/20 text-rose-300 border-rose-400/25',
                },
                {
                  href: '/conti',
                  title: '예배 콘티',
                  desc: '찬양 셋리스트 · 악보집 관리',
                  icon: Music2,
                  iconWrap: 'bg-sky-500/20 text-sky-300 border-sky-400/25',
                },
                {
                  href: '/notion',
                  title: '세컨드 브레인',
                  desc: 'PARA 목회 워크스페이스',
                  icon: Crown,
                  iconWrap: 'bg-[#F5B942]/20 text-[#F5B942] border-[#F5B942]/30',
                },
              ].map((hub) => {
                const Icon = hub.icon;
                return (
                  <Link
                    key={hub.href}
                    href={hub.href}
                    onClick={() => setShowDashboardModal(false)}
                    className="group flex items-start gap-3 p-3.5 rounded-2xl bg-[#151D33] border border-white/10 hover:border-[#F5B942]/50 hover:bg-white/[0.08] transition-all"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${hub.iconWrap}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#F8F6F1] group-hover:text-[#F5B942] transition-colors">
                        {hub.title}
                      </h4>
                      <p className="text-xs text-[#9CA7BC] mt-0.5 leading-snug">{hub.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/workspace"
                onClick={() => setShowDashboardModal(false)}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] text-sm font-bold transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>설교 원고 바로 올리기</span>
              </Link>
              <Link
                href="/mypage"
                onClick={() => setShowDashboardModal(false)}
                className="inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#C5CEDE] hover:text-[#F8F6F1] transition-colors"
              >
                <span>마이페이지</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
