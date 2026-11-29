'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from './Sidebar'
import DashboardHeader from './DashboardHeader'

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <div className="dashboard-scope flex h-screen overflow-hidden bg-[#0B1020] text-[#F8F6F1]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#0B1020] text-[#F8F6F1] relative">
          {/* Warm pastoral dark-study ambient glow */}
          <div className="absolute inset-x-0 top-0 h-[480px] pointer-events-none overflow-hidden z-0">
            <div className="absolute -top-24 right-1/4 w-[520px] h-[320px] rounded-full bg-[#3B5BDB]/[0.07] blur-[110px]" />
            <div className="absolute -top-12 left-1/4 w-[400px] h-[260px] rounded-full bg-[#F5B942]/[0.045] blur-[110px]" />
          </div>
          <div className="relative z-10 min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
