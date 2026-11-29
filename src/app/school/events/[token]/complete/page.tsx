'use client'

import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { CheckCircle2, Download, Home, Share2, Copy } from 'lucide-react'

export default function CompletePage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const token = params?.token as string
  const aid = searchParams?.get('aid')

  const [event, setEvent] = useState<{ title: string; start_date: string | null } | null>(null)
  const [application, setApplication] = useState<{
    student_name: string
    grade: string
    parent_name: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch(`/school/api/events/${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.event)
          setEvent({ title: data.event.title, start_date: data.event.start_date })
      })
  }, [token])

  useEffect(() => {
    if (!aid) return
    fetch(`/school/api/events/${token}/application/${aid}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.application) {
          setApplication({
            student_name: data.application.student_name,
            grade: data.application.grade,
            parent_name: data.application.parent_name,
          })
        }
      })
      .catch(() => {})
  }, [aid, token])

  const checkinUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/school/events/${token}/checkin?aid=${aid}`
      : ''

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '행사 신청 완료',
          text: `${event?.title} 신청이 완료되었습니다.`,
          url: window.location.href,
        })
      } catch {}
    } else {
      handleCopy()
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const handleDownloadQR = () => {
    const svg = document.querySelector('#qr-code svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    img.onload = () => {
      canvas.width = 400
      canvas.height = 400
      ctx?.drawImage(img, 0, 0, 400, 400)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => {
        if (!blob) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `체크인_QR_${application?.student_name || ''}.png`
        a.click()
      })
    }
    img.src = url
  }

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] py-10 sm:py-12 break-keep">
      <div className="max-w-md mx-auto px-5">
        {/* Success */}
        <div className="text-center mb-8 space-y-3">
          <div className="w-16 h-16 rounded-full bg-[#F4F7F5] border border-[#C5D6CC] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-[#2F483B]" />
          </div>
          <h1 className="font-editorial text-[1.75rem] font-medium text-[#161614]">
            신청이 완료되었습니다
          </h1>
          <p className="text-[14px] text-[#57534E]">
            {event?.title} 참가 신청이 정상적으로 접수되었습니다.
          </p>
        </div>

        {/* Application Summary */}
        {application && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-5 mb-5">
            <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-3 pb-2.5 border-b border-[#E6E2D9]">
              신청 내역
            </h2>
            <div className="space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#8C877E]">학생 이름</span>
                <span className="font-medium text-[#161614]">{application.student_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8C877E]">학년</span>
                <span className="font-medium text-[#161614]">{application.grade}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8C877E]">보호자</span>
                <span className="font-medium text-[#161614]">{application.parent_name}</span>
              </div>
            </div>
          </div>
        )}

        {/* QR Code */}
        <div className="bg-white rounded-md border border-[#E6E2D9] p-6 mb-6">
          <h2 className="font-editorial text-[1.05rem] font-semibold text-[#161614] mb-1 text-center">
            행사 입장 QR 코드
          </h2>
          <p className="text-[12.5px] text-[#57534E] mb-5 text-center">
            행사 당일 이 화면을 보여주거나 이미지로 저장해 제시해주세요.
          </p>
          <div id="qr-code" className="flex justify-center mb-5">
            <div className="p-4 bg-white border border-[#E6E2D9] rounded-md">
              <QRCodeSVG value={checkinUrl} size={196} level="M" />
            </div>
          </div>
          <button
            type="button"
            onClick={handleDownloadQR}
            className="w-full min-h-[44px] py-2.5 bg-[#FAF9F6] border border-[#E6E2D9] text-[#161614] text-[13.5px] font-medium rounded-md flex items-center justify-center gap-2 hover:bg-[#F4F1EA] transition-colors"
          >
            <Download className="w-4 h-4 text-[#57534E]" />
            <span>QR 이미지 저장</span>
          </button>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="w-full min-h-[48px] py-3 bg-[#161614] text-white text-[14.5px] font-medium rounded-md flex items-center justify-center gap-2 hover:bg-[#2C2C28] transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>신청서 링크 공유하기</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="w-full min-h-[44px] py-2.5 bg-white text-[#161614] text-[14px] font-medium rounded-md border border-[#E6E2D9] flex items-center justify-center gap-2 hover:bg-[#F4F1EA] transition-colors"
          >
            <Copy className="w-4 h-4 text-[#57534E]" />
            <span>{copied ? '복사되었습니다' : '링크 복사'}</span>
          </button>
          <Link
            href="/school"
            className="w-full min-h-[44px] py-2.5 text-[#57534E] text-[13.5px] font-medium text-center flex items-center justify-center gap-2 hover:text-[#161614] transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>교회학교 홈으로</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
