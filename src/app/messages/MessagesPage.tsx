'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, MessageSquare, CheckCircle2, Clock } from 'lucide-react'

interface Message {
  id: string
  user_id: string
  category: 'question' | 'request' | 'bug' | 'praise'
  subject: string | null
  message: string
  status: 'open' | 'in_progress' | 'resolved' | 'wontfix'
  admin_reply: string | null
  admin_replied_at: string | null
  created_at: string
  updated_at: string
}

const CATEGORY_META: Record<string, { label: string; style: string }> = {
  question: { label: '질문', style: 'bg-[#F4F1EA] text-[#161614] border-[#E6E2D9]' },
  request: { label: '요청', style: 'bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/25' },
  bug: { label: '버그', style: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]' },
  praise: { label: '감사', style: 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]' },
}

const STATUS_META: Record<string, { label: string; style: string }> = {
  open: { label: '대기중', style: 'bg-white text-[#57534E] border-[#E6E2D9]' },
  in_progress: { label: '처리중', style: 'bg-[#F4F1EA] text-[#161614] border-[#CFC9BD]' },
  resolved: { label: '해결', style: 'bg-[#2F483B] text-white border-[#2F483B]' },
  wontfix: { label: '검토됨', style: 'bg-[#FAF9F6] text-[#8C877E] border-[#E6E2D9]' },
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function MessagesPage() {
  const searchParams = useSearchParams()
  const focusId = searchParams?.get('focus')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/messages')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setMessages(data.messages)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (focusId && messages.length > 0) {
      setTimeout(() => {
        const el = document.getElementById(`msg-${focusId}`)
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        el?.classList.add('ring-2', 'ring-[#2F483B]')
        setTimeout(() => el?.classList.remove('ring-2', 'ring-[#2F483B]'), 2000)
      }, 100)
    }
  }, [focusId, messages])

  const replied = messages.filter((m) => m.admin_reply)
  const pending = messages.filter((m) => !m.admin_reply)

  return (
    <div id="main-content" className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">
      {/* Editorial Header */}
      <section className="bg-[#F4F1EA] border-b border-[#E6E2D9] py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-4">
          <Link
            href="/mypage"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>마이페이지로 돌아가기</span>
          </Link>

          <div className="space-y-2">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              INBOX · 사역자 문의함
            </p>
            <h1 className="font-editorial text-[1.85rem] sm:text-[2.25rem] font-medium tracking-[-0.02em] text-[#161614]">
              내 메시지
            </h1>
            <p className="text-[14.5px] text-[#57534E]">
              운영팀에 보내신 문의와 답변 기록을 확인하실 수 있습니다.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-12">
        {loading ? (
          <div className="bg-white border border-[#E6E2D9] rounded-md p-12 text-center text-[14px] text-[#57534E]">
            메시지를 불러오는 중입니다...
          </div>
        ) : messages.length === 0 ? (
          <div className="bg-white border border-[#E6E2D9] rounded-md p-12 text-center space-y-2">
            <MessageSquare className="w-8 h-8 text-[#8C877E] mx-auto mb-3 stroke-[1.5]" />
            <p className="font-editorial text-[1.1rem] font-medium text-[#161614]">
              아직 보낸 메시지가 없습니다
            </p>
            <p className="text-[13.5px] text-[#57534E]">
              우측 하단 문의 버튼을 통해 궁금한 점이나 제안을 남겨 주세요.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* 답변 완료 */}
            {replied.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E2D9]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2F483B]" />
                    <h2 className="font-editorial text-[1.1rem] font-medium text-[#161614]">
                      답변 완료
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-[#57534E]">{replied.length}건</span>
                </div>
                <div className="space-y-4">
                  {replied.map((m) => (
                    <MessageCard key={m.id} message={m} />
                  ))}
                </div>
              </section>
            )}

            {/* 대기중 */}
            {pending.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E2D9]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8C877E]" />
                    <h2 className="font-editorial text-[1.1rem] font-medium text-[#161614]">
                      확인 대기 중
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-[#57534E]">{pending.length}건</span>
                </div>
                <div className="space-y-4">
                  {pending.map((m) => (
                    <MessageCard key={m.id} message={m} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function MessageCard({ message }: { message: Message }) {
  const cat = CATEGORY_META[message.category] || CATEGORY_META.question
  const status = STATUS_META[message.status] || STATUS_META.open

  return (
    <article
      id={`msg-${message.id}`}
      className="bg-white border border-[#E6E2D9] rounded-md p-6 transition-all space-y-4"
    >
      <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#E6E2D9]">
        <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${cat.style}`}>
          {cat.label}
        </span>
        <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${status.style}`}>
          {status.label}
        </span>
        <span className="text-[12px] text-[#8C877E] ml-auto">
          {formatDate(message.created_at)}
        </span>
      </div>

      <div className="space-y-1.5">
        {message.subject && (
          <h3 className="font-editorial text-[1.05rem] font-semibold text-[#161614]">
            {message.subject}
          </h3>
        )}
        <p className="text-[14.5px] text-[#57534E] leading-[1.75] whitespace-pre-wrap">
          {message.message}
        </p>
      </div>

      {message.admin_reply && (
        <div className="bg-[#F4F1EA] border-l-2 border-[#2F483B] rounded-r-md p-4 sm:p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
            <span className="font-semibold tracking-[0.06em] uppercase text-[#2F483B]">
              운영팀 답변
            </span>
            {message.admin_replied_at && (
              <span className="text-[#8C877E]">{formatDate(message.admin_replied_at)}</span>
            )}
          </div>
          <p className="text-[14.5px] text-[#161614] leading-[1.75] whitespace-pre-wrap">
            {message.admin_reply}
          </p>
        </div>
      )}
    </article>
  )
}
