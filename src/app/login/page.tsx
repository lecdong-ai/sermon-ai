'use client'

import { Suspense, useState, useCallback, useMemo } from 'react'
import { createClient, hasSupabaseClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Mail,
  Lock,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  BookOpen,
  Sparkles,
  ShieldCheck,
  Info,
} from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-[#FAF8F4]">
          <div className="flex flex-col items-center gap-3">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 rounded-full border-2 border-[#E6E0D6]" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#D97706] animate-spin" />
            </div>
            <p className="text-sm text-[#7A8190] font-medium">잠시만 기다려 주세요...</p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function validatePassword(password: string) {
  if (password.length < 6) return '비밀번호는 최소 6자 이상이어야 합니다.'
  return null
}

function getRedirectContext(redirect: string): string | null {
  if (!redirect || redirect === '/') return null
  if (redirect.startsWith('/advanced')) return '말씀 연구실로 이동하려면 로그인해 주세요.'
  if (redirect.startsWith('/workspace')) return '설교 워크스페이스로 이동하려면 로그인해 주세요.'
  if (redirect.startsWith('/dashboard')) return '설교 대시보드로 이동하려면 로그인해 주세요.'
  if (redirect.startsWith('/school')) return '교회학교 사역 공간으로 이동하려면 로그인해 주세요.'
  if (redirect.startsWith('/conti')) return '예배 찬양 콘티 작업실로 이동하려면 로그인해 주세요.'
  if (redirect.startsWith('/mypage')) return '마이페이지로 이동하려면 로그인해 주세요.'
  if (redirect.startsWith('/admin')) return '관리자 공간으로 이동하려면 로그인해 주세요.'
  return '요청하신 사역 공간으로 이동하려면 로그인해 주세요.'
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams?.get('redirect') || '/'
  const redirectContext = useMemo(() => getRedirectContext(redirect), [redirect])

  const [supabase] = useState(() => {
    if (!hasSupabaseClient()) return null as any
    return createClient()
  })
  const isSupabaseReady = hasSupabaseClient()

  const validate = useCallback(() => {
    const errors: { email?: string; password?: string } = {}
    if (!email.trim()) errors.email = '이메일을 입력해주세요.'
    else if (!validateEmail(email)) errors.email = '올바른 이메일 형식이 아닙니다.'
    if (mode !== 'reset') {
      if (!password) errors.password = '비밀번호를 입력해주세요.'
      else {
        const pwErr = validatePassword(password)
        if (pwErr) errors.password = pwErr
      }
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }, [email, password, mode])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setResetSent(false)
    if (!isSupabaseReady) {
      setError('Supabase 인증이 구성되지 않았습니다.')
      return
    }
    if (!validate()) return

    setLoading(true)

    if (mode === 'reset') {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${location.origin}/auth/callback?next=/mypage`,
      })
      if (error) setError(error.message)
      else setResetSent(true)
      setLoading(false)
      return
    }

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setError('이메일 또는 비밀번호가 올바르지 않습니다.')
        } else if (error.message.includes('Email not confirmed')) {
          setError('이메일 인증이 완료되지 않았습니다. 메일함을 확인해주세요.')
        } else {
          setError(error.message)
        }
      } else {
        router.push(redirect)
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      })
      if (error) {
        if (error.message.includes('already registered')) {
          setError('이미 가입된 이메일입니다. 로그인해주세요.')
        } else {
          setError(error.message)
        }
      } else {
        setError('')
        setMode('login')
        setPassword('')
        setResetSent(true)
      }
    }
    setLoading(false)
  }

  const handleKakao = async () => {
    if (!isSupabaseReady) return
    setLoading(true)
    await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${redirect}`,
        scopes: 'profile_nickname, profile_image',
      },
    })
    setLoading(false)
  }

  const handleGoogle = async () => {
    if (!isSupabaseReady) return
    setLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${redirect}`,
      },
    })
    if (error) setError(error.message)
    setLoading(false)
  }

  const switchMode = (newMode: 'login' | 'signup' | 'reset') => {
    setMode(newMode)
    setError('')
    setFieldErrors({})
    setResetSent(false)
    setShowPassword(false)
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF8F4] text-[#1A1D24] flex flex-col justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-4xl mx-auto">
        {/* Top back link */}
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#525866] hover:text-[#1A1D24] transition-colors min-h-[44px] px-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>홈으로 돌아가기</span>
          </Link>
        </div>

        {/* Main Split Editorial Card */}
        <div className="bg-[#FFFFFF] rounded-3xl border border-[#E6E0D6] shadow-elevated overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Pastoral Study Panel (Desktop) */}
          <aside className="hidden lg:flex lg:col-span-5 bg-[#0F1629] text-[#F8F6F1] p-10 flex-col justify-between relative overflow-hidden">
            <div
              className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none opacity-20"
              style={{ background: 'radial-gradient(circle, #D97706 0%, transparent 70%)' }}
            />
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#FDE68A]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Bunker 목양 서재</span>
              </div>

              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-semibold leading-snug tracking-tight text-[#F8F6F1] break-keep">
                  말씀을 연구하고 영혼을 돌보는 시간에 온전히 집중하세요
                </h2>
                <p className="text-sm text-[#CBD5E1] leading-relaxed break-keep">
                  설교 준비부터 교회학교 공지문, 찬양 콘티, 매일 큐티까지 하나의 계정으로 이어집니다.
                </p>
              </div>

              <ul className="space-y-3.5 pt-2 text-sm text-[#E2E8F0]">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                  <span className="break-keep">모든 사역 도구 100% 영구 무료 제공</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#F5B942] shrink-0 mt-0.5" />
                  <span className="break-keep">설교 연구 · 6종 가공 · 노션 세컨드 브레인 연동</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 text-[#93C5FD] shrink-0 mt-0.5" />
                  <span className="break-keep">클라우드 자동 저장으로 언제 어디서나 이어쓰기</span>
                </li>
              </ul>
            </div>

            <blockquote className="relative z-10 pt-8 mt-8 border-t border-white/10 space-y-1.5">
              <p className="font-serif text-sm text-[#F8F6F1]/90 leading-relaxed break-keep">
                &ldquo;여호와는 나의 목자시니 내게 부족함이 없으리로다&rdquo;
              </p>
              <footer className="text-xs text-[#94A3B8]">시편 23편 1절</footer>
            </blockquote>
          </aside>

          {/* Right Auth Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 md:p-12">
            <div className="max-w-md mx-auto">
              {/* Mobile Brand Emblem + Heading */}
              <div className="mb-7 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D97706] mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                  <span>BUNKER 목양 계정</span>
                </div>
                <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D24] break-keep">
                  {mode === 'login'
                    ? '다시 오신 것을 환영합니다'
                    : mode === 'signup'
                      ? '사역의 서재를 시작해 보세요'
                      : '비밀번호 재설정'}
                </h1>
                <p className="text-sm sm:text-[15px] text-[#525866] leading-relaxed break-keep">
                  {mode === 'login' && '이메일 또는 간편 로그인으로 나의 사역 공간에 접속하세요.'}
                  {mode === 'signup' && '무료 계정을 만들고 모든 사역 도구를 자유롭게 이용해 보세요.'}
                  {mode === 'reset' && '가입하신 이메일을 입력하시면 재설정 링크를 보내드립니다.'}
                </p>
              </div>

              {/* Redirect Context Banner */}
              {redirectContext && mode !== 'reset' && (
                <div
                  role="status"
                  className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 text-sm text-[#92400E]"
                >
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                  <span className="font-medium break-keep">{redirectContext}</span>
                </div>
              )}

              {/* Mode Switcher Tabs (Login / Signup) */}
              {mode !== 'reset' && (
                <div
                  role="tablist"
                  aria-label="인증 방식 선택"
                  className="grid grid-cols-2 p-1 rounded-xl bg-[#F3EFE8] border border-[#E6E0D6] mb-6"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => switchMode('login')}
                    className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all break-keep ${
                      mode === 'login'
                        ? 'bg-[#FFFFFF] text-[#1A1D24] shadow-xs'
                        : 'text-[#525866] hover:text-[#1A1D24]'
                    }`}
                  >
                    로그인
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => switchMode('signup')}
                    className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all break-keep ${
                      mode === 'signup'
                        ? 'bg-[#FFFFFF] text-[#1A1D24] shadow-xs'
                        : 'text-[#525866] hover:text-[#1A1D24]'
                    }`}
                  >
                    회원가입
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Email Field */}
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="block text-sm font-semibold text-[#1A1D24]">
                    이메일 주소
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8190] pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@church.or.kr"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setFieldErrors((p) => ({ ...p, email: undefined }))
                      }}
                      aria-invalid={!!fieldErrors.email}
                      aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                      className={`w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl border text-[15px] text-[#1A1D24] placeholder:text-[#7A8190]/80 outline-none transition-all bg-[#FFFFFF] ${
                        fieldErrors.email
                          ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                          : 'border-[#E6E0D6] hover:border-[#CFC6B8] focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15'
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p id="login-email-error" role="alert" className="text-xs font-medium text-red-600 pl-1">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Password Field */}
                {mode !== 'reset' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="login-password" className="block text-sm font-semibold text-[#1A1D24]">
                        비밀번호
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => switchMode('reset')}
                          className="text-xs font-medium text-[#525866] hover:text-[#D97706] hover:underline transition-colors py-1"
                        >
                          비밀번호를 잊으셨나요?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8190] pointer-events-none" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                        placeholder={mode === 'signup' ? '6자 이상 입력해 주세요' : '비밀번호 입력'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value)
                          setFieldErrors((p) => ({ ...p, password: undefined }))
                        }}
                        aria-invalid={!!fieldErrors.password}
                        aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                        className={`w-full min-h-[48px] pl-10 pr-12 py-3 rounded-xl border text-[15px] text-[#1A1D24] placeholder:text-[#7A8190]/80 outline-none transition-all bg-[#FFFFFF] ${
                          fieldErrors.password
                            ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                            : 'border-[#E6E0D6] hover:border-[#CFC6B8] focus:border-[#D97706] focus:ring-2 focus:ring-[#D97706]/15'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-[#7A8190] hover:text-[#1A1D24] hover:bg-[#F3EFE8] transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p id="login-password-error" role="alert" className="text-xs font-medium text-red-600 pl-1">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>
                )}

                {/* Form Error / Success Alerts */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-xl break-keep"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                    <span>{error}</span>
                  </div>
                )}

                {resetSent && mode === 'login' && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 text-sm text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 rounded-xl break-keep"
                  >
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" />
                    <span>회원가입 확인 이메일이 발송되었습니다. 메일함을 확인해주세요.</span>
                  </div>
                )}

                {resetSent && mode === 'reset' && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 text-sm text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 rounded-xl break-keep"
                  >
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" />
                    <span>비밀번호 재설정 링크가 이메일로 발송되었습니다. 메일함을 확인해주세요.</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] py-3.5 px-5 rounded-xl bg-[#D97706] hover:bg-[#B45309] active:scale-[0.99] text-white font-bold text-[15px] shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed break-keep"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      처리 중...
                    </span>
                  ) : mode === 'login' ? (
                    '이메일로 로그인'
                  ) : mode === 'signup' ? (
                    '무료 계정 만들기'
                  ) : (
                    '재설정 링크 보내기'
                  )}
                </button>
              </form>

              {/* OAuth Social Login */}
              {mode !== 'reset' && (
                <>
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#E6E0D6]" />
                    </div>
                    <div className="relative flex justify-center text-xs font-medium">
                      <span className="px-3 bg-[#FFFFFF] text-[#7A8190]">또는 간편 로그인</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleKakao}
                      disabled={loading}
                      className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#191919] font-bold text-[15px] flex items-center justify-center gap-2.5 transition-all disabled:opacity-50"
                    >
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="#191919" aria-hidden="true">
                        <path d="M12 3C6.48 3 2 6.58 2 11c0 2.84 1.87 5.33 4.68 6.74-.16.58-.58 2.1-.67 2.43-.1.4.15.4.31.29.13-.09 2.04-1.39 2.86-1.95.9.13 1.84.2 2.82.2 5.52 0 10-3.58 10-8s-4.48-8-10-8z" />
                      </svg>
                      <span>카카오로 계속하기</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleGoogle}
                      disabled={loading}
                      className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#FFFFFF] hover:bg-[#F3EFE8]/70 text-[#1A1D24] font-semibold text-[15px] flex items-center justify-center gap-2.5 border border-[#E6E0D6] transition-all disabled:opacity-50"
                    >
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      <span>Google로 계속하기</span>
                    </button>
                  </div>
                </>
              )}

              {/* Bottom Mode Toggle / Reset Back Link */}
              {mode === 'reset' && (
                <div className="text-center mt-6">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B5BDB] hover:underline min-h-[44px] px-3"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>로그인으로 돌아가기</span>
                  </button>
                </div>
              )}

              <p className="mt-6 text-center text-xs text-[#7A8190] leading-relaxed break-keep">
                Bunker 목양은 한국 교회 목회자와 교사를 위해 모든 기능을 무료로 제공합니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
