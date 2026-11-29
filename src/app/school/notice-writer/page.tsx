'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Sparkles,
  Clipboard,
  Check,
  Bookmark,
  RefreshCw,
  Info,
  Mail,
  MessageSquare,
  Heart,
  Star,
  Clock,
  Edit3,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  Bell,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react'
import { SITUATIONS, TARGETS, TONES } from '@/data/school/notice-templates'
import { useAuth } from '@/components/AuthProvider'
import { redirectToMainLogin } from '@/lib/school/auth-redirect'
import NotionCopyButton from '@/components/NotionCopyButton'
import { formatNoticeForNotion } from '@/lib/notionClipboard'

interface GeneratedResults {
  version1: string
  version2: string
  version3: string
  version4: string
}

interface SavedCombo {
  situation: string
  target: string
  tone: string
  label: string
}

const fieldClass =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B] focus:ring-1 focus:ring-[#2F483B] transition-colors'

const selectArrowStyle = {
  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2357534E' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
  backgroundPosition: 'right 12px center',
  backgroundRepeat: 'no-repeat',
  backgroundSize: '16px 16px',
  paddingRight: '36px',
}

export default function NoticeWriterPage() {
  const [situation, setSituation] = useState('welcome')
  const [target, setTarget] = useState('kinder_parents')
  const [tone, setTone] = useState('warm')
  const [childName, setChildName] = useState('')
  const [teacherName, setTeacherName] = useState('')
  const [date, setDate] = useState('')
  const [place, setPlace] = useState('')
  const [notes, setNotes] = useState('')

  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<GeneratedResults | null>(null)

  const { isLoggedIn, user } = useAuth()

  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [savedV1, setSavedV1] = useState(false)
  const [savedV2, setSavedV2] = useState(false)
  const [savedV3, setSavedV3] = useState(false)
  const [savedV4, setSavedV4] = useState(false)

  const [editingV1, setEditingV1] = useState(false)
  const [editingV2, setEditingV2] = useState(false)
  const [editingV3, setEditingV3] = useState(false)
  const [editingV4, setEditingV4] = useState(false)
  const [draftV1, setDraftV1] = useState('')
  const [draftV2, setDraftV2] = useState('')
  const [draftV3, setDraftV3] = useState('')
  const [draftV4, setDraftV4] = useState('')

  const [likedV1, setLikedV1] = useState(false)
  const [likedV2, setLikedV2] = useState(false)
  const [likedV3, setLikedV3] = useState(false)
  const [likedV4, setLikedV4] = useState(false)

  const [savedCombos, setSavedCombos] = useState<SavedCombo[]>([])
  const [showCombos, setShowCombos] = useState(false)

  const [showHistory, setShowHistory] = useState(false)
  const [historyNotices, setHistoryNotices] = useState<any[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  useEffect(() => {
    const loadLikes = (key: string, setter: (v: boolean) => void) => {
      const v = localStorage.getItem('cs_notice_' + key)
      if (v === 'true') setter(true)
    }
    loadLikes('liked_v1', setLikedV1)
    loadLikes('liked_v2', setLikedV2)
    loadLikes('liked_v3', setLikedV3)
    loadLikes('liked_v4', setLikedV4)

    const stored = localStorage.getItem('cs_notice_combos')
    if (stored) setSavedCombos(JSON.parse(stored))
  }, [])

  const toggleLike = (idx: number) => {
    const key = 'liked_v' + idx
    const setters = [setLikedV1, setLikedV2, setLikedV3, setLikedV4]
    const current = [likedV1, likedV2, likedV3, likedV4][idx - 1]
    setters[idx - 1](!current)
    localStorage.setItem('cs_notice_' + key, (!current).toString())
  }

  const saveCurrentCombo = () => {
    const sitLabel = SITUATIONS.find((s) => s.value === situation)?.label || situation
    const tgtLabel = TARGETS.find((t) => t.value === target)?.label || target
    const toneLabel = TONES.find((t) => t.value === tone)?.label || tone
    const combo: SavedCombo = {
      situation,
      target,
      tone,
      label: `${sitLabel} · ${tgtLabel} · ${toneLabel}`,
    }

    const existing = savedCombos.find(
      (c) => c.situation === situation && c.target === target && c.tone === tone
    )
    if (existing) return

    const updated = [combo, ...savedCombos].slice(0, 10)
    setSavedCombos(updated)
    localStorage.setItem('cs_notice_combos', JSON.stringify(updated))
  }

  const deleteCombo = (idx: number) => {
    const updated = savedCombos.filter((_, i) => i !== idx)
    setSavedCombos(updated)
    localStorage.setItem('cs_notice_combos', JSON.stringify(updated))
  }

  const applyCombo = (combo: SavedCombo) => {
    setSituation(combo.situation)
    setTarget(combo.target)
    setTone(combo.tone)
    setShowCombos(false)
  }

  const loadHistory = async () => {
    if (historyNotices.length > 0) {
      setShowHistory(!showHistory)
      return
    }
    setShowHistory(true)
    setHistoryLoading(true)
    try {
      const stored: any[] = JSON.parse(localStorage.getItem('cs_saved_notices') || '[]')
      setHistoryNotices(stored)
    } catch {}
    setHistoryLoading(false)
  }

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()

    setLoading(true)
    setResults(null)
    setSavedV1(false)
    setSavedV2(false)
    setSavedV3(false)
    setSavedV4(false)
    setEditingV1(false)
    setEditingV2(false)
    setEditingV3(false)
    setEditingV4(false)

    try {
      const response = await fetch('/school/api/notice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          situation,
          target,
          tone,
          childName,
          teacherName,
          date,
          place,
          notes,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          const r = {
            version1: data.version1,
            version2: data.version2,
            version3: data.version3,
            version4: data.version4,
          }
          setResults(r)
          setDraftV1(data.version1)
          setDraftV2(data.version2)
          setDraftV3(data.version3)
          setDraftV4(data.version4)
        }
      }
    } catch (err) {
      console.error('Error generating notices:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleSave = async (text: string, versionIndex: 1 | 2 | 3 | 4) => {
    if (!isLoggedIn || !user) {
      redirectToMainLogin('/school/notice-writer')
      return
    }

    const sitLabel = SITUATIONS.find((s) => s.value === situation)?.label || '공지'
    const tgtLabel = TARGETS.find((t) => t.value === target)?.label || '대상'
    const typeLabel =
      versionIndex === 1
        ? '짧은문자형'
        : versionIndex === 2
        ? '카톡공지형'
        : versionIndex === 3
        ? '상세안내형'
        : '리마인드형'

    try {
      const { saveNotice } = await import('@/lib/school/db')
      await saveNotice(user.id, {
        title: `${sitLabel} - ${tgtLabel} (${typeLabel})`,
        content: text,
        situation,
        target,
        tone,
      })

      if (versionIndex === 1) setSavedV1(true)
      if (versionIndex === 2) setSavedV2(true)
      if (versionIndex === 3) setSavedV3(true)
      if (versionIndex === 4) setSavedV4(true)
    } catch (err) {
      console.error('공지문 저장 실패:', err)
      alert('보관함에 저장하는 데 실패했습니다. 잠시 후 다시 시도해주세요.')
    }
  }

  const toggleEdit = (idx: number) => {
    const setters = [setEditingV1, setEditingV2, setEditingV3, setEditingV4]
    const draftSetters = [setDraftV1, setDraftV2, setDraftV3, setDraftV4]
    const current = [editingV1, editingV2, editingV3, editingV4][idx - 1]
    const content = [
      results?.version1,
      results?.version2,
      results?.version3,
      results?.version4,
    ][idx - 1]

    if (!current) {
      draftSetters[idx - 1](content || '')
    }
    setters[idx - 1](!current)
  }

  const handleDraftChange = (idx: number, val: string) => {
    const draftSetters = [setDraftV1, setDraftV2, setDraftV3, setDraftV4]
    draftSetters[idx - 1](val)
  }

  const confirmEdit = (idx: number) => {
    const draftValues = [draftV1, draftV2, draftV3, draftV4]
    const setters = [setEditingV1, setEditingV2, setEditingV3, setEditingV4]

    if (results) {
      const key = ('version' + idx) as 'version1' | 'version2' | 'version3' | 'version4'
      setResults({ ...results, [key]: draftValues[idx - 1] })
    }
    setters[idx - 1](false)
  }

  const renderVersionCard = (
    idx: 1 | 2 | 3 | 4,
    icon: React.ReactNode,
    title: string,
    badge: string,
    content: string,
    cardType: 'sms' | 'kakao' | 'document' | 'remind'
  ) => {
    const editing = [editingV1, editingV2, editingV3, editingV4][idx - 1]
    const draft = [draftV1, draftV2, draftV3, draftV4][idx - 1]
    const liked = [likedV1, likedV2, likedV3, likedV4][idx - 1]
    const saved = [savedV1, savedV2, savedV3, savedV4][idx - 1]
    const isCopied = copiedId === 'v' + idx
    const charCount = (editing ? draft : content)?.length || 0

    return (
      <article className="bg-white rounded-md border border-[#E6E2D9] overflow-hidden flex flex-col justify-between min-h-[460px]">
        <div className="flex-1 flex flex-col">
          {/* Card Header */}
          <div className="px-4 py-3.5 bg-[#FAF9F6] border-b border-[#E6E2D9] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#57534E] shrink-0">{icon}</span>
              <h3 className="text-[13.5px] font-semibold text-[#161614] truncate">{title}</h3>
            </div>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-sm bg-white border border-[#E6E2D9] text-[#57534E] shrink-0">
              {badge}
            </span>
          </div>

          {/* Card Body */}
          <div className="p-4 flex-1 overflow-y-auto max-h-[340px]">
            {editing ? (
              <div className="space-y-2">
                <textarea
                  value={draft}
                  onChange={(e) => handleDraftChange(idx, e.target.value)}
                  className="w-full h-[250px] text-[13px] text-[#161614] leading-relaxed resize-none p-3.5 bg-[#FAF9F6] border border-[#2F483B] rounded-md focus:outline-none"
                  placeholder="공지문 내용을 입력하세요..."
                />
                <div className="flex justify-between items-center text-[11px] text-[#8C877E] px-1">
                  <span>글자 수: {charCount}자</span>
                  <span className="text-[#2F483B] font-medium">편집 중</span>
                </div>
              </div>
            ) : (
              <>
                {cardType === 'kakao' && (
                  <div className="bg-[#ECE9E0] rounded-md p-3.5 space-y-2 min-h-[250px] flex flex-col justify-between border border-[#E6E2D9]">
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-md bg-[#FEE500] text-[#3C1E1E] font-bold text-[11px] flex items-center justify-center shrink-0 border border-[#E6D67E] mt-0.5">
                        교회
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] text-[#57534E] font-medium mb-1">
                          교회학교 안내
                        </div>
                        <div className="bg-[#FEE500] text-[#161614] rounded-md px-3.5 py-2.5 text-[12.5px] whitespace-pre-wrap leading-relaxed border border-[#E6D67E]">
                          {content}
                        </div>
                        <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#57534E]">
                          <span>오전 11:02</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {cardType === 'sms' && (
                  <div className="space-y-2">
                    <div className="bg-[#FAF9F6] rounded-md p-4 text-[13px] text-[#161614] whitespace-pre-wrap leading-relaxed border border-[#E6E2D9]">
                      {content}
                    </div>
                    <div className="flex justify-end items-center gap-2 text-[11px] text-[#8C877E] px-1">
                      <span>{charCount}자</span>
                      <span>·</span>
                      <span className="font-medium text-[#2F483B]">
                        {charCount > 80 ? 'LMS 전송' : 'SMS 전송'}
                      </span>
                    </div>
                  </div>
                )}

                {cardType === 'document' && (
                  <div className="bg-[#FAF9F6] rounded-md p-4 border border-[#E6E2D9] space-y-3">
                    <div className="border-b border-[#E6E2D9] pb-2 flex items-center justify-between text-[11px] text-[#8C877E]">
                      <span className="font-medium tracking-wider uppercase">[가정통신문 안내]</span>
                      <span>발신: 교회학교</span>
                    </div>
                    <pre className="text-[13px] text-[#161614] whitespace-pre-wrap font-sans leading-relaxed">
                      {content}
                    </pre>
                  </div>
                )}

                {cardType === 'remind' && (
                  <div className="bg-[#FAF9F6] rounded-md p-4 border border-[#E6E2D9] space-y-2">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#2F483B] border-b border-[#E6E2D9] pb-2">
                      <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>중요 알림 및 체크포인트</span>
                    </div>
                    <pre className="text-[13px] text-[#161614] whitespace-pre-wrap font-sans leading-relaxed">
                      {content}
                    </pre>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div>
          {/* Card Footer Action Bar */}
          <div className="p-2.5 bg-[#FAF9F6] border-t border-[#E6E2D9] grid grid-cols-4 gap-1.5 items-center">
            <button
              type="button"
              onClick={() => toggleLike(idx)}
              className={`min-h-[44px] rounded-md flex items-center justify-center gap-1 text-[12px] font-medium transition-colors border ${
                liked
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : 'bg-white border-[#E6E2D9] text-[#57534E] hover:bg-[#F4F1EA] hover:text-[#161614]'
              }`}
              title="좋아요"
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-[#991B1B] text-[#991B1B]' : ''}`} />
              <span className="hidden sm:inline">좋아요</span>
            </button>

            {editing ? (
              <button
                type="button"
                onClick={() => confirmEdit(idx)}
                className="min-h-[44px] rounded-md flex items-center justify-center gap-1 text-[12px] font-medium bg-[#2F483B] text-white hover:bg-[#24382E] transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>완료</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => toggleEdit(idx)}
                className="min-h-[44px] rounded-md flex items-center justify-center gap-1 text-[12px] font-medium bg-white border border-[#E6E2D9] text-[#161614] hover:bg-[#F4F1EA] transition-colors"
                title="수정"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#57534E]" />
                <span>수정</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSave(content || '', idx)}
              className={`min-h-[44px] rounded-md flex items-center justify-center gap-1 text-[12px] font-medium transition-colors border ${
                saved
                  ? 'bg-[#F4F1EA] border-[#2F483B]/40 text-[#2F483B]'
                  : 'bg-white border-[#E6E2D9] text-[#161614] hover:bg-[#F4F1EA]'
              }`}
              title="보관함 저장"
            >
              <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-[#2F483B] text-[#2F483B]' : 'text-[#57534E]'}`} />
              <span>{saved ? '저장됨' : '보관'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy(content || '', 'v' + idx)}
              className={`min-h-[44px] rounded-md flex items-center justify-center gap-1 text-[12px] font-medium transition-colors ${
                isCopied
                  ? 'bg-[#2F483B] text-white'
                  : 'bg-[#161614] text-white hover:bg-[#2C2C28]'
              }`}
              title="텍스트 복사"
            >
              {isCopied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
              <span>{isCopied ? '복사됨' : '복사'}</span>
            </button>
          </div>

          {/* Notion Second Brain Mapping Bar */}
          <div className="px-3.5 py-2.5 bg-[#F4F1EA] border-t border-[#E6E2D9] flex items-center justify-between gap-2 text-[11.5px]">
            <div className="flex items-center gap-1.5 text-[#57534E] truncate min-w-0">
              <span className="font-medium text-[#161614] hidden sm:inline">세컨드 브레인:</span>
              <span className="font-medium text-[#2F483B]">PROJECTS</span>
              <span className="text-[#8C877E]">&gt;</span>
              <span className="truncate text-[#57534E]">부서 공지 &amp; 발송 관리 DB</span>
            </div>
            <NotionCopyButton
              data={() => {
                const sitLabel = SITUATIONS.find((s) => s.value === situation)?.label || '공지'
                const tgtLabel = TARGETS.find((t) => t.value === target)?.label || '대상'
                const toneLabel = TONES.find((t) => t.value === tone)?.label || '어조'
                return formatNoticeForNotion({
                  title: `${sitLabel} - ${tgtLabel}`,
                  versionTitle: title,
                  versionTag: badge,
                  content: content || '',
                  situation: sitLabel,
                  target: tgtLabel,
                  tone: toneLabel,
                })
              }}
              variant="compact"
              className="text-[11px] py-1 px-2.5 shrink-0 bg-white border-[#E6E2D9] text-[#161614]"
            />
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] py-10 sm:py-12 break-keep">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2D9] pb-6 mb-8">
          <div className="space-y-2">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              NOTICE WRITER · 스마트 사역 비서
            </p>
            <h1 className="font-editorial text-[1.75rem] sm:text-[2.25rem] font-medium tracking-[-0.02em] text-[#161614]">
              공지문 작성기
            </h1>
            <p className="text-[14px] text-[#57534E]">
              상황과 대상에 맞춰 현장에서 바로 발송할 수 있는 4가지 스타일의 공지문을 실시간으로 정리합니다.
            </p>
          </div>

          <div className="relative self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setShowCombos(!showCombos)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[13.5px] font-medium text-[#161614] transition-colors"
            >
              <Star
                className={`w-4 h-4 ${
                  savedCombos.length > 0 ? 'fill-[#2F483B] text-[#2F483B]' : 'text-[#57534E]'
                }`}
              />
              <span>즐겨찾기</span>
              {savedCombos.length > 0 && (
                <span className="text-[11px] bg-[#F4F1EA] text-[#2F483B] border border-[#E6E2D9] rounded-sm px-1.5 py-0.5 font-medium">
                  {savedCombos.length}
                </span>
              )}
            </button>

            {showCombos && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-md shadow-[0_12px_32px_rgba(22,22,20,0.08)] border border-[#E6E2D9] z-20 p-3.5 space-y-2">
                <div className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#8C877E]">
                  저장된 조건 조합
                </div>
                {savedCombos.length === 0 && (
                  <p className="text-[12.5px] text-[#57534E] leading-relaxed">
                    저장된 조합이 없습니다. 조건을 선택한 후 별 아이콘을 눌러 저장하세요.
                  </p>
                )}
                <div className="divide-y divide-[#E6E2D9]">
                  {savedCombos.map((combo, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => applyCombo(combo)}
                        className="text-[12.5px] text-left text-[#161614] flex-1 hover:text-[#2F483B] transition-colors min-h-[36px]"
                      >
                        {combo.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCombo(i)}
                        className="w-8 h-8 inline-flex items-center justify-center text-[#8C877E] hover:text-[#991B1B] transition-colors"
                        aria-label="조합 삭제"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Input form */}
          <div className="lg:col-span-4 bg-white rounded-md p-6 border border-[#E6E2D9] space-y-5">
            <h2 className="font-editorial text-[1.15rem] font-semibold text-[#161614] border-b border-[#E6E2D9] pb-3">
              공지문 생성 조건
            </h2>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  1. 상황 종류
                </label>
                <select
                  value={situation}
                  onChange={(e) => setSituation(e.target.value)}
                  className={`${fieldClass} appearance-none cursor-pointer`}
                  style={selectArrowStyle}
                >
                  {SITUATIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  2. 발송 대상
                </label>
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className={`${fieldClass} appearance-none cursor-pointer`}
                  style={selectArrowStyle}
                >
                  {TARGETS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#161614] mb-1.5">
                  3. 문체 및 어조
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className={`${fieldClass} appearance-none cursor-pointer`}
                  style={selectArrowStyle}
                >
                  {TONES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-[#E6E2D9] pt-4 space-y-3">
                <p className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#8C877E]">
                  4. 세부 정보 (선택)
                </p>

                <div>
                  <label className="text-[12.5px] font-medium text-[#57534E] block mb-1">
                    자녀 이름
                  </label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="예: 예은이"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className="text-[12.5px] font-medium text-[#57534E] block mb-1">
                    사역자 / 교사 이름
                  </label>
                  <input
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="예: 김민수 전도사"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className="text-[12.5px] font-medium text-[#57534E] block mb-1">
                    일시
                  </label>
                  <input
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="예: 7월 26일(주일) 오전 11시"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className="text-[12.5px] font-medium text-[#57534E] block mb-1">
                    장소
                  </label>
                  <input
                    type="text"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    placeholder="예: 본관 2층 유치부실"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className="text-[12.5px] font-medium text-[#57534E] block mb-1">
                    특이사항
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="기타 포함할 내용이 있다면 자유롭게 적어주세요."
                    className="w-full min-h-[84px] px-3.5 py-2.5 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#2F483B] focus:ring-1 focus:ring-[#2F483B] resize-none leading-relaxed"
                  />
                </div>

                <p className="text-[12px] text-[#8C877E]">
                  입력한 정보는 공지문 문맥에 자연스럽게 반영됩니다.
                </p>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={saveCurrentCombo}
                  className="min-h-[48px] w-12 shrink-0 inline-flex items-center justify-center rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[#161614] transition-colors"
                  title="현재 조건 즐겨찾기 저장"
                  aria-label="현재 조건 즐겨찾기 저장"
                >
                  <Star className="w-4 h-4 text-[#57534E]" />
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>공지문 정리 중...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>맞춤 공지문 작성하기</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: Results */}
          <div className="lg:col-span-8 space-y-6">
            {!results && !loading ? (
              <div className="bg-white rounded-md border border-dashed border-[#E6E2D9] p-10 sm:p-16 text-center min-h-[480px] flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center text-[#57534E] mb-2">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-[1.2rem] font-medium text-[#161614]">
                  작성 대기 중
                </h3>
                <p className="text-[14px] text-[#57534E] max-w-sm leading-relaxed">
                  왼쪽에서 상황과 대상을 선택하신 뒤 작성 버튼을 누르시면,
                  문자(SMS)부터 카카오톡 공지·가정통신문·리마인드까지 4가지 문안이 함께 정리됩니다.
                </p>
              </div>
            ) : loading ? (
              <div className="bg-white rounded-md p-10 sm:p-16 border border-[#E6E2D9] min-h-[480px] flex flex-col items-center justify-center space-y-4">
                <div className="w-8 h-8 rounded-full border-2 border-[#E6E2D9] border-t-[#161614] animate-spin" />
                <div className="text-center space-y-1">
                  <h3 className="font-editorial text-[1.15rem] font-medium text-[#161614]">
                    사역 문안을 정돈하고 있습니다
                  </h3>
                  <p className="text-[13.5px] text-[#57534E]">
                    상황에 맞게 따뜻하고 정중한 한국어 문장으로 다듬고 있습니다.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-[#F4F1EA] rounded-md p-4 border border-[#E6E2D9] flex items-start gap-2.5 text-[13px] text-[#57534E]">
                  <Info className="w-4 h-4 text-[#2F483B] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="leading-relaxed">
                    <strong className="font-medium text-[#161614]">사용 안내:</strong> 복사 버튼으로 발송 매체에 맞게 바로 붙여넣으세요. 수정 버튼으로 문장을 다듬거나 보관 버튼으로 저장할 수 있습니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {renderVersionCard(
                    1,
                    <Mail className="w-4 h-4" />,
                    '시안 1: 짧은 문자형',
                    'SMS / LMS',
                    results!.version1,
                    'sms'
                  )}
                  {renderVersionCard(
                    2,
                    <MessageSquare className="w-4 h-4" />,
                    '시안 2: 카톡 공지형',
                    '카카오톡',
                    results!.version2,
                    'kakao'
                  )}
                  {renderVersionCard(
                    3,
                    <FileText className="w-4 h-4" />,
                    '시안 3: 상세 안내형',
                    '가정통신문',
                    results!.version3,
                    'document'
                  )}
                  {renderVersionCard(
                    4,
                    <Bell className="w-4 h-4" />,
                    '시안 4: 리마인드형',
                    'D-1 체크',
                    results!.version4,
                    'remind'
                  )}
                </div>

                {/* Re-trigger */}
                <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-md border border-[#E6E2D9]">
                  <button
                    type="button"
                    onClick={loadHistory}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#57534E]" />
                    <span>생성 이력</span>
                    {showHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  <div className="flex items-center gap-3">
                    <span className="text-[12.5px] text-[#8C877E] hidden sm:inline">
                      다른 표현을 원하시나요?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleGenerate()}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13px] font-medium text-[#161614] transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>이 조건으로 다시 작성</span>
                    </button>
                  </div>
                </div>

                {/* Prep checklist link */}
                <div className="bg-[#F4F1EA] rounded-md p-5 border border-[#E6E2D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[14px] font-medium text-[#161614]">
                      분반 간식·행사 준비물도 함께 챙기시나요?
                    </p>
                    <p className="text-[13px] text-[#57534E]">
                      인원별 간식 분량표와 현장 체크리스트를 A4 한 장으로 바로 인쇄할 수 있습니다.
                    </p>
                  </div>
                  <Link
                    href="/ready"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium shrink-0 transition-colors"
                  >
                    <span>준비물 체크리스트</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* History */}
                {showHistory && (
                  <div className="bg-white rounded-md border border-[#E6E2D9] p-5 space-y-3">
                    <h4 className="text-[13.5px] font-semibold text-[#161614] flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#57534E]" />
                      <span>지난 생성 공지문</span>
                    </h4>
                    {historyLoading && (
                      <p className="text-[12.5px] text-[#8C877E]">불러오는 중...</p>
                    )}
                    {!historyLoading && historyNotices.length === 0 && (
                      <p className="text-[12.5px] text-[#8C877E]">저장된 공지문이 없습니다.</p>
                    )}
                    <div className="divide-y divide-[#E6E2D9]">
                      {historyNotices.slice(0, 10).map((item: any, i: number) => (
                        <div key={i} className="py-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="text-[13px] font-medium text-[#161614] truncate">{item.title}</p>
                              <p className="text-[12px] text-[#57534E] line-clamp-2 mt-0.5">{item.content}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy(item.content, 'h_' + i)}
                              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md border border-[#E6E2D9] bg-white hover:bg-[#FAF9F6] text-[#57534E] shrink-0"
                              aria-label="복사"
                            >
                              <Clipboard className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {item.createdAt && (
                            <p className="text-[11px] text-[#8C877E] mt-1">
                              {new Date(item.createdAt).toLocaleDateString('ko-KR')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
