'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, ArrowRight, BookOpen, FileText, Network, Archive, BarChart3, Layers } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

const DEMO_PROJECTS = [
  {
    id: 'demo-1',
    title: '성령 안에 있는 생명',
    passage: '롬 8:1-11',
    status: 'completed' as const,
    wordCount: 5240,
    coreMessage: '성령께서 그리스도 안에서 우리에게 주시는 생명의 자유와 능력',
    themeNames: ['성령', '자유', '생명'],
    sermonDate: '2026-06-14',
    seriesName: '로마서 강해',
  },
  {
    id: 'demo-2',
    title: '은혜로 구원 받은 자',
    passage: '엡 2:1-10',
    status: 'completed' as const,
    wordCount: 5100,
    coreMessage: '우리는 행위로 말미암지 않고 오직 은혜로 믿음을 통해 구원을 받았으며, 이는 하나님이 예비하신 선한 일을 행하게 하심이다.',
    themeNames: ['은혜', '구원', '새창조'],
    sermonDate: '2025-09-14',
    seriesName: '에베소서 강해',
  },
  {
    id: 'demo-3',
    title: '여호와는 나의 목자',
    passage: '시 23:1-6',
    status: 'completed' as const,
    wordCount: 3560,
    coreMessage: '여호와는 나의 목자시니 내게 부족함이 없으며, 사망의 음침한 골짜기로 다닐지라도 해를 두려워하지 않을 것은 주께서 나와 함께 하심이다.',
    themeNames: ['인도', '보호', '공급'],
    sermonDate: '2025-03-30',
  },
]

const DEMO_INSIGHTS = [
  { label: '누적 설교', value: '24', icon: FileText },
  { label: '자료 정리', value: '89', icon: Layers },
  { label: '시리즈', value: '4', icon: BookOpen },
  { label: '연구 노트', value: '156', icon: Archive },
]

