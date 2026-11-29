'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { MessageSquare, X, Send, Check, Loader2, Inbox, GripVertical } from 'lucide-react'

type Category = 'question' | 'request' | 'bug' | 'praise'

const CATEGORIES: { key: Category; label: string; description: string }[] = [
  { key: 'question', label: '질문', description: '사용법이나 기능에 대한 궁금증' },
  { key: 'request', label: '기능 제안', description: '새로운 기능이나 개선 사항 제안' },
  { key: 'bug', label: '오류 신고', description: '발견한 문제점이나 오류' },
  { key: 'praise', label: '응원', description: '도움이 되었거나 좋아하셨던 점' },
]

const POS_KEY = 'bunker_msg_btn_pos'
const LAST_SEEN_KEY = 'bunker_msg_last_seen'
const DRAG_THRESHOLD = 6
const BUTTON_SIZE = 48
const MARGIN = 16
const SAFE_MIN = 0.04
const SAFE_MAX = 0.92

export default function MessageButton() {
  const router = useRouter()
  const pathname = usePathname() || '/'
  const isAdminRoute = pathname.startsWith('/admin')
  const isNotionRoute = pathname.startsWith('/notion')
  const isIntroRoute = pathname === '/intro'
  const isQtRoute = pathname.startsWith('/qt')

  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState<Category>('question')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showToast, setShowToast] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  // 드래그 앤 드롭 상태
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [hasMoved, setHasMoved] = useState(false)
  const latestPosRef = useRef<{ x: number; y: number } | null>(null)
  const dragStartRef = useRef<{
    pointerX: number
    pointerY: number
    btnX: number
    btnY: number
    moved: boolean
  } | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)

  // Esc로 모달 닫기
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sending) setOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, sending])

  // 저장된 위치 복원
  useEffect(() => {
    try {
      const raw = localStorage.getItem(POS_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { x: number; y: number }
        if (
          typeof parsed?.x === 'number' &&
          typeof parsed?.y === 'number' &&
          parsed.x >= 0 &&
          parsed.x <= 1 &&
          parsed.y >= 0 &&
          parsed.y <= 1
        ) {
          setPos(parsed)
          latestPosRef.current = parsed
        }
      }
    } catch {}
  }, [])

  // 미확인 답변 카운트 폴링
  useEffect(() => {
    if (isAdminRoute || isNotionRoute || isIntroRoute) return
    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/messages')
        if (!res.ok) return
        const data = await res.json()
        if (!data.success || !Array.isArray(data.messages)) return
        const lastSeen = Number(localStorage.getItem(LAST_SEEN_KEY) || 0)
        const count = data.messages.filter(
          (m: { admin_replied_at?: string }) =>
            m.admin_replied_at && new Date(m.admin_replied_at).getTime() > lastSeen
        ).length
        setUnreadCount(count)
      } catch {}
    }
    fetchUnread()
    const id = setInterval(fetchUnread, 60_000)
    return () => clearInterval(id)
  }, [isAdminRoute, isNotionRoute, isIntroRoute])

  const markAsSeen = () => {
    try {
      localStorage.setItem(LAST_SEEN_KEY, String(Date.now()))
    } catch {}
    setUnreadCount(0)
  }

  const savePos = (next: { x: number; y: number }) => {
    try {
      localStorage.setItem(POS_KEY, JSON.stringify(next))
    } catch {}
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (open) return
    if (e.pointerType === 'mouse' && e.button !== 0) return

    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return

    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      btnX: rect.left,
      btnY: rect.top,
      moved: false,
    }
    setIsDragging(true)
    setHasMoved(false)
  }

  useEffect(() => {
    if (!isDragging) return

    const handlePointerMove = (e: PointerEvent) => {
      const start = dragStartRef.current
      if (!start) return

      const dx = e.clientX - start.pointerX
      const dy = e.clientY - start.pointerY

      if (!start.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      if (!start.moved) {
        start.moved = true
        setHasMoved(true)
      }

      const maxX = window.innerWidth - BUTTON_SIZE - MARGIN
      const maxY = window.innerHeight - BUTTON_SIZE - MARGIN
      const newX = Math.max(MARGIN, Math.min(maxX, start.btnX + dx))
      const newY = Math.max(MARGIN, Math.min(maxY, start.btnY + dy))

      const next = { x: newX, y: newY }
      latestPosRef.current = next
      setPos(next)
    }

    const handlePointerUp = () => {
      const start = dragStartRef.current
      const latest = latestPosRef.current
      if (start?.moved && latest) {
        const ratioX = latest.x <= 1 ? latest.x : latest.x / window.innerWidth
        const ratioY = latest.y <= 1 ? latest.y : latest.y / window.innerHeight
        const safeX = Math.max(SAFE_MIN, Math.min(SAFE_MAX, ratioX))
        const safeY = Math.max(SAFE_MIN, Math.min(SAFE_MAX, ratioY))
        const finalPos = { x: safeX, y: safeY }
        latestPosRef.current = finalPos
        savePos(finalPos)
        setPos(finalPos)
      }
      setIsDragging(false)
      setHasMoved(false)
      setTimeout(() => {
        dragStartRef.current = null
      }, 0)
    }

    document.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('pointerup', handlePointerUp)
    document.addEventListener('pointercancel', handlePointerUp)
    return () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
      document.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [isDragging])

  const buttonStyle: React.CSSProperties = pos
    ? {
        position: 'fixed',
        left: pos.x <= 1 ? `${pos.x * 100}%` : `${pos.x}px`,
        top: pos.y <= 1 ? `${pos.y * 100}%` : `${pos.y}px`,
        transition: isDragging ? 'none' : 'left 180ms ease-out, top 180ms ease-out',
        right: 'auto',
        bottom: 'auto',
      }
    : {}

  const reset = () => {
    setCategory('question')
    setSubject('')
    setMessage('')
    setError(null)
    setSent(false)
  }

  const handleClose = () => {
    if (sending) return
    setOpen(false)
    setTimeout(reset, 200)
  }

  const handleSend = async () => {
    if (!message.trim()) {
      setError('메시지 내용을 입력해주세요.')
      return
    }
    if (message.length > 500) {
      setError('메시지는 500자 이내로 입력해주세요.')
      return
    }

    setSending(true)
    setError(null)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, subject, message }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || '전송에 실패했습니다.')

      setSent(true)
      setShowToast(true)
      setTimeout(() => setShowToast(false), 4000)
      setTimeout(() => handleClose(), 2000)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '전송 중 오류가 발생했습니다.')
    } finally {
      setSending(false)
    }
  }

  if (isAdminRoute || isNotionRoute || isIntroRoute) return null

  const defaultPositionClass = isQtRoute
    ? 'fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 right-4 sm:right-6'
    : 'fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:bottom-6 right-4 sm:right-6'

  return (
    <>
      {/* 절제된 플로팅 문의 버튼 (드래그 위치 이동 지원) */}
      <button
        ref={buttonRef}
        type="button"
        onPointerDown={handlePointerDown}
        onClick={(e) => {
          if (dragStartRef.current?.moved) {
            e.preventDefault()
            e.stopPropagation()
            return
          }
          setOpen(true)
          markAsSeen()
        }}
        style={buttonStyle}
        className={`z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0F1629]/95 hover:bg-[#192340] text-[#F5B942] border border-white/15 shadow-[0_10px_28px_-6px_rgba(11,16,32,0.45)] backdrop-blur-md flex items-center justify-center group select-none touch-none transition-all duration-150 ${
          hasMoved ? 'cursor-grabbing scale-105 ring-2 ring-[#F5B942]/40' : 'cursor-pointer hover:scale-[1.04]'
        } ${pos ? '' : defaultPositionClass}`}
        aria-label="문의 및 의견 보내기 (드래그로 위치 이동)"
        title="문의 보내기 · 드래그하여 위치 이동"
      >
        {hasMoved ? (
          <GripVertical className="w-4 h-4 text-[#F8F6F1]/80" aria-hidden="true" />
        ) : (
          <MessageSquare className="w-5 h-5 transition-transform group-hover:scale-105" aria-hidden="true" />
        )}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D97706] text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-[#0F1629] pointer-events-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* 전송 완료 토스트 */}
      {showToast && (
        <div
          role="status"
          className="fixed z-50 bottom-20 right-4 sm:right-6 px-4 py-3 rounded-xl bg-[#0F1629] border border-emerald-400/30 text-[#F8F6F1] shadow-xl backdrop-blur-md animate-fade-in"
        >
          <p className="text-[13px] font-medium flex items-center gap-2 break-keep">
            <Check className="w-4 h-4 text-[#34D399] shrink-0" aria-hidden="true" />
            문의가 접수되었습니다. 검토 후 답변 드리겠습니다.
          </p>
        </div>
      )}

      {/* 문의 모달 */}
      {open && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={handleClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-[#0F1629] border border-white/[0.12] rounded-2xl shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col animate-modal-in text-[#F8F6F1]"
          >
            {/* 헤더 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F5B942]/15 border border-[#F5B942]/30 flex items-center justify-center text-[#F5B942]">
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="message-modal-title" className="text-[15px] font-bold text-[#F8F6F1]">
                    사역팀에 문의하기
                  </h2>
                  <p className="text-[12px] text-slate-400">남겨주신 내용은 검토 후 정성껏 답변드립니다</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={sending}
                aria-label="문의 창 닫기"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors disabled:opacity-30"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* 본문 */}
            <div className="p-5 space-y-4">
              {sent ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <Check className="w-7 h-7 text-[#34D399]" aria-hidden="true" />
                  </div>
                  <h3 className="text-[16px] font-bold text-[#F8F6F1]">전송되었습니다</h3>
                  <p className="text-[13px] text-slate-400 break-keep">
                    답변은 [내 메시지]에서 확인하실 수 있습니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose()
                      router.push('/messages')
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F5B942]/15 text-[#F5B942] border border-[#F5B942]/30 text-[13px] font-semibold hover:bg-[#F5B942]/25 transition-colors"
                  >
                    <Inbox className="w-4 h-4" aria-hidden="true" />
                    내 메시지 보기
                  </button>
                </div>
              ) : (
                <>
                  {/* 카테고리 */}
                  <div>
                    <label className="text-[12px] font-semibold text-slate-300 mb-2 block">
                      문의 유형
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {CATEGORIES.map((c) => {
                        const active = category === c.key
                        return (
                          <button
                            key={c.key}
                            type="button"
                            onClick={() => setCategory(c.key)}
                            className={`min-h-[40px] px-2 py-2 rounded-xl border text-[12.5px] font-semibold transition-all break-keep ${
                              active
                                ? 'bg-[#F5B942] text-[#0B1020] border-transparent shadow-sm'
                                : 'bg-white/[0.04] border-white/[0.08] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                            title={c.description}
                          >
                            {c.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* 제목 */}
                  <div>
                    <label htmlFor="msg-subject" className="text-[12px] font-semibold text-slate-300 mb-1.5 block">
                      제목 <span className="text-slate-500 font-normal">(선택)</span>
                    </label>
                    <input
                      id="msg-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      maxLength={100}
                      placeholder="간단한 제목을 입력해주세요"
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-white/[0.05] border border-white/[0.10] rounded-xl text-[14px] text-[#F8F6F1] placeholder:text-slate-400 focus:outline-none focus:border-[#F5B942]/60 focus:bg-white/[0.08] transition-colors"
                    />
                  </div>

                  {/* 메시지 */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="msg-body" className="text-[12px] font-semibold text-slate-300">
                        내용
                      </label>
                      <span
                        className={`text-[11.5px] tabular-nums ${
                          message.length > 500 ? 'text-rose-400' : 'text-slate-400'
                        }`}
                      >
                        {message.length} / 500
                      </span>
                    </div>
                    <textarea
                      id="msg-body"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={500}
                      rows={5}
                      placeholder="불편한 점이나 제안하고 싶은 내용을 편하게 남겨주세요."
                      className="w-full px-3.5 py-3 bg-white/[0.05] border border-white/[0.10] rounded-xl text-[14px] text-[#F8F6F1] placeholder:text-slate-400 focus:outline-none focus:border-[#F5B942]/60 focus:bg-white/[0.08] transition-colors resize-none leading-relaxed"
                    />
                  </div>

                  {error && (
                    <p className="text-[12.5px] text-rose-300 flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-xl">
                      <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {error}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* 푸터 */}
            {!sent && (
              <div className="px-5 py-3.5 border-t border-white/[0.08] flex items-center justify-end gap-2 bg-white/[0.02]">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={sending}
                  className="px-4 py-2 min-h-[42px] rounded-xl text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-30"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending || !message.trim()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 min-h-[42px] rounded-xl bg-[#F5B942] hover:bg-[#F7C55F] disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-[#0B1020] text-[13.5px] font-bold transition-colors"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      전송 중...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      보내기
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
