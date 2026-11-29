'use client'

import { usePathname } from 'next/navigation'
import Header from '@/components/Header'

export function shouldShowSiteHeader(pathname: string | null): boolean {
  if (!pathname) return true
  const isDashboard = pathname.startsWith('/dashboard')
  const isAdmin = pathname.startsWith('/admin')
  const isAdvanced = pathname.startsWith('/advanced')
  const isIntro = pathname === '/intro'
  const isConti = pathname.startsWith('/conti')
  const isShopOrPricing =
    pathname.startsWith('/shop') ||
    pathname.startsWith('/support') ||
    pathname.endsWith('/pricing')
  const isSchool = pathname.startsWith('/school') && !pathname.endsWith('/pricing')
  const isNotion = pathname.startsWith('/notion')

  return (
    (isShopOrPricing ||
      !(isDashboard || isAdmin || isAdvanced || isIntro || isConti || isSchool)) &&
    !isNotion
  )
}

export function shouldShowSiteFooter(pathname: string | null): boolean {
  if (!pathname) return true
  if (!shouldShowSiteHeader(pathname)) return false
  // 자체 푸터 또는 풀스크린 작업 공간에서는 글로벌 푸터 숨김
  const isQt = pathname.startsWith('/qt')
  const isWorkspace = pathname.startsWith('/workspace')
  const isPptStudio = pathname.startsWith('/ppt-studio')
  const isDiary = pathname.startsWith('/diary')
  return !(isQt || isWorkspace || isPptStudio || isDiary)
}

export default function SiteHeader() {
  const pathname = usePathname()
  if (!shouldShowSiteHeader(pathname)) return null
  return <Header />
}

export function useShowSiteHeader(): boolean {
  const pathname = usePathname()
  return shouldShowSiteHeader(pathname)
}

export function useShowSiteFooter(): boolean {
  const pathname = usePathname()
  return shouldShowSiteFooter(pathname)
}
