'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Search, Sparkles, BookOpen, FileText, Network, Archive, Settings, 
  Users, Zap, Globe, Star, ArrowRight, BrainCircuit, MessageSquare, 
  HelpCircle, FileCheck, Loader2, X, Play, ShieldAlert,
  ThumbsUp
} from 'lucide-react'
import { getAllArchivedSermons } from '@/lib/advanced/archiveData'
import type { ArchivedSermon } from '@/lib/advanced/archiveData'
import { useProjects } from '@/lib/advanced/useProjects'
import NewUserLanding from '@/components/advanced/NewUserLanding'
import MinistryConstellation from '@/components/advanced/MinistryConstellation'
import PipelineVisualization from '@/components/advanced/PipelineVisualization'
import ActivityFeed from '@/components/advanced/ActivityFeed'
import SmartRecommendations from '@/components/advanced/SmartRecommendations'

// 감정 톤 매핑 유틸리티
const getEmotionalTone = (sermon: ArchivedSermon) => {
  const title = sermon.title
  if (title.includes('죄') || title.includes('회개')) return '참회'
  if (title.includes('사랑') || title.includes('화목')) return '사랑/기쁨'
  if (title.includes('믿음') || title.includes('의') || title.includes('소망')) return '격려/소망'
  if (title.includes('명령') || title.includes('부르심')) return '결단/도전'
  return '일반'
}

