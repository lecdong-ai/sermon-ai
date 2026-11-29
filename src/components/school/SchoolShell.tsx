'use client'

import { usePathname } from 'next/navigation'
import Header from '@/components/school/Header'
import Footer from '@/components/school/Footer'

export default function SchoolShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isPricing = pathname?.endsWith('/pricing')

  if (isPricing) {
    // Global SiteHeader, MainWrapper (pt-[72px]), and Footer render on /school/pricing
    return <div className="min-h-screen bg-[#FAF9F6] text-[#161614] break-keep">{children}</div>
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#161614] break-keep">
      <Header />
      <main id="main-content" className="flex-1 pt-[72px] min-w-0">
        {children}
      </main>
      <Footer />
    </div>
  )
}
