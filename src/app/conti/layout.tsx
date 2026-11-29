import { ReactNode } from 'react'
import ContiTopBar from '@/components/conti/ContiTopBar'

export default function ContiLayout({ children }: { children: ReactNode }) {
  return (
    <div className="conti-editorial-scope min-h-screen flex flex-col bg-[#FAF9F6] text-[#161614] antialiased">
      <ContiTopBar />
      <div className="flex-1 min-w-0 relative">
        {children}
      </div>
    </div>
  )
}