// AI 모의 생성 텍스트 구성 함수
const getGeneratedContent = (sermon: ArchivedSermon, actionType: string) => {
  const p = sermon.passage
  const t = sermon.title
  switch (actionType) {
    case 'summary':
      return `📝 [AI 설교 요약서] - "${t}" (${p})\n\n■ 핵심 명제\n${sermon.coreMessage}\n\n■ 본문 전개 요약\n1. 도입: ${sermon.introduction}\n2. 전개 (대지 요약):\n${sermon.outlineTitles.map((ot, idx) => `   - 대지 ${idx + 1}: ${ot}`).join('\n')}\n3. 결론: ${sermon.conclusion}\n\n■ 사역자 노트\n본 설교는 청중의 삶 속에서의 실천적 적용을 강조하고 있으며, ${sermon.themeNames.join(', ')} 등의 성경적 원리를 내포하고 있습니다.`;
    case 'questions':
      return `👥 [소그룹 나눔 질문지] - "${t}"\n\n■ 대상 회중: ${sermon.audience.join(', ')}\n\n1. [도입 질문] 오늘 설교 주제인 '${sermon.themeNames[0] || '은혜'}'와 관련하여, 한 주간 내 삶에 가장 먼저 떠오른 생각은 무엇이었나요?\n\n2. [본문 묵상] 본문 ${p}에 나타난 하나님의 마음에 대해 깊이 나누어 봅시다.\n\n3. [실천적 질문] "${sermon.coreMessage}"라는 메시지를 나의 가정이나 직장 속에서 어떻게 구체화하여 순종할 수 있을까요?\n\n4. [기도 제목] 함께 나눈 말씀을 바탕으로 서로의 연약함을 보듬고 기도할 공동의 기도 제목을 정리해 보세요.`;
    case 'cardnews':
      return `✨ [스토리텔링 카드뉴스 기획안]\n\n■ 메인 컨셉: 설교 "${t}"의 핵심 임팩트 비주얼 카드화\n\n- [카드 1: 표지]\n  - 타이틀: ${t}\n  - 비주얼: 어두운 배경 속에서 빛이 스며드는 웅장한 아우라 아트\n  - 서브 텍스트: 본문 ${p}\n\n- [카드 2: 문제 제기]\n  - 핵심 구절: ${sermon.introduction.slice(0, 50)}...\n  - 메시지: 우리가 매일 겪는 연약함과 신앙의 도전들\n\n- [카드 3: 해결책 제시]\n  - 텍스트: ${sermon.coreMessage}\n  - 비주얼: 소망의 하늘빛 컬러 그라데이션\n\n- [카드 4: 적용점]\n  - 텍스트: ${sermon.conclusion.slice(0, 60)}...\n\n- [카드 5: 엔딩 페이지]\n  - CTA: 더 깊은 은혜 속으로 (교회 홈페이지 및 유튜브 채널 링크)`;
    case 'shorts':
      return `🎬 [유튜브 쇼츠 60초 스토리보드]\n\n[00:00-00:10] (오프닝 훅)\n- 오디오: "자꾸만 포기하고 싶고 지치는 순간이 있으신가요? 딱 60초만 이 본문을 귀담아 들어보세요."\n- 비주얼: 어둠 속에서 성경이 펴지며 은은하게 불이 켜지는 애니메이션\n\n[00:10-00:35] (본론 요약)\n- 오디오: "오늘 설교 '${t}'에서 전한 핵심입니다. ${sermon.coreMessage.slice(0, 70)}."\n- 비주얼: 자막이 형광 효과와 함께 빠르게 흐름\n\n[00:35-00:50] (실천 제안)\n- 오디오: "더 이상 정죄감과 걱정에 머물지 마세요. 하나님의 사랑은 여러분을 결코 놓지 않습니다."\n- 비주얼: 활짝 웃는 신도의 모습 및 밝은 빛줄기 연출\n\n[00:50-01:00] (클로징)\n- 오디오: "더 많은 설교 말씀과 은혜를 만나시려면 구독과 좋아요를 눌러주세요!"`;
    case 'guide':
      return `📖 [소그룹 리더용 토론 가이드]\n\n■ 설교: "${t}" (${p})\n■ 작성자: AI 사역 비서\n\n■ 리더 행동 지침:\n- 시작할 때 어색함을 깨는 5분 아이스브레이크를 진행하세요.\n- 나눔 도중 특정 인원이 독점하지 않도록 경청을 유도하세요.\n\n■ 토론 상세 진행 가이드:\n1. 도입: 본문 ${p}이 쓰인 당시의 시대적/신학적 배경을 짧게 설명해 줍니다.\n2. 핵심 메시지 전달: "${sermon.coreMessage}"\n3. 토의 이끌기:\n   - Q: 설교에서 강조된 "${sermon.outlineTitles[0] || '첫 번째 대지'}"는 우리에게 어떤 일상적 순종을 요구할까요?\n4. 마무리: 각자의 나눔 내용을 기반으로 한 합심 기도 데스크 가이드 제공`;
    default:
      return '콘텐츠를 준비 중입니다.';
  }
}

