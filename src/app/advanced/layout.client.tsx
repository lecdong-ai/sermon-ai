'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import AdvancedSidebar from '@/components/advanced/Sidebar'
import AdvancedHeader from '@/components/advanced/Header'
import { Loader2 } from 'lucide-react'

export default function AdvancedLayoutClient({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [checking, setChecking] = useState(true)
  const [isSupporter, setIsSupporter] = useState(false)
  const [isAdminUser, setIsAdminUser] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isPreview = pathname?.startsWith('/advanced/preview')
  const isEditorialLight = true
  const isGraphRoute = pathname?.startsWith('/advanced/graph')

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    // Preview mode: skip all checks, render immediately
    if (isPreview) {
      setChecking(false)
      setIsSupporter(true)
      return
    }

    if (authLoading) return

    if (!user) {
      router.push('/login?redirect=/advanced')
      return
    }

    Promise.all([
      fetch('/api/admin/check-role').then((r) => r.json()),
      fetch('/api/usage').then((r) => r.json()),
    ])
      .then(([role]) => {
        setIsAdminUser(Boolean(role?.admin))
        setIsSupporter(true)
      })
      .catch(() => {
        // API 실패 시에도 로그인된 사용자는 통과
        setIsSupporter(true)
      })
      .finally(() => setChecking(false))
  }, [user, authLoading, router, isPreview])

  if (authLoading || checking) {
    return (
      <div className={`flex items-center justify-center h-screen ${isEditorialLight ? 'bg-[#FAF9F6] text-[#161614]' : 'bg-[#0B1020] text-[#F8F6F1]'}`}>
        <div className={`text-center px-6 py-8 rounded-xl border ${isEditorialLight ? 'bg-white border-[#E6E2D9] shadow-sm' : 'bg-[#0F1629] border-white/10 shadow-xl'}`}>
          <Loader2 className={`w-6 h-6 animate-spin mx-auto mb-3 ${isEditorialLight ? 'text-[#2F483B]' : 'text-[#F5B942]'}`} />
          <p className={`text-[14px] font-medium break-keep ${isEditorialLight ? 'text-[#57534E]' : 'text-slate-300'}`}>말씀 연구실 준비 중...</p>
        </div>
      </div>
    )
  }

  if (!isSupporter) return null

  return (
    <div className={`flex h-screen overflow-hidden relative ${isEditorialLight ? 'bg-[#FAF9F6] text-[#161614]' : 'bg-[#0B1020] text-[#F8F6F1]'}`}>
      {/* Warm pastoral deep-study ambient glow (dark mode only) */}
      {!isEditorialLight && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute -top-24 right-0 w-[520px] h-[420px] rounded-full bg-[#3B5BDB]/[0.07] blur-[120px]" />
          <div className="absolute bottom-0 left-1/4 w-[480px] h-[360px] rounded-full bg-[#F5B942]/[0.04] blur-[120px]" />
        </div>
      )}

      <div className="relative z-10 flex w-full h-full min-w-0">
        <AdvancedSidebar
          isAdminUser={isAdminUser}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          variant={isEditorialLight ? 'light' : 'dark'}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <AdvancedHeader
            onOpenMobile={() => setMobileOpen(true)}
            variant={isEditorialLight ? 'light' : 'dark'}
          />
          <main className={`flex-1 overflow-y-auto relative scrollbar-thin min-w-0 ${isEditorialLight ? 'bg-[#FAF9F6]' : 'bg-[#0B1020]/60'} ${isEditorialLight && !isGraphRoute ? 'qt-editorial-scope' : ''}`}>
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
