'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { resetUserCache } from '@/lib/storage'
import { CheckCircle2 } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const [confirming, setConfirming] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const clearAllLocalData = (): number => {
    // 삭제 대상: sermonai_* (user-scoped) + 비-scoped 앱 데이터
    // 보존: sb-*-auth-token (Supabase 세션), theme/UI 설정
    const APP_KEY_PATTERNS = [
      /^sermonai_/,           // user-scoped 데이터
      /^custom_projects$/,    // custom projects (전역)
      /^sermon-options$/,     // dashboard 설정
      /^loom_/,               // SermonLoom
      /^sermon-wizard-/,      // SermonWizard 초안
    ]
    let removed = 0
    const toRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key) continue
      if (APP_KEY_PATTERNS.some(re => re.test(key))) {
        toRemove.push(key)
      }
    }
    toRemove.forEach(k => { localStorage.removeItem(k); removed++ })
    resetUserCache()
    return removed
  }

  const handleClearLocalStorage = () => {
    if (confirming !== 'local') {
      setConfirming('local')
      setMessage(null)
      return
    }
    setProcessing(true)
    setMessage(null)
    try {
      const removed = clearAllLocalData()
      setMessage({ type: 'ok', text: `${removed}개 항목을 삭제했습니다. 페이지를 새로고침하면 변경 사항이 반영됩니다.` })
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.message || '삭제 중 오류가 발생했습니다.' })
    } finally {
      setProcessing(false)
      setConfirming(null)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    resetUserCache()
    router.push('/login')
  }

  const handleFullReset = async () => {
    if (confirming !== 'full') {
      setConfirming('full')
      setMessage(null)
      return
    }
    setProcessing(true)
    setMessage(null)
    try {
      // 1. 클라우드 Supabase DB에서 내 모든 설교, 시리즈, 강해, 큐티 데이터 일괄 삭제
      const res = await fetch('/api/user/reset-all', { method: 'POST' })
      const resData = await res.json()
      if (!resData.success) {
        throw new Error(resData.error || 'DB 초기화에 실패했습니다.')
      }

      // 2. 로컬 브라우저 캐시 삭제
      clearAllLocalData()
      setMessage({ type: 'ok', text: '내 모든 설교, 강해, 시리즈, 큐티, 찬양 콘티 및 로컬 캐시가 성공적으로 초기화되었습니다. 잠시 후 새로고침됩니다...' })
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.message || '초기화 중 오류가 발생했습니다.' })
    } finally {
      setProcessing(false)
      setConfirming(null)
    }
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto scrollbar-thin bg-[#FAF9F6] text-[#161614]">
      <div className="max-w-[720px] w-full mx-auto px-6 py-10 space-y-6">
        <div className="border-b border-[#E6E2D9] pb-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8C877E]">Workspace Preferences</p>
          <h1 className="font-editorial text-3xl font-semibold text-[#161614] mt-1 tracking-tight">설정</h1>
          <p className="text-sm text-[#57534E] mt-1">데이터 관리 및 초기화</p>
        </div>

        {message && (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
            message.type === 'ok'
              ? 'bg-[#2F483B]/10 text-[#2F483B] border border-[#2F483B]/25'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}>
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {message.text}
          </div>
        )}

        {/* User Info */}
        <div className="bg-white border border-[#E6E2D9] rounded-xl p-6 shadow-xs">
          <h2 className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.14em] mb-4">계정 정보</h2>
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center text-xs font-semibold text-[#2F483B]">
              {user?.email?.slice(0, 2).toUpperCase() || '?'}
            </div>
            <div>
              <p className="text-sm font-medium text-[#161614]">{user?.email || '로그인 필요'}</p>
              <p className="text-xs text-[#8C877E] mt-0.5">ID: {user?.id?.slice(0, 8) || '—'}</p>
            </div>
          </div>
        </div>

        {/* Reset Local Storage */}
        <div className="bg-white border border-[#E6E2D9] rounded-xl p-6 shadow-xs">
          <h2 className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.14em] mb-2">로컬 데이터 초기화</h2>
          <p className="text-sm text-[#57534E] mb-4 leading-relaxed">
            이 브라우저에 저장된 모든 로컬 데이터(연구 노트 임시본, 설교 준비, 원고, 커스텀 프로젝트, SermonLoom, Wizard 초안)를 삭제합니다.
            Supabase 서버에 저장된 데이터는 그대로 유지됩니다.
          </p>
          <button
            onClick={handleClearLocalStorage}
            disabled={processing}
            className={`text-xs px-4 py-2 rounded-lg font-medium transition-all ${
              confirming === 'local'
                ? 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100'
                : 'bg-[#F4F1EA] text-[#161614] border border-[#E6E2D9] hover:bg-[#EAE5DA]'
            } disabled:opacity-50`}
          >
            {processing ? '처리 중...' : confirming === 'local' ? '정말 삭제하시겠습니까? 다시 클릭하세요' : '로컬 데이터 삭제'}
          </button>
        </div>

        {/* Full Reset */}
        <div className="bg-white border border-rose-200 rounded-xl p-6 shadow-xs">
          <h2 className="text-[11px] font-semibold text-rose-700 uppercase tracking-[0.14em] mb-2">클라우드 DB & 로컬 전체 초기화</h2>
          <p className="text-sm text-[#57534E] mb-4 leading-relaxed">
            클라우드 Supabase DB에 저장된 내 모든 설교, 시리즈, 성경 한권강해, 큐티, 찬양 콘티와 브라우저 로컬 캐시를 완전히 삭제합니다.
            <br />
            <span className="text-[#8C877E] text-xs">※ Supabase 서버에 저장된 연구 노트와 계정 로그인 세션은 유지됩니다.</span>
          </p>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleFullReset}
              disabled={processing}
              className={`text-xs px-4 py-2 rounded-lg font-medium transition-all ${
                confirming === 'full'
                  ? 'bg-rose-600 text-white border border-rose-600 hover:bg-rose-700'
                  : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
              } disabled:opacity-50`}
            >
              {processing ? '처리 중...' : confirming === 'full' ? '정말 초기화하시겠습니까? 다시 클릭하세요' : '전체 초기화'}
            </button>
            <button
              onClick={handleSignOut}
              className="text-xs px-4 py-2 rounded-lg font-medium bg-[#F4F1EA] text-[#57534E] border border-[#E6E2D9] hover:text-[#161614] hover:bg-[#EAE5DA] transition-all"
            >
              로그아웃
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
