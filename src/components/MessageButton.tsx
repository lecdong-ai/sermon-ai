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
const BUTTON_SIZE = 46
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

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sending) setOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, sending])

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
        className={`z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#161614] hover:bg-[#2C2C28] text-white border border-[#161614] shadow-sm flex items-center justify-center group select-none touch-none transition-transform duration-150 ${
          hasMoved ? 'cursor-grabbing scale-105 ring-2 ring-[#2F483B]/40' : 'cursor-pointer'
        } ${pos ? '' : defaultPositionClass}`}
        aria-label="문의 및 의견 보내기 (드래그로 위치 이동)"
        title="문의 보내기 · 드래그하여 위치 이동"
      >
        {hasMoved ? (
          <GripVertical className="w-4 h-4 text-white/80" aria-hidden="true" />
        ) : (
          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
        )}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2F483B] text-[10px] font-semibold text-white flex items-center justify-center ring-2 ring-white pointer-events-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showToast && (
        <div
          role="status"
          className="fixed z-50 bottom-20 right-4 sm:right-6 px-4 py-3 rounded-md bg-white border border-[#E6E2D9] text-[#161614] shadow-md animate-fade-in"
        >
          <p className="text-[13px] font-medium flex items-center gap-2 break-keep">
            <Check className="w-4 h-4 text-[#2F483B] shrink-0" aria-hidden="true" />
            문의가 접수되었습니다. 검토 후 답변 드리겠습니다.
          </p>
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-[#161614]/40 animate-fade-in"
          onClick={handleClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-white border border-[#E6E2D9] rounded-md shadow-[0_20px_50px_rgba(22,22,20,0.14)] overflow-hidden flex flex-col animate-modal-in text-[#161614]"
          >
            {/* 헤더 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E2D9] shrink-0">
              <div>
                <h2 id="message-modal-title" className="font-editorial text-[17px] font-semibold text-[#161614]">
                  사역팀에 문의하기
                </h2>
                <p className="text-[12.5px] text-[#57534E] mt-0.5">
                  남겨주신 내용은 검토 후 정성껏 답변드립니다
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={sending}
                aria-label="문의 창 닫기"
                className="w-9 h-9 rounded-md flex items-center justify-center text-[#57534E] hover:text-[#161614] hover:bg-[#FAF9F6] transition-colors disabled:opacity-30"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* 본문 */}
            <div className="p-6 space-y-4">
              {sent ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center">
                    <Check className="w-6 h-6 text-[#2F483B]" aria-hidden="true" />
                  </div>
                  <h3 className="font-editorial text-[17px] font-semibold text-[#161614]">전송되었습니다</h3>
                  <p className="text-[13.5px] text-[#57534E] break-keep">
                    답변은 [내 메시지]에서 확인하실 수 있습니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose()
                      router.push('/messages')
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-md bg-[#FAF9F6] text-[#161614] border border-[#E6E2D9] text-[13px] font-medium hover:bg-[#F4F1EA] transition-colors"
                  >
                    <Inbox className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                    내 메시지 보기
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-[12.5px] font-medium text-[#161614] mb-2 block">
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
                            className={`min-h-[40px] px-2 py-2 rounded-md border text-[12.5px] font-medium transition-colors break-keep ${
                              active
                                ? 'bg-[#161614] text-white border-[#161614]'
                                : 'bg-[#FAF9F6] border-[#E6E2D9] text-[#57534E] hover:text-[#161614] hover:border-[#CFC9BD]'
                            }`}
                            title={c.description}
                          >
                            {c.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="msg-subject" className="text-[12.5px] font-medium text-[#161614] mb-1.5 block">
                      제목 <span className="text-[#8C877E] font-normal">(선택)</span>
                    </label>
                    <input
                      id="msg-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      maxLength={100}
                      placeholder="간단한 제목을 입력해주세요"
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#E6E2D9] rounded-md text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#161614] transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="msg-body" className="text-[12.5px] font-medium text-[#161614]">
                        내용
                      </label>
                      <span
                        className={`text-[11.5px] tabular-nums ${
                          message.length > 500 ? 'text-[#991B1B]' : 'text-[#8C877E]'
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
                      className="w-full px-3.5 py-3 bg-white border border-[#E6E2D9] rounded-md text-[14px] text-[#161614] placeholder:text-[#8C877E] focus:outline-none focus:border-[#161614] transition-colors resize-none leading-relaxed"
                    />
                  </div>

                  {error && (
                    <p className="text-[12.5px] text-[#991B1B] flex items-center gap-1.5 bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-md">
                      <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {error}
                    </p>
                  )}
                </>
              )}
            </div>

            {!sent && (
              <div className="px-6 py-3.5 border-t border-[#E6E2D9] flex items-center justify-end gap-2 bg-[#FAF9F6]">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={sending}
                  className="px-4 py-2 min-h-[42px] rounded-md text-[13px] font-medium text-[#57534E] hover:text-[#161614] hover:bg-[#F4F1EA] transition-colors disabled:opacity-30"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending || !message.trim()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 min-h-[42px] rounded-md bg-[#161614] hover:bg-[#2C2C28] disabled:bg-[#E6E2D9] disabled:text-[#8C877E] disabled:cursor-not-allowed text-white text-[13.5px] font-medium transition-colors"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      전송 중...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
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
