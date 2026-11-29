'use client'

import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, AlertCircle, XCircle, LogIn } from 'lucide-react'

export default function CheckInPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const token = params?.token as string
  const aid = searchParams?.get('aid')

  const [status, setStatus] = useState<'loading' | 'success' | 'already' | 'error' | 'unauthorized'>('loading')
  const [studentName, setStudentName] = useState('')
  const [checkInAt, setCheckInAt] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!aid) {
      setStatus('error')
      setErrorMsg('잘못된 접근입니다.')
      return
    }

    fetch('/school/api/events/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application_id: aid, event_token: token }),
    })
      .then(async (r) => {
        const data = await r.json()
        if (r.status === 401) {
          setStatus('unauthorized')
          setErrorMsg('체크인은 행사 담당자만 할 수 있습니다. 로그인 후 다시 시도해주세요.')
          return
        }
        if (r.status === 403) {
          setStatus('unauthorized')
          setErrorMsg('이 행사의 담당자만 체크인할 수 있습니다.')
          return
        }
        if (data.error) {
          setStatus('error')
          setErrorMsg(data.error)
          return
        }
        setStudentName(data.student_name)
        setCheckInAt(data.check_in_at)
        setStatus(data.already_checked_in ? 'already' : 'success')
      })
      .catch(() => {
        setStatus('error')
        setErrorMsg('체크인 처리 중 오류가 발생했습니다.')
      })
  }, [aid, token])

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-[#FAF9F6] text-[#161614] px-5 break-keep">
      <div className="max-w-sm w-full">
        {status === 'loading' && (
          <div className="bg-white rounded-md border border-[#E6E2D9] p-8 text-center space-y-4">
            <div className="w-10 h-10 border-2 border-[#E6E2D9] border-t-[#161614] rounded-full animate-spin mx-auto" />
            <p className="text-[14px] text-[#57534E]">체크인 처리 중...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center bg-white rounded-md border border-[#C5D6CC] p-8 space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#F4F7F5] border border-[#C5D6CC] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[#2F483B]" />
            </div>
            <h1 className="font-editorial text-[1.5rem] font-medium text-[#161614]">
              체크인 완료
            </h1>
            <p className="text-[17px] font-semibold text-[#161614]">{studentName}</p>
            <p className="text-[13px] text-[#57534E]">
              {new Date(checkInAt).toLocaleString('ko-KR')}
            </p>
          </div>
        )}

        {status === 'already' && (
          <div className="text-center bg-white rounded-md border border-[#E6D9B8] p-8 space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#FAF5EB] border border-[#E6D9B8] flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8 text-[#854D0E]" />
            </div>
            <h1 className="font-editorial text-[1.4rem] font-medium text-[#161614]">
              이미 체크인됨
            </h1>
            <p className="text-[16px] font-semibold text-[#161614]">{studentName}</p>
            <p className="text-[13px] text-[#57534E]">
              {checkInAt ? new Date(checkInAt).toLocaleString('ko-KR') : ''}
            </p>
          </div>
        )}

        {status === 'unauthorized' && (
          <div className="text-center bg-white rounded-md border border-[#E6E2D9] p-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center mx-auto">
              <LogIn className="w-7 h-7 text-[#161614]" />
            </div>
            <h1 className="font-editorial text-[1.35rem] font-medium text-[#161614]">
              담당자 로그인이 필요합니다
            </h1>
            <p className="text-[13.5px] text-[#57534E] leading-relaxed">{errorMsg}</p>
            <Link
              href={`/login?redirect=/school/events/${token}/checkin?aid=${aid || ''}`}
              className="inline-flex items-center justify-center min-h-[44px] w-full px-6 py-2.5 bg-[#161614] text-white text-[14px] font-medium rounded-md hover:bg-[#2C2C28] transition-colors"
            >
              로그인하러 가기
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center bg-white rounded-md border border-[#FECACA] p-8 space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8 text-[#991B1B]" />
            </div>
            <h1 className="font-editorial text-[1.35rem] font-medium text-[#161614]">
              체크인 실패
            </h1>
            <p className="text-[13.5px] text-[#57534E]">{errorMsg}</p>
          </div>
        )}
      </div>
    </div>
  )
}
