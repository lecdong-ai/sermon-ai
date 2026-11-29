'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import QtGenerator from '@/components/advanced/QtGenerator'

export default function QtPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [checking, setChecking] = useState(true)
  const [isAdminUser, setIsAdminUser] = useState(false)

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.push('/login?redirect=/advanced/qt')
      return
    }
    fetch('/api/admin/check-role')
      .then(r => r.json())
      .then(d => setIsAdminUser(d.admin))
      .catch(() => setIsAdminUser(false))
      .finally(() => setChecking(false))
  }, [user, loading, router])

  if (loading || checking) {
    return (
      <div className="h-full overflow-y-auto scrollbar-thin flex items-center justify-center bg-[#FAF9F6]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-7 h-7 border-2 border-[#E6E2D9] border-t-[#2F483B] rounded-full animate-spin" />
          <span className="text-[13px] font-medium text-[#57534E]">큐티 스튜디오를 불러오는 중...</span>
        </div>
      </div>
    )
  }

  if (!isAdminUser) return null

  return (
    <div className="h-full overflow-y-auto scrollbar-thin pb-16 bg-[#FAF9F6] text-[#161614]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 w-full qt-editorial-scope">
        <QtGenerator />
      </div>
    </div>
  )
}