export default function PreviewPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  const handleLocked = () => {
    if (user) {
      router.push('/advanced')
    } else {
      setShowUpgradeModal(true)
    }
  }

  return (
    <div className="flex h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      {/* Left Sidebar (WordPress Stone) */}
      <aside className="hidden md:flex w-60 bg-[#F4F1EA] border-r border-[#E6E2D9] flex-col shrink-0 h-full">
        <div className="px-5 py-5 border-b border-[#E6E2D9]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#161614] flex items-center justify-center text-white">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
            <h1 className="font-editorial text-[15px] font-semibold tracking-tight text-[#161614]">말씀 연구실</h1>
          </div>
          <p className="text-[11px] text-[#8C877E] mt-1 font-medium">목회자를 위한 설교 서재</p>
        </div>

        <div className="px-5 py-2.5 border-b border-[#E6E2D9] bg-[#F2F6F4]">
          <span className="text-[11px] font-semibold text-[#2F483B]">둘러보기 모드</span>
        </div>

        <div className="flex-1 py-4 px-4 space-y-1">
          {['대시보드', '프로젝트', '성경 연구', '설교 준비', '원고 작성', '시리즈', '지식 그래프', '노트'].map((item) => (
            <button
              key={item}
              onClick={handleLocked}
              className="w-full text-left text-[13px] text-[#57534E] hover:text-[#161614] hover:bg-[#EAE5DA]/60 px-3 py-2 rounded-md flex items-center justify-between group transition-colors"
            >
              <span>{item}</span>
              <Lock className="w-3 h-3 text-[#8C877E] group-hover:text-[#57534E]" />
            </button>
          ))}
        </div>

        <div className="px-4 py-4 border-t border-[#E6E2D9]">
          <button
            onClick={() => router.push('/')}
            className="w-full text-left px-3 py-2 text-[12.5px] text-[#57534E] hover:text-[#161614] hover:bg-[#EAE5DA]/60 rounded-md transition-colors flex items-center gap-2 group"
          >
            <ArrowRight className="w-3.5 h-3.5 text-[#8C877E] group-hover:text-[#161614] rotate-180" />
            <span>Bunker 목양 홈</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-[#E6E2D9] px-6 py-2.5 flex items-center justify-between">
          {!loading && !user ? (
            <>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F2F6F4] text-[#2F483B] border border-[#CFE0D6]">체험 모드</span>
                <span className="text-[12px] text-[#57534E]">회원가입 시 모든 기능을 무료로 이용하실 수 있습니다</span>
              </div>
              <button
                onClick={() => router.push('/login?redirect=/preview')}
                className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2F483B] hover:text-[#161614] transition-colors"
              >
                무료로 시작하기
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F2F6F4] text-[#2F483B] border border-[#CFE0D6]">미리보기</span>
                <span className="text-[12px] text-[#57534E]">말씀 연구실의 주요 화면 예시입니다</span>
              </div>
              <button
                onClick={() => router.push('/advanced')}
                className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2F483B] hover:text-[#161614] transition-colors"
              >
                내 말씀 연구실 열기
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-[1080px] mx-auto px-6 py-8 space-y-8">
            <header className="pb-5 border-b border-[#E6E2D9]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">PREVIEW · 말씀 연구실</p>
              <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[#161614] mt-1">말씀 연구실 둘러보기</h1>
              <p className="text-[14px] text-[#57534E] mt-1">본문 연구부터 설교 원고 작성, 시리즈 아카이브까지 한곳에서 정리합니다.</p>
            </header>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {DEMO_INSIGHTS.map(stat => (
                <div key={stat.label} className="bg-white rounded-md border border-[#E6E2D9] p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <stat.icon className="w-4 h-4 text-[#2F483B]" />
                    <span className="text-[12px] text-[#57534E] font-medium">{stat.label}</span>
                  </div>
                  <span className="font-editorial text-2xl font-semibold text-[#161614] tabular-nums">{stat.value}</span>
                </div>
              ))}
            </div>

            <section className="bg-white rounded-md border border-[#E6E2D9] p-6">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E6E2D9]">
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#57534E]">최근 설교 프로젝트</h2>
                <button onClick={handleLocked} className="flex items-center gap-1.5 text-[12.5px] text-[#57534E] hover:text-[#161614] transition-colors">
                  <Lock className="w-3 h-3" />
                  전체보기
                </button>
              </div>
              <div className="divide-y divide-[#EFECE5]">
                {DEMO_PROJECTS.map(project => (
                  <div
                    key={project.id}
                    onClick={handleLocked}
                    className="py-4 px-2 -mx-2 rounded-md hover:bg-[#FAF9F6] flex items-center gap-4 group cursor-pointer transition-colors"
                  >
                    <div className="w-9 h-9 rounded-md flex items-center justify-center text-xs font-bold shrink-0 bg-[#F2F6F4] text-[#2F483B] border border-[#CFE0D6]">✓</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-editorial text-[16px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors">{project.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5 text-[12px] text-[#8C877E]">
                        <span className="text-[#2F483B] font-medium">{project.passage}</span>
                        <span>·</span>
                        <span>{project.sermonDate}</span>
                        <span>·</span>
                        <span>{project.wordCount.toLocaleString()}자</span>
                      </div>
                      <p className="text-[12.5px] text-[#57534E] mt-1 line-clamp-1">{project.coreMessage}</p>
                    </div>
                    <div className="hidden sm:flex flex-wrap gap-1.5 shrink-0">
                      {project.themeNames.slice(0, 2).map(t => (
                        <span key={t} className="text-[11px] px-2 py-0.5 rounded bg-[#FAF9F6] text-[#57534E] border border-[#E6E2D9]">{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: BookOpen, title: '성경 본문 연구', desc: '원어 풀이, 주석, 평행본문을 한 곳에서 정리합니다.' },
                { icon: Network, title: '지식 연결 그래프', desc: '설교 간 신학적 흐름과 주제를 시각적으로 살핍니다.' },
                { icon: BarChart3, title: '시리즈 흐름 정리', desc: '강해 시리즈의 균형과 다음 본문을 계획합니다.' },
              ].map(feature => (
                <div key={feature.title} className="bg-white rounded-md border border-[#E6E2D9] p-5 hover:border-[#CFC9BD] transition-colors cursor-pointer" onClick={handleLocked}>
                  <feature.icon className="w-5 h-5 text-[#2F483B] mb-3" />
                  <h3 className="font-editorial text-[15.5px] font-semibold text-[#161614] mb-1">{feature.title}</h3>
                  <p className="text-[12.5px] text-[#57534E] leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-[#F4F1EA] border border-[#E6E2D9] rounded-md p-8 text-center">
              <h2 className="font-editorial text-xl font-medium text-[#161614] mb-2">차분한 목회 서재를 시작해 보세요</h2>
              <p className="text-[14px] text-[#57534E] mb-5 max-w-md mx-auto">설교 원고 하나만으로 요약문, 소그룹 나눔 질문, 카드뉴스를 손쉽게 정리할 수 있습니다.</p>
              <button
                onClick={() => router.push('/login?redirect=/preview')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
              >
                무료로 시작하기
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-[#161614]/40 backdrop-blur-[2px] flex items-center justify-center p-4" onClick={() => setShowUpgradeModal(false)}>
          <div className="bg-white border border-[#E6E2D9] rounded-md w-full max-w-md p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="text-center">
              <div className="w-11 h-11 rounded-md bg-[#F4F1EA] flex items-center justify-center mx-auto mb-4 border border-[#E6E2D9]">
                <Lock className="w-5 h-5 text-[#2F483B]" />
              </div>
              <h3 className="font-editorial text-lg font-medium text-[#161614] mb-2">로그인 후 무료로 이용하세요</h3>
              <p className="text-[13.5px] text-[#57534E] mb-6 leading-relaxed">
                이 기능은 로그인 후 <strong className="text-[#2F483B]">비용 없이</strong> 이용하실 수 있습니다.<br />
                모든 사역 도구를 자유롭게 사용해 보세요.
              </p>
              <div className="flex gap-2.5">
                <button onClick={() => setShowUpgradeModal(false)} className="flex-1 px-4 py-2.5 rounded-md border border-[#E6E2D9] text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] text-[13.5px] font-medium transition-colors">닫기</button>
                <button onClick={() => router.push('/login?redirect=/preview')} className="flex-1 px-4 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors">로그인 · 가입하기</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
