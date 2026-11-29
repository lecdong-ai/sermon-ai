'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  RotateCcw, Pencil, Check, X, Copy, CheckCheck,
  FileDown, ArrowLeft, AlertCircle, ChevronDown, ChevronUp,
} from 'lucide-react'
import type {
  StudyGuideOutput, StudyGuideRecord,
  OpeningQuestion, SermonDiscussionQuestion,
} from '@/types'

export default function StudyGuideDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [record, setRecord] = useState<StudyGuideRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [regenerating, setRegenerating] = useState(false)
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [editOutput, setEditOutput] = useState<StudyGuideOutput | null>(null)
  const [pdfLoading, setPdfLoading] = useState(false)
  const pdfRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/study-guide/${id}`)
      .then(r => r.json())
      .then(json => {
        if (!json.success) {
          setError(json.error || '불러오기 실패')
          return
        }
        setRecord(json.data)
        const raw = json.data.output_data
        const normalized: StudyGuideOutput = {
          title: raw.title || '',
          focus: Array.isArray(raw.focus) ? raw.focus : (raw.focus ? raw.focus.split('\n').filter(Boolean) : ['', '', '']),
          readingGuide: raw.readingGuide || '',
          openingQuestions: (raw.openingQuestions || []).map((q: any) => ({
            question: q.question || q.text || '',
            intent: q.intent || q.intention || '',
            ifSilence: q.ifSilence || q.silenceGuide || '',
            leaderTip: q.leaderTip || q.tip || '',
          })),
          sermonDiscussion: (raw.sermonDiscussion || []).map((q: any) => ({
            type: q.type || 'observation',
            question: q.question || q.text || '',
            intent: q.intent || q.intention || '',
            expectedResponses: Array.isArray(q.expectedResponses) ? q.expectedResponses : (q.expectedResponses ? [q.expectedResponses] : (q.expectedAnswer ? [q.expectedAnswer] : [])),
            followUp: q.followUp || '',
            scripture: q.scripture || q.reference || '',
            bridge: q.bridge || '',
          })),
          lifeApplication: Array.isArray(raw.lifeApplication) ? raw.lifeApplication.map((q: any) => typeof q === 'string' ? q : q.text || '') : [],
          prayerTopics: raw.prayerTopics || [],
          leaderNotes: raw.leaderNotes || ['', '', ''],
        }
        setEditOutput(normalized)
      })
      .catch(() => setError('네트워크 오류'))
      .finally(() => setLoading(false))
  }, [id])

  const handleSave = useCallback(async () => {
    if (!editOutput || !record) return
    const res = await fetch(`/api/study-guide/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ output_data: editOutput }),
    })
    const json = await res.json()
    if (json.success) {
      setRecord(json.data)
      setEditing(false)
    } else {
      alert(json.error || '저장 실패')
    }
  }, [editOutput, record, id])

  const handleRegenerate = useCallback(async () => {
    setRegenerating(true)
    try {
      const res = await fetch(`/api/study-guide/${id}/regenerate`, { method: 'POST' })
      const json = await res.json()
      if (!json.success) {
        alert(json.error || '재생성 실패')
        return
      }
      setRecord(json.data)
      setEditOutput(json.data.output_data)
    } catch {
      alert('재생성 중 오류가 발생했습니다.')
    } finally {
      setRegenerating(false)
    }
  }, [id])

  const handleCopyAll = useCallback(async () => {
    if (!editOutput) return
    const text = [
      `# ${editOutput.title}`,
      '',
      `## 이번 나눔의 포커스`,
      ...editOutput.focus.map((f, i) => `${i + 1}. ${f}`),
      '',
      `## 본문 읽기 안내`,
      editOutput.readingGuide,
      '',
      `## 1. 여는 질문`,
      ...editOutput.openingQuestions.map((q, i) =>
        `${i + 1}. ${q.question}\n   · 질문 의도: ${q.intent}\n   · 침묵 시: ${q.ifSilence}\n   · 진행 팁: ${q.leaderTip}`
      ),
      '',
      `## 2. 말씀 나눔`,
      ...editOutput.sermonDiscussion.map((q, i) => {
        let s = `${i + 1}. [${q.type}] ${q.question}`
        s += `\n   · 질문 의도: ${q.intent}`
        s += `\n   · 예상 응답: ${q.expectedResponses.join(', ')}`
        s += `\n   · 보조 질문: ${q.followUp}`
        s += `\n   · 참고: ${q.scripture}`
        s += `\n   · 연결: ${q.bridge}`
        return s
      }),
      '',
      `## 3. 삶의 적용`,
      ...editOutput.lifeApplication.map((q, i) => `${i + 1}. ${q}`),
      '',
      `## 함께 기도`,
      ...editOutput.prayerTopics.map((q, i) => `${i + 1}. ${q}`),
      '',
      `## 리더 노트`,
      ...editOutput.leaderNotes.map((n, i) => `${i + 1}. ${n}`),
    ].join('\n')
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [editOutput])

  const handleDownloadPdf = useCallback(async () => {
    if (!editOutput) return
    setPdfLoading(true)
    try {
      const { jsPDF } = await import('jspdf')
      const html2canvas = (await import('html2canvas')).default
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfW = pdf.internal.pageSize.getWidth()
      const pdfH = pdf.internal.pageSize.getHeight()
      const container = pdfRef.current
      if (!container) return

      const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      const subLabel = (text: string) => `<div style="font-size:11px;font-weight:700;color:#57534E;margin-top:5px;padding-left:8px;">${esc(text)}</div>`
      const subVal = (text: string) => `<p style="margin:0 0 1px 20px;font-size:11px;color:#57534E;line-height:1.6;">${esc(text)}</p>`

      const qItem = (num: number, text: string, details: string) =>
        '<div style="margin-bottom:8px;padding:8px 10px;background:#FAF9F6;border:1px solid #E6E2D9;border-radius:4px;display:flex;flex-direction:column;justify-content:center;">' +
        `<p style="margin:0;font-size:13px;color:#161614;line-height:1.6;"><strong>${num}.</strong> ${esc(text)}</p>${details}</div>`

      const openingDetails = (q: OpeningQuestion) =>
        subLabel('질문 의도') + subVal(q.intent) +
        subLabel('침묵 시') + subVal(q.ifSilence) +
        subLabel('진행 팁') + subVal(q.leaderTip)

      const sermonDetails = (q: SermonDiscussionQuestion) =>
        subLabel('질문 의도') + subVal(q.intent) +
        subLabel('예상 응답') + subVal(q.expectedResponses.join(', ')) +
        subLabel('보조 질문') + subVal(q.followUp) +
        subLabel('참고') + subVal(q.scripture) +
        subLabel('연결') + subVal(q.bridge)

      const chunks: string[] = [
        '<div style="text-align:center;padding-bottom:12px;border-bottom:2px solid #161614;margin-bottom:16px;">' +
        '<h1 style="font-size:22px;font-weight:700;color:#161614;margin:0 0 2px 0;">소그룹 리더가이드</h1>' +
        '<p style="font-size:13px;color:#2F483B;font-weight:600;margin:3px 0 0 0;">' + esc(editOutput.title) + '</p></div>',

        '<div style="font-size:14px;font-weight:700;color:#161614;margin:0 0 8px 0;padding-bottom:4px;border-bottom:1px solid #E6E2D9;">이번 나눔의 포커스</div>' +
        '<div style="background:#F4F1EA;border-left:3px solid #2F483B;padding:12px 14px;border-radius:3px;margin-bottom:14px;display:flex;flex-direction:column;justify-content:center;">' +
        editOutput.focus.map(l => '<p style="margin:0;font-size:13px;color:#161614;line-height:1.5;">' + esc(l) + '</p>').join('') +
        '</div>',

        '<div style="font-size:14px;font-weight:700;color:#161614;margin:0 0 8px 0;padding-bottom:4px;border-bottom:1px solid #E6E2D9;">본문 읽기 안내</div>' +
        '<div style="background:#FAF9F6;border-left:3px solid #8C877E;padding:12px 14px;border-radius:3px;margin-bottom:14px;display:flex;flex-direction:column;justify-content:center;">' +
        '<p style="margin:0;font-size:13px;color:#161614;line-height:1.5;font-style:italic;">' + esc(editOutput.readingGuide) + '</p></div>',

        '<div style="font-size:14px;font-weight:700;color:#161614;margin:0 0 8px 0;padding-bottom:4px;border-bottom:1px solid #E6E2D9;">1. 여는 질문</div>' +
        editOutput.openingQuestions.map((q, i) => qItem(i + 1, q.question, openingDetails(q))).join(''),

        '<div style="font-size:14px;font-weight:700;color:#161614;margin:0 0 8px 0;padding-bottom:4px;border-bottom:1px solid #E6E2D9;">2. 말씀 나눔</div>' +
        editOutput.sermonDiscussion.map((q, i) =>
          qItem(i + 1, `[${q.type}] ${q.question}`, sermonDetails(q))
        ).join(''),

        '<div style="font-size:14px;font-weight:700;color:#161614;margin:0 0 8px 0;padding-bottom:4px;border-bottom:1px solid #E6E2D9;">3. 삶의 적용</div>' +
        editOutput.lifeApplication.map((q, i) =>
          '<div style="margin-bottom:8px;padding:10px 12px;background:#FAF9F6;border:1px solid #E6E2D9;border-radius:4px;display:flex;flex-direction:column;justify-content:center;">' +
          `<p style="margin:0;font-size:13px;color:#161614;line-height:1.5;"><strong>${i + 1}.</strong> ${esc(q)}</p></div>`
        ).join(''),

        '<div style="font-size:14px;font-weight:700;color:#161614;margin:0 0 8px 0;padding-bottom:4px;border-bottom:1px solid #E6E2D9;">함께 기도</div>' +
        '<div style="background:#F4F1EA;border:1px solid #E6E2D9;border-radius:4px;padding:14px 16px;display:flex;flex-direction:column;justify-content:center;">' +
        '<ol style="margin:0;padding-left:18px;">' +
        editOutput.prayerTopics.map(item => '<li style="margin-bottom:4px;font-size:13px;color:#161614;line-height:1.5;">' + esc(item) + '</li>').join('') +
        '</ol></div>',

        '<div style="font-size:14px;font-weight:700;color:#161614;margin:0 0 8px 0;padding-bottom:4px;border-bottom:1px solid #E6E2D9;">리더 노트</div>' +
        '<div style="background:#FAF9F6;border:1px solid #E6E2D9;border-radius:4px;padding:14px 16px;display:flex;flex-direction:column;justify-content:center;">' +
        editOutput.leaderNotes.map(item => '<p style="margin:0 0 4px;font-size:13px;color:#57534E;line-height:1.5;">• ' + esc(item) + '</p>').join('') +
        '</div>',
      ]

      const css = `*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic","Nanum Gothic",sans-serif;color:#161614;line-height:1.5}
.pdf-page{width:210mm;min-height:297mm;padding:18mm;margin:0;background:#fff;display:flex;flex-direction:column;justify-content:flex-start;}
.pdf-page-inner{width:174mm;}`
      const pageWrap = (content: string) => `<style>${css}</style><div class="pdf-page"><div class="pdf-page-inner">${content}</div></div>`
      const CONTENT_PX = Math.round(261 * 96 / 25.4)

      const pageHtmls: string[] = []
      let pageContent = ''
      for (const chunk of chunks) {
        container.innerHTML = pageWrap(pageContent + chunk)
        await new Promise(r => setTimeout(r, 30))
        const inner = container.querySelector('.pdf-page-inner') as HTMLElement
        const h = inner ? inner.scrollHeight : 0
        if (h > CONTENT_PX && pageContent) {
          pageHtmls.push(pageWrap(pageContent))
          pageContent = chunk
        } else {
          pageContent += chunk
        }
      }
      if (pageContent) pageHtmls.push(pageWrap(pageContent))

      for (let i = 0; i < pageHtmls.length; i++) {
        if (i > 0) pdf.addPage()
        container.innerHTML = pageHtmls[i]
        await new Promise(r => setTimeout(r, 300))
        const pageEl = container.querySelector('.pdf-page') as HTMLElement
        if (!pageEl) continue
        const canvas = await html2canvas(pageEl, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false })
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, pdfW, pdfH)
      }

      pdf.save('소그룹-리더가이드-' + editOutput.title.replace(/\s+/g, '-') + '.pdf')
    } catch (err) {
      console.error('PDF generation failed:', err)
      alert('PDF 생성 중 오류가 발생했습니다.')
    } finally {
      setPdfLoading(false)
    }
  }, [editOutput])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="relative w-9 h-9">
          <div className="absolute inset-0 rounded-full border-2 border-[#E6E2D9]" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#161614] animate-spin" />
        </div>
      </div>
    )
  }

  if (error || !record || !editOutput) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-4">
        <div className="bg-white border border-[#E6E2D9] rounded-md p-8 text-center max-w-md w-full">
          <AlertCircle className="w-10 h-10 text-rose-700 mx-auto mb-3" aria-hidden="true" />
          <p className="font-editorial text-[17px] font-medium text-[#161614] mb-1.5">불러올 수 없습니다</p>
          <p className="text-[13.5px] text-[#57534E] mb-5">{error || '교재를 찾을 수 없습니다.'}</p>
          <button
            type="button"
            onClick={() => router.push('/study-guide')}
            className="px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
          >
            목록으로
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {/* 상단 헤더 */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b border-[#E6E2D9]">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => router.push('/study-guide')}
              aria-label="리더가이드 목록으로"
              className="mt-0.5 p-2 rounded-md border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-[#161614]" />
            </button>
            <div>
              <h1 className="font-editorial text-[20px] sm:text-[24px] font-medium tracking-[-0.02em] text-[#161614]">
                {record.input_data.title}
              </h1>
              <p className="text-[13px] text-[#57534E] mt-1">
                <span className="text-[#2F483B] font-medium">{record.input_data.passage}</span>
                {record.is_edited && <span className="ml-2 text-[#8C877E]">· 수정됨</span>}
                <span className="ml-2 text-[#8C877E] tabular-nums">· v{record.version}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {editing ? (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>저장</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false)
                    setEditOutput(record.output_data)
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-white border border-[#E6E2D9] text-[#57534E] text-[13px] font-medium hover:bg-[#F4F1EA] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>취소</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-white border border-[#E6E2D9] text-[#161614] text-[13px] font-medium hover:bg-[#F4F1EA] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>수정</span>
                </button>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={regenerating}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors disabled:opacity-50"
                >
                  {regenerating ? (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>재생성</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* 섹션 카드들 */}
        <div className="space-y-4">
          {/* 제목 */}
          <SectionCard title="교재 정보">
            <div className="p-4 rounded-md bg-[#F4F1EA] border border-[#E6E2D9]">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#8C877E] mb-1">제목</p>
              {editing ? (
                <input
                  value={editOutput.title}
                  onChange={e => setEditOutput({ ...editOutput, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[15px] font-semibold text-[#161614] bg-white outline-none focus:border-[#161614]"
                />
              ) : (
                <p className="font-editorial text-[16px] font-semibold text-[#161614]">{editOutput.title}</p>
              )}
            </div>
          </SectionCard>

          {/* 포커스 */}
          <SectionCard title="이번 나눔의 포커스">
            {editing ? (
              <div className="space-y-2">
                {editOutput.focus.map((f, i) => (
                  <textarea
                    key={i}
                    value={f}
                    onChange={e => {
                      const next = [...editOutput.focus]
                      next[i] = e.target.value
                      setEditOutput({ ...editOutput, focus: next })
                    }}
                    rows={2}
                    className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] outline-none focus:bg-white focus:border-[#161614] resize-y"
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {editOutput.focus.map((f, i) => (
                  <p key={i} className="text-[14.5px] text-[#161614] leading-[1.7]">{i + 1}. {f}</p>
                ))}
              </div>
            )}
          </SectionCard>

          {/* 본문 읽기 안내 */}
          <SectionCard title="본문 읽기 안내">
            {editing ? (
              <textarea
                value={editOutput.readingGuide}
                onChange={e => setEditOutput({ ...editOutput, readingGuide: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] outline-none focus:bg-white focus:border-[#161614] resize-y"
              />
            ) : (
              <p className="font-editorial text-[14.5px] text-[#57534E] leading-[1.75] pl-4 border-l-2 border-[#2F483B]">
                {editOutput.readingGuide}
              </p>
            )}
          </SectionCard>

          {/* 1. 여는 질문 */}
          <SectionCard title="1. 여는 질문">
            {editing ? (
              <div className="space-y-3">
                {editOutput.openingQuestions.map((q, i) => (
                  <div key={i} className="space-y-1.5 p-3 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
                    <textarea
                      value={q.question}
                      onChange={e => {
                        const next = [...editOutput.openingQuestions]
                        next[i] = { ...next[i], question: e.target.value }
                        setEditOutput({ ...editOutput, openingQuestions: next })
                      }}
                      rows={2}
                      className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.intent}
                      onChange={e => {
                        const next = [...editOutput.openingQuestions]
                        next[i] = { ...next[i], intent: e.target.value }
                        setEditOutput({ ...editOutput, openingQuestions: next })
                      }}
                      rows={1}
                      placeholder="질문 의도"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.ifSilence}
                      onChange={e => {
                        const next = [...editOutput.openingQuestions]
                        next[i] = { ...next[i], ifSilence: e.target.value }
                        setEditOutput({ ...editOutput, openingQuestions: next })
                      }}
                      rows={1}
                      placeholder="침묵 시"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.leaderTip}
                      onChange={e => {
                        const next = [...editOutput.openingQuestions]
                        next[i] = { ...next[i], leaderTip: e.target.value }
                        setEditOutput({ ...editOutput, openingQuestions: next })
                      }}
                      rows={1}
                      placeholder="진행 팁"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {editOutput.openingQuestions.map((q, i) => (
                  <OpeningQuestionCard key={i} index={i} question={q} />
                ))}
              </div>
            )}
          </SectionCard>

          {/* 2. 말씀 나눔 */}
          <SectionCard title="2. 말씀 나눔">
            {editing ? (
              <div className="space-y-3">
                {editOutput.sermonDiscussion.map((q, i) => (
                  <div key={i} className="space-y-1.5 p-3 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#2F483B]/10 text-[#2F483B]">{q.type}</span>
                      <span className="text-[11px] text-[#8C877E]">질문 {i + 1}</span>
                    </div>
                    <textarea
                      value={q.question}
                      onChange={e => {
                        const next = [...editOutput.sermonDiscussion]
                        next[i] = { ...next[i], question: e.target.value }
                        setEditOutput({ ...editOutput, sermonDiscussion: next })
                      }}
                      rows={2}
                      className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.intent}
                      onChange={e => {
                        const next = [...editOutput.sermonDiscussion]
                        next[i] = { ...next[i], intent: e.target.value }
                        setEditOutput({ ...editOutput, sermonDiscussion: next })
                      }}
                      rows={1}
                      placeholder="질문 의도"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.expectedResponses.join(', ')}
                      onChange={e => {
                        const next = [...editOutput.sermonDiscussion]
                        next[i] = { ...next[i], expectedResponses: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }
                        setEditOutput({ ...editOutput, sermonDiscussion: next })
                      }}
                      rows={1}
                      placeholder="예상 응답 (쉼표로 구분)"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.followUp}
                      onChange={e => {
                        const next = [...editOutput.sermonDiscussion]
                        next[i] = { ...next[i], followUp: e.target.value }
                        setEditOutput({ ...editOutput, sermonDiscussion: next })
                      }}
                      rows={1}
                      placeholder="보조 질문"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.scripture}
                      onChange={e => {
                        const next = [...editOutput.sermonDiscussion]
                        next[i] = { ...next[i], scripture: e.target.value }
                        setEditOutput({ ...editOutput, sermonDiscussion: next })
                      }}
                      rows={1}
                      placeholder="참고 성경구절"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                    <textarea
                      value={q.bridge}
                      onChange={e => {
                        const next = [...editOutput.sermonDiscussion]
                        next[i] = { ...next[i], bridge: e.target.value }
                        setEditOutput({ ...editOutput, sermonDiscussion: next })
                      }}
                      rows={1}
                      placeholder="연결 문장"
                      className="w-full px-3 py-1.5 rounded-md border border-[#E6E2D9] text-[12.5px] text-[#57534E] bg-white outline-none focus:border-[#161614] resize-y"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {editOutput.sermonDiscussion.map((q, i) => (
                  <SermonDiscussionCard key={i} index={i} question={q} />
                ))}
              </div>
            )}
          </SectionCard>

          {/* 3. 삶의 적용 */}
          <SectionCard title="3. 삶의 적용">
            {editing ? (
              <div className="space-y-2">
                {editOutput.lifeApplication.map((item, i) => (
                  <textarea
                    key={i}
                    value={item}
                    onChange={e => {
                      const next = [...editOutput.lifeApplication]
                      next[i] = e.target.value
                      setEditOutput({ ...editOutput, lifeApplication: next })
                    }}
                    rows={2}
                    className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] outline-none focus:bg-white focus:border-[#161614] resize-y"
                  />
                ))}
              </div>
            ) : (
              <ul className="space-y-2.5">
                {editOutput.lifeApplication.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[14.5px] text-[#161614] leading-relaxed">
                    <span className="shrink-0 w-5 h-5 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] text-[11px] font-semibold flex items-center justify-center mt-0.5 tabular-nums">
                      {i + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          {/* 함께 기도 */}
          <SectionCard title="함께 기도">
            {editing ? (
              <div className="space-y-2">
                {editOutput.prayerTopics.map((item, i) => (
                  <textarea
                    key={i}
                    value={item}
                    onChange={e => {
                      const next = [...editOutput.prayerTopics]
                      next[i] = e.target.value
                      setEditOutput({ ...editOutput, prayerTopics: next })
                    }}
                    rows={2}
                    className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] outline-none focus:bg-white focus:border-[#161614] resize-y"
                  />
                ))}
              </div>
            ) : (
              <ul className="space-y-2.5">
                {editOutput.prayerTopics.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[14.5px] text-[#161614] leading-relaxed">
                    <span className="shrink-0 w-5 h-5 rounded-md bg-[#2F483B]/10 border border-[#2F483B]/20 text-[#2F483B] text-[11px] font-semibold flex items-center justify-center mt-0.5 tabular-nums">
                      {i + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          {/* 리더 노트 */}
          <SectionCard title="리더 노트">
            {editing ? (
              <div className="space-y-2">
                {editOutput.leaderNotes.map((item, i) => (
                  <textarea
                    key={i}
                    value={item}
                    onChange={e => {
                      const next = [...editOutput.leaderNotes]
                      next[i] = e.target.value
                      setEditOutput({ ...editOutput, leaderNotes: next })
                    }}
                    rows={2}
                    className="w-full px-3 py-2 rounded-md border border-[#E6E2D9] text-[14px] text-[#161614] bg-[#FAF9F6] outline-none focus:bg-white focus:border-[#161614] resize-y"
                  />
                ))}
              </div>
            ) : (
              <ul className="space-y-2.5">
                {editOutput.leaderNotes.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[14.5px] text-[#57534E] leading-relaxed">
                    <span className="shrink-0 w-5 h-5 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] text-[11px] font-semibold flex items-center justify-center mt-0.5 tabular-nums">
                      {i + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        {/* 하단 액션 */}
        <div className="flex items-center justify-center gap-3 mt-8 pb-10">
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-white border border-[#E6E2D9] text-[#161614] text-[13.5px] font-medium hover:bg-[#F4F1EA] transition-colors"
          >
            {copied ? <CheckCheck className="w-4 h-4 text-[#2F483B]" aria-hidden="true" /> : <Copy className="w-4 h-4 text-[#57534E]" aria-hidden="true" />}
            <span>{copied ? '복사됨' : '전체 복사'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {pdfLoading ? (
              <>
                <div className="relative w-4 h-4">
                  <div className="absolute inset-0 rounded-full border-2 border-white/30" />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-white animate-spin" />
                </div>
                <span>생성 중...</span>
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4" aria-hidden="true" />
                <span>PDF 다운로드</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div ref={pdfRef} className="fixed -left-[9999px] top-0" />
    </div>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="p-5 sm:p-6 rounded-md bg-white border border-[#E6E2D9]">
      <h2 className="font-editorial text-[15.5px] font-semibold text-[#161614] pb-3 mb-4 border-b border-[#E6E2D9]">
        {title}
      </h2>
      {children}
    </section>
  )
}

function OpeningQuestionCard({ index, question }: { index: number; question: OpeningQuestion }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-md border border-[#E6E2D9] overflow-hidden bg-[#FAF9F6]">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-2.5 p-3.5 hover:bg-[#F4F1EA] transition-colors text-left"
      >
        <span className="shrink-0 w-5 h-5 rounded-md bg-white border border-[#E6E2D9] text-[#161614] text-[11px] font-semibold flex items-center justify-center mt-0.5 tabular-nums">
          {index + 1}
        </span>
        <span className="flex-1 text-[14px] font-medium text-[#161614] leading-relaxed">{question.question}</span>
        {open ? <ChevronUp className="w-4 h-4 text-[#8C877E] mt-1 shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#8C877E] mt-1 shrink-0" />}
      </button>
      {open && (
        <div className="px-4 py-3 space-y-1.5 border-t border-[#E6E2D9] bg-white">
          <SubField label="질문 의도" value={question.intent} />
          <SubField label="침묵 시" value={question.ifSilence} />
          <SubField label="진행 팁" value={question.leaderTip} />
        </div>
      )}
    </div>
  )
}

function SermonDiscussionCard({ index, question }: { index: number; question: SermonDiscussionQuestion }) {
  const [open, setOpen] = useState(false)
  const typeColor =
    question.type === 'observation'
      ? 'bg-[#F4F1EA] text-[#161614] border-[#E6E2D9]'
      : question.type === 'interpretation'
      ? 'bg-amber-50 text-amber-900 border-amber-200'
      : 'bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/20'
  return (
    <div className="rounded-md border border-[#E6E2D9] overflow-hidden bg-[#FAF9F6]">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-2.5 p-3.5 hover:bg-[#F4F1EA] transition-colors text-left"
      >
        <span className="shrink-0 w-5 h-5 rounded-md bg-white border border-[#E6E2D9] text-[#161614] text-[11px] font-semibold flex items-center justify-center mt-0.5 tabular-nums">
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded border ${typeColor} mb-1.5`}>
            {question.type}
          </span>
          <p className="text-[14px] font-medium text-[#161614] leading-relaxed">{question.question}</p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-[#8C877E] mt-1 shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#8C877E] mt-1 shrink-0" />}
      </button>
      {open && (
        <div className="px-4 py-3 space-y-1.5 border-t border-[#E6E2D9] bg-white">
          <SubField label="질문 의도" value={question.intent} />
          <SubField label="예상 응답" value={question.expectedResponses.join(', ')} />
          <SubField label="보조 질문" value={question.followUp} />
          <SubField label="참고" value={question.scripture} />
          <SubField label="연결" value={question.bridge} />
        </div>
      )}
    </div>
  )
}

function SubField({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-[12.5px] leading-relaxed pl-2">
      <span className="font-semibold text-[#57534E]">· {label}: </span>
      <span className="text-[#57534E]">{value}</span>
    </div>
  )
}