export default function AdvancedDashboardPage() {
  const router = useRouter()
  const { projects, loading } = useProjects()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeActionSermon, setActiveActionSermon] = useState<ArchivedSermon | null>(null)
  const [activeActionType, setActiveActionType] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [modalOutput, setModalOutput] = useState('')

  // ── Computed data (before early returns to satisfy rules-of-hooks) ──
  const SUGGESTION_CHIPS = [
    { label: '은혜에 관한 설교', query: '은혜' },
    { label: '로마서 강해 시리즈', query: '로마서' },
    { label: '소망에 대한 본문', query: '소망' },
    { label: '칭의 연구', query: '칭의' },
  ]

  const completedProjects = projects
    .filter(p => p.status === 'completed')
    .map(p => ({
      id: p.id, title: p.title, passage: p.passage, book: p.book, chapter: p.chapter,
      verseStart: p.verseStart, verseEnd: p.verseEnd, sermonDate: p.sermonDate,
      preacher: p.preacher, sermonType: p.sermonType, audience: p.audience,
      season: p.season, coreMessage: p.coreMessage, wordCount: p.wordCount,
      seriesName: p.seriesName, themeNames: p.themeNames, tagNames: p.tagNames,
      createdAt: p.createdAt, updatedAt: p.updatedAt,
    }))

  const allSermons = getAllArchivedSermons(completedProjects)

  const filteredSermons = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return allSermons.slice(0, 6)
    return allSermons.filter(s => 
      s.title.toLowerCase().includes(q) ||
      s.passage.toLowerCase().includes(q) ||
      s.book.toLowerCase().includes(q) ||
      s.coreMessage.toLowerCase().includes(q) ||
      s.themeNames.some(t => t.toLowerCase().includes(q)) ||
      s.tagNames.some(t => t.toLowerCase().includes(q))
    )
  }, [searchQuery, allSermons])

  // ── New user detection ──
  if (loading) {
    return (
      <div className="min-h-full flex items-center justify-center bg-[#FAF9F6]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-[#2F483B] animate-spin" />
          <p className="text-[13px] text-[#57534E] font-medium">연구실을 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (projects.length === 0) {
    return <NewUserLanding />
  }

  // ── Existing user dashboard ──

  // 4. AI 액션 핸들러
  const handleAiAction = async (sermon: ArchivedSermon, type: string) => {
    setActiveActionSermon(sermon)
    setActiveActionType(type)
    setGenerating(true)
    setModalOutput('')

    try {
      const res = await fetch('/api/advanced/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          data: { sermon },
        }),
      })
      const json = await res.json()
      if (json.success) {
        setModalOutput(json.data.output)
      } else {
        setModalOutput(`오류: ${json.error}`)
      }
    } catch (e: any) {
      setModalOutput(`요청 실패: ${e.message}`)
    }
    setGenerating(false)
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto scrollbar-thin pb-14 bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-[1140px] mx-auto px-6 py-8 space-y-8 w-full">
        {/* ─── 1. Editorial Search Masthead ─── */}
        <section className="bg-white p-6 sm:p-8 rounded-md border border-[#E6E2D9]">
          <div className="max-w-2xl mx-auto text-center space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C877E]">
              SERMON ARCHIVE SEARCH · 말씀 자료 검색
            </p>
            <div className="space-y-1.5">
              <h2 className="font-editorial text-2xl sm:text-[1.85rem] font-medium text-[#161614] tracking-tight">
                설교와 본문 연구를 한곳에서 찾습니다
              </h2>
              <p className="text-[13.5px] text-[#57534E]">
                지난 설교의 본문, 핵심 메시지, 주제 키워드를 입력해 관련 기록을 바로 열어보세요.
              </p>
            </div>

            <div className="relative flex items-center bg-[#FAF9F6] rounded-md border border-[#E6E2D9] focus-within:border-[#161614] transition-colors overflow-hidden">
              <Search className="w-4 h-4 text-[#8C877E] ml-4 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="본문(예: 로마서), 주제(예: 은혜), 설교 제목으로 검색..."
                className="w-full bg-transparent text-[14px] text-[#161614] placeholder:text-[#8C877E] outline-none px-3.5 py-3"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1.5 rounded hover:bg-[#EAE5DA] text-[#8C877E] hover:text-[#161614] mr-2"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {SUGGESTION_CHIPS.map(chip => (
                <button
                  key={chip.label}
                  onClick={() => setSearchQuery(chip.query)}
                  className={`text-[12px] px-3 py-1 rounded-md border transition-colors font-medium ${
                    searchQuery === chip.query
                      ? 'bg-[#161614] border-[#161614] text-white'
                      : 'bg-[#FAF9F6] hover:bg-[#F4F1EA] border-[#E6E2D9] text-[#57534E] hover:text-[#161614]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 2. Sermon Cards Section ─── */}
        <section id="sermon-cards" className="space-y-4 scroll-mt-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D9]">
            <div className="flex items-center gap-2">
              <Archive className="w-4 h-4 text-[#2F483B]" />
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">설교 자료 서재</h2>
            </div>
            <span className="text-[12.5px] text-[#8C877E] font-medium tabular-nums">
              {filteredSermons.length}편
            </span>
          </div>

          {filteredSermons.length === 0 ? (
            <div className="rounded-xl bg-white border border-[#E6E2D9] p-12 text-center space-y-3">
              <p className="font-editorial text-base font-medium text-[#161614]">
                {searchQuery ? `"${searchQuery}"에 해당하는 설교 자료가 없습니다` : '아직 등록된 설교 자료가 없습니다'}
              </p>
              <p className="text-xs text-[#57534E]">
                {searchQuery
                  ? '다른 성경 본문이나 주제 키워드로 검색하거나 필터를 초기화해 보세요.'
                  : '새 설교 프로젝트를 완료하면 이곳 서재에 자동으로 정리됩니다.'}
              </p>
              <div className="pt-1 flex items-center justify-center gap-2">
                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="px-4 py-2 rounded-lg bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#E6E2D9] text-xs font-medium text-[#161614] transition-colors"
                  >
                    전체 보기
                  </button>
                ) : (
                  <button
                    onClick={() => router.push('/advanced/projects/new')}
                    className="px-4 py-2 rounded-lg bg-[#2F483B] hover:bg-[#23382D] text-white text-xs font-medium transition-colors"
                  >
                    새 설교 시작하기
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredSermons.map(sermon => {
              const tone = getEmotionalTone(sermon)
              const theme = sermon.themeNames[0] || '은혜'
              return (
                <article
                  key={sermon.id}
                  className="group rounded-md bg-white border border-[#E6E2D9] hover:border-[#CFC9BD] p-5 space-y-4 transition-colors flex flex-col justify-between min-h-[280px]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-medium text-[#8C877E] tabular-nums">{sermon.sermonDate}</span>
                      {sermon.seriesName && (
                        <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9] font-medium">
                          {sermon.seriesName}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-editorial text-[16.5px] font-semibold text-[#161614] group-hover:text-[#2F483B] transition-colors leading-snug">
                        {sermon.title}
                      </h3>
                      <div className="inline-block text-[11.5px] font-medium text-[#2F483B] bg-[#F2F6F4] border border-[#CFE0D6] px-2 py-0.5 rounded">
                        {sermon.passage}
                      </div>
                    </div>

                    <p className="text-[13px] text-[#57534E] leading-relaxed line-clamp-3">
                      {sermon.coreMessage}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#EFECE5]">
                    <div className="grid grid-cols-2 gap-1.5 text-[11.5px] text-[#57534E]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#8C877E]">주제:</span>
                        <span className="text-[#161614] font-medium">{theme}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#8C877E]">어조:</span>
                        <span className="text-[#161614] font-medium">{tone}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#8C877E]">회중:</span>
                        <span className="text-[#161614] font-medium truncate">{Array.isArray(sermon.audience) ? sermon.audience.join(', ') : (sermon.audience || '')}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#8C877E]">태그:</span>
                        <span className="text-[#161614] font-medium truncate">{sermon.tagNames.slice(0, 2).join(', ')}</span>
                      </div>
                    </div>

                    <div className="pt-1">
                      <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#8C877E] mb-1.5">사역 자료 정리</div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => handleAiAction(sermon, 'summary')}
                          className="flex items-center justify-center gap-1 py-1.5 rounded bg-[#FAF9F6] hover:bg-[#161614] border border-[#E6E2D9] text-[11px] text-[#57534E] hover:text-white transition-colors font-medium"
                          title="설교 요약서 정리"
                        >
                          <FileCheck className="w-3 h-3" />
                          <span>요약</span>
                        </button>
                        <button
                          onClick={() => handleAiAction(sermon, 'questions')}
                          className="flex items-center justify-center gap-1 py-1.5 rounded bg-[#FAF9F6] hover:bg-[#161614] border border-[#E6E2D9] text-[11px] text-[#57534E] hover:text-white transition-colors font-medium"
                          title="소그룹 질문 정리"
                        >
                          <Users className="w-3 h-3" />
                          <span>질문</span>
                        </button>
                        <button
                          onClick={() => handleAiAction(sermon, 'cardnews')}
                          className="flex items-center justify-center gap-1 py-1.5 rounded bg-[#FAF9F6] hover:bg-[#161614] border border-[#E6E2D9] text-[11px] text-[#57534E] hover:text-white transition-colors font-medium"
                          title="카드뉴스 구성안"
                        >
                          <FileText className="w-3 h-3" />
                          <span>카드</span>
                        </button>
                        <button
                          onClick={() => handleAiAction(sermon, 'shorts')}
                          className="flex items-center justify-center gap-1 py-1.5 rounded bg-[#FAF9F6] hover:bg-[#161614] border border-[#E6E2D9] text-[11px] text-[#57534E] hover:text-white transition-colors font-medium"
                          title="유튜브 쇼츠 대본"
                        >
                          <Globe className="w-3 h-3" />
                          <span>쇼츠</span>
                        </button>
                        <button
                          onClick={() => handleAiAction(sermon, 'guide')}
                          className="flex items-center justify-center gap-1 py-1.5 rounded bg-[#FAF9F6] hover:bg-[#161614] border border-[#E6E2D9] text-[11px] text-[#57534E] hover:text-white transition-colors font-medium"
                          title="토론 가이드"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>가이드</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
            </div>
          )}
        </section>

        {/* ─── 3. Ministry Constellation (Obsidian Knowledge Graph) ─── */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6E2D9]">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-[#2F483B]" />
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">사역 지식 연결망</h2>
            </div>
            <span className="text-[12px] text-[#8C877E]">노드를 클릭하면 위 설교 목록이 필터링됩니다</span>
          </div>

          <MinistryConstellation
            onSelectNode={(term) => {
              setSearchQuery(term)
              setTimeout(() => {
                document.getElementById('sermon-cards')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }, 100)
            }}
          />
        </section>
      </div>

      {/* ─── Editorial Output Modal ─── */}
      {activeActionSermon && activeActionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161614]/40 backdrop-blur-[2px]">
          <div className="relative w-full max-w-2xl rounded-md bg-white border border-[#E6E2D9] shadow-xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto scrollbar-thin">
            <button
              onClick={() => {
                setActiveActionSermon(null)
                setActiveActionType(null)
              }}
              className="absolute top-4 right-4 p-1.5 rounded-md hover:bg-[#FAF9F6] text-[#8C877E] hover:text-[#161614] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-[#E6E2D9]">
              <div className="w-10 h-10 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#2F483B]" />
              </div>
              <div>
                <h4 className="font-editorial text-[17px] font-semibold text-[#161614]">설교 자료 초안</h4>
                <p className="text-[12.5px] text-[#57534E]">{activeActionSermon.title} · {activeActionSermon.passage}</p>
              </div>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-5 min-h-[240px] flex flex-col justify-center">
              {generating ? (
                <div className="flex flex-col items-center justify-center space-y-3">
                  <Loader2 className="w-7 h-7 text-[#2F483B] animate-spin" />
                  <div className="text-center">
                    <p className="text-[13.5px] font-medium text-[#161614]">본문과 대지를 바탕으로 정리하고 있습니다</p>
                    <p className="text-[12px] text-[#8C877E]">잠시만 기다려 주세요...</p>
                  </div>
                </div>
              ) : (
                <pre className="text-[#161614] text-[13.5px] leading-relaxed font-sans whitespace-pre-wrap select-all">
                  {modalOutput}
                </pre>
              )}
            </div>

            {!generating && (
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-1.5 text-[12px] text-[#57534E]">
                  <ThumbsUp className="w-3.5 h-3.5 text-[#2F483B]" />
                  텍스트를 복사해 주보나 노션에 바로 붙여넣으세요.
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(modalOutput)
                    alert('클립보드에 복사되었습니다.')
                  }}
                  className="px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-[13px] transition-colors"
                >
                  클립보드 복사
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
