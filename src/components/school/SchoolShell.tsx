'use client'

import { usePathname } from 'next/navigation'
import Header from '@/components/school/Header'
import Footer from '@/components/school/Footer'

export default function SchoolShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isPricing = pathname?.endsWith('/pricing')

  if (isPricing) {
    // Global SiteHeader, MainWrapper (pt-16), and Footer render on /school/pricing
    return <div className="min-h-screen bg-[#FAF8F4] text-[#1A1D24]">{children}</div>
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1A1D24]">
      <Header />
      <main className="flex-1 pt-16 min-w-0">{children}</main>
      <Footer />
    </div>
  )
}
