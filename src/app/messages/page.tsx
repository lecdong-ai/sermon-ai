import { Suspense } from 'react'
import MessagesPage from './MessagesPage'

export const dynamic = 'force-dynamic'

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh] bg-[#FAF9F6]">
          <div className="text-sm text-[#57534E]">메시지 불러오는 중...</div>
        </div>
      }
    >
      <MessagesPage />
    </Suspense>
  )
}
