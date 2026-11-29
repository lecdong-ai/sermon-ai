import { ReactNode } from 'react'
import ContiTopBar from '@/components/conti/ContiTopBar'

export default function ContiLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B1020] text-[#F8F6F1]">
      <ContiTopBar />
      <div className="flex-1 min-w-0 relative">
        {children}
      </div>
    </div>
  )
}
