'use client'

import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import Link from 'next/link'
import { Calendar, CheckCircle2, Copy, Download, HeartHandshake, Loader2, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/AuthProvider'
import { useChurchContext } from '@/lib/church/useChurchContext'
import ContextualStoreCard from '@/components/church/ContextualStoreCard'
import type { ChurchMember, ChurchVisitation } from '@/lib/church/types'

export default function ChurchVisitationPage() {
  const { user } = useAuth()
  const { church, loading: ctxLoading } = useChurchContext()
  const [members, setMembers] = useState<ChurchMember[]>([])
  const [visitations, setVisitations] = useState<ChurchVisitation[]>([])
  const [loading, setLoading] = useState(true)

  const [memberId, setMemberId] = useState('')
  const [visitedAt, setVisitedAt] = useState(new Date().toISOString().slice(0, 10))
  const [rawNote, setRawNote] = useState('')

  const [aiSummary, setAiSummary] = useState('')
  const [prayerTopics, setPrayerTopics] = useState<string[]>([])
  const [followupDate, setFollowupDate] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copiedPrayers, setCopiedPrayers] = useState(false)

  useEffect(() => {
    if (ctxLoading) return
    if (!church) {
      setLoading(false)
      return
    }
    const load = async () => {
      setLoading(true)
      const supabase = createClient()
      const [mRes, vRes] = await Promise.all([
        supabase.from('church_members').select('*').eq('church_id', church.id).order('name'),
        supabase.from('church_visitations').select('*').eq('church_id', church.id).order('visited_at', { ascending: false }).limit(30),
      ])
      const mList = (mRes.data as ChurchMember[]) || []
      setMembers(mList)
      if (mList.length > 0 && !memberId) setMemberId(mList[0].id)
      setVisitations((vRes.data as ChurchVisitation[]) || [])
      setLoading(false)
    }
    load()
  }, [church, ctxLoading])

  const memberMap = useMemo(() => {
    const map = new Map<string, ChurchMember>()
    members.forEach((m) => map.set(m.id, m))
    return map
  }, [members])

  const handleAnalyze = async () => {
    if (!rawNote.trim()) return
    setAnalyzing(true)
    try {
      const target = memberMap.get(memberId)
      const res = await fetch('/api/church/visitation-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawNote,
          memberName: target?.name || '성도',
          visitedAt,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setAiSummary(data.aiSummary || '')
        setPrayerTopics(Array.isArray(data.prayerTopics) ? data.prayerTopics : [])
        setFollowupDate(data.followupDate || '')
      }
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!church || !memberId || !rawNote.trim()) return
    setSaving(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('church_visitations')
        .insert({
          church_id: church.id,
          member_id: memberId,
          staff_id: user?.id ?? null,
          visited_at: visitedAt,
          raw_note: rawNote.trim(),
          ai_summary: aiSummary.trim() || rawNote.trim().slice(0, 120),
          prayer_topics: prayerTopics,
          followup_date: followupDate || null,
          followup_completed: false,
        })
        .select('*')
        .single()

      if (!error && data) {
        setVisitations((prev) => [data as ChurchVisitation, ...prev])
        setRawNote('')
        setAiSummary('')
        setPrayerTopics([])
        setFollowupDate('')
      }
    } finally {
      setSaving(false)
    }
  }

  const toggleComplete = async (v: ChurchVisitation) => {
    const supabase = createClient()
    const next = !v.followup_completed
    await supabase.from('church_visitations').update({ followup_completed: next }).eq('id', v.id)
    setVisitations((prev) => prev.map((item) => (item.id === v.id ? { ...item, followup_completed: next } : item)))
  }

  if (ctxLoading || loading) {
    return <div className="py-16 text-center text-sm text-[#64748B]">심방 기록을 불러오는 중...</div>
  }

  if (!church) {
    return (
      <div className="bg-white border border-[#E5E4DF] rounded-xl p-8 text-center space-y-3">
        <p className="text-sm text-[#475569]">먼저 교회 초기 세팅을 완료해 주세요.</p>
        <Link href="/church/onboarding" className="inline-block px-4 py-2 rounded-md bg-[#0F172A] text-white text-xs font-medium">
          온보딩으로 이동
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E4DF] pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Pastoral Visitation</p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">AI 심방 비서</h1>
          <p className="text-xs text-[#64748B] mt-1">
            심방 직후 메모를 입력하면 핵심 요약·기도제목·후속 연락 예정일을 구조화합니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={visitations.length === 0}
            onClick={async () => {
              const lines = visitations
                .filter((v) => Array.isArray(v.prayer_topics) && v.prayer_topics.length > 0)
                .map((v) => {
                  const name = memberMap.get(v.member_id)?.name || '성도'
                  return `• ${name} (${v.visited_at}): ${v.prayer_topics.join(' / ')}`
                })
              const text = `[${church.name} 심방 기도제목]\n` + (lines.length > 0 ? lines.join('\n') : '등록된 기도제목이 없습니다.')
              await navigator.clipboard.writeText(text)
              setCopiedPrayers(true)
              setTimeout(() => setCopiedPrayers(false), 2000)
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] disabled:opacity-40 text-xs font-medium text-[#0F172A] transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedPrayers ? '기도제목 복사됨' : '기도제목 모아 복사'}</span>
          </button>

          <button
            type="button"
            disabled={visitations.length === 0}
            onClick={() => {
              const rows = visitations.map((v) => ({
                심방일: v.visited_at,
                성도명: memberMap.get(v.member_id)?.name || '',
                핵심요약: v.ai_summary || '',
                기도제목: Array.isArray(v.prayer_topics) ? v.prayer_topics.join(', ') : '',
                후속연락예정일: v.followup_date || '',
                완료여부: v.followup_completed ? '완료' : '대기',
                심방메모원문: v.raw_note,
              }))
              const ws = XLSX.utils.json_to_sheet(rows)
              const wb = XLSX.utils.book_new()
              XLSX.utils.book_append_sheet(wb, ws, '심방기록')
              XLSX.writeFile(wb, `${church.name}_심방기록.xlsx`)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-40 text-white text-xs font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>심방 엑셀 내보내기</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input + AI Structuring */}
        <form onSubmit={handleSave} className="lg:col-span-6 bg-white border border-[#E5E4DF] rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">심방 대상 성도</label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs text-[#0F172A]"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.department || '장년부'})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">심방 날짜</label>
              <input
                type="date"
                value={visitedAt}
                onChange={(e) => setVisitedAt(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs text-[#0F172A]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#334155]">심방 메모 원문</label>
              <button
                type="button"
                disabled={analyzing || !rawNote.trim()}
                onClick={handleAnalyze}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#F1F0EC] hover:bg-[#E5E4DF] disabled:opacity-40 text-xs font-semibold text-[#0F172A] transition-colors"
              >
                {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{analyzing ? '구조화 중...' : 'AI 구조화 요약'}</span>
              </button>
            </div>
            <textarea
              rows={5}
              value={rawNote}
              onChange={(e) => setRawNote(e.target.value)}
              placeholder="예: 어머님 무릎 수술 후 회복 중. 다음 주 목요일에 다시 안부 전화드리고, 가족 구원과 빠른 회복을 위해 함께 기도함."
              className="w-full px-3 py-2.5 rounded-md border border-[#E5E4DF] bg-[#F7F7F5] text-xs text-[#0F172A] leading-relaxed outline-none focus:border-[#0F172A]"
            />
          </div>

          {/* Structured Output Preview */}
          <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">구조화된 목양 카드</p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">핵심 요약</label>
              <input
                type="text"
                value={aiSummary}
                onChange={(e) => setAiSummary(e.target.value)}
                placeholder="AI 구조화 버튼을 누르거나 직접 입력하세요"
                className="w-full px-3 py-1.5 rounded-md border border-[#E5E4DF] bg-white text-xs text-[#0F172A]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">기도제목 (쉼표로 구분)</label>
              <input
                type="text"
                value={prayerTopics.join(', ')}
                onChange={(e) =>
                  setPrayerTopics(
                    e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
                placeholder="예: 무릎 수술 회복, 가족의 평안"
                className="w-full px-3 py-1.5 rounded-md border border-[#E5E4DF] bg-white text-xs text-[#0F172A]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">후속 연락 예정일</label>
              <input
                type="date"
                value={followupDate}
                onChange={(e) => setFollowupDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-md border border-[#E5E4DF] bg-white text-xs text-[#0F172A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !rawNote.trim() || !memberId}
            className="w-full py-2.5 rounded-md bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-40 text-white text-xs font-medium transition-colors"
          >
            {saving ? '저장 중...' : '심방 기록 저장하기'}
          </button>
        </form>

        {/* Recent Visitations */}
        <section className="lg:col-span-6 bg-white border border-[#E5E4DF] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E4DF] pb-3">
            <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <HeartHandshake className="w-4 h-4" />
              <span>최근 심방 기록 ({visitations.length})</span>
            </h2>
          </div>

          {visitations.length === 0 ? (
            <p className="text-xs text-[#64748B] py-10 text-center">아직 저장된 심방 기록이 없습니다.</p>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {visitations.map((v) => {
                const target = memberMap.get(v.member_id)
                return (
                  <div key={v.id} className="p-4 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0F172A]">{target?.name || '성도'}</span>
                        <span className="text-[11px] text-[#64748B] tabular-nums">{v.visited_at}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleComplete(v)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium border ${
                          v.followup_completed
                            ? 'bg-[#0F172A] border-[#0F172A] text-white'
                            : 'bg-white border-[#E5E4DF] text-[#475569]'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {v.followup_completed ? '후속 완료' : '후속 대기'}
                      </button>
                    </div>

                    {v.ai_summary && (
                      <p className="text-xs font-medium text-[#1E293B] leading-relaxed">{v.ai_summary}</p>
                    )}

                    {Array.isArray(v.prayer_topics) && v.prayer_topics.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {v.prayer_topics.map((topic, idx) => (
                          <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-white border border-[#E5E4DF] text-[#475569]">
                            🙏 {topic}
                          </span>
                        ))}
                      </div>
                    )}

                    {v.followup_date && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                        <Calendar className="w-3 h-3" />
                        <span>후속 연락 예정: {v.followup_date}</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Contextual Smartstore Recommendation */}
      <ContextualStoreCard
        category="fruit"
        contextTitle="심방 동행 선물 추천"
        contextDescription="어르신·환우·새가족 심방에 바로 들고 갈 수 있는 보자기 과일 선물세트"
      />
    </div>
  )
}
