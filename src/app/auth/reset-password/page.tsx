'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Lock, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react'

function getSupabase() {
  return createClient()
}

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  useEffect(() => {
    getSupabase().auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login')
      }
    })
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('비밀번호는 최소 6자 이상이어야 합니다.')
      return
    }
    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }

    setLoading(true)
    const { error } = await getSupabase().auth.updateUser({ password })
    if (error) {
      setError(error.message)
    } else {
      setDone(true)
      setTimeout(() => router.push('/mypage'), 2000)
    }
    setLoading(false)
  }

  return (
    <div
      id="main-content"
      className="min-h-[calc(100vh-4.5rem)] bg-[#FAF9F6] text-[#161614] flex flex-col justify-center px-5 py-12 break-keep"
    >
      <div className="w-full max-w-md mx-auto">
        <div className="mb-5">
          <Link
            href="/mypage"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#57534E] hover:text-[#161614] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>마이페이지로 돌아가기</span>
          </Link>
        </div>

        <div className="bg-white rounded-md border border-[#E6E2D9] shadow-[0_6px_24px_rgba(22,22,20,0.04)] p-7 sm:p-10">
          <div className="mb-7 space-y-2">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
              ACCOUNT SECURITY
            </p>
            <h1 className="font-editorial text-[1.6rem] sm:text-[1.85rem] font-medium tracking-[-0.02em] text-[#161614]">
              새 비밀번호 설정
            </h1>
            <p className="text-[14.5px] text-[#57534E] leading-relaxed">
              계정에 사용할 새로운 비밀번호를 입력해 주세요.
            </p>
          </div>

          {done ? (
            <div className="bg-[#F4F1EA] border border-[#E6E2D9] rounded-md p-6 text-center space-y-3">
              <CheckCircle className="w-8 h-8 text-[#2F483B] mx-auto" />
              <p className="font-editorial text-[1.1rem] font-medium text-[#161614]">
                비밀번호가 변경되었습니다
              </p>
              <p className="text-[13.5px] text-[#57534E]">잠시 후 마이페이지로 이동합니다...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-[13.5px] font-medium text-[#161614]"
                >
                  새 비밀번호
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E] pointer-events-none" />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="6자 이상 입력"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[48px] pl-10 pr-11 py-3 rounded-md border border-[#E6E2D9] hover:border-[#CFC9BD] focus:border-[#161614] text-[15px] text-[#161614] placeholder:text-[#8C877E] outline-none transition-colors bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-[#8C877E] hover:text-[#161614] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-password"
                  className="block text-[13.5px] font-medium text-[#161614]"
                >
                  새 비밀번호 확인
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C877E] pointer-events-none" />
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="비밀번호를 한 번 더 입력"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-md border border-[#E6E2D9] hover:border-[#CFC9BD] focus:border-[#161614] text-[15px] text-[#161614] placeholder:text-[#8C877E] outline-none transition-colors bg-white"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 text-[13px] text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 rounded-md"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white font-medium text-[15px] transition-colors disabled:opacity-50"
              >
                {loading ? '처리 중...' : '비밀번호 변경'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
