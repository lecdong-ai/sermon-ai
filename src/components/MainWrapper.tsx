'use client'

import { useShowSiteHeader } from './SiteHeader'

export default function MainWrapper({ children }: { children: React.ReactNode }) {
  const showHeader = useShowSiteHeader()
  return <main className={showHeader ? 'pt-[72px] flex-1' : 'flex-1'}>{children}</main>
}
