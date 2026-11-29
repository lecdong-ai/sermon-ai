import { GenerationItem } from '@/types/school/workspace'
import { Sparkles, RefreshCw } from 'lucide-react'

interface Props {
  itemId: GenerationItem
  label: string
  status: 'idle' | 'generating' | 'done' | 'error'
  error?: string
  onGenerate: (item: GenerationItem) => void
  onRetry: (item: GenerationItem) => void
}

export default function GenerateButton({ itemId, label, status, error, onGenerate, onRetry }: Props) {
  if (status === 'done') return null

  return (
    <div className="rounded-md border border-[#E6E2D9] bg-white p-8 text-center">
      {status === 'generating' ? (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#E6E2D9] border-t-[#161614] animate-spin" />
          <p className="text-[14px] text-[#57534E] font-medium">정리 중...</p>
        </div>
      ) : status === 'error' ? (
        <div className="space-y-3">
          <p className="text-[14px] text-[#991B1B] font-medium">{error || '생성 중 오류가 발생했습니다.'}</p>
          <button
            type="button"
            onClick={() => onRetry(itemId)}
            className="inline-flex items-center gap-1.5 min-h-[44px] rounded-md bg-[#991B1B] text-white px-4 py-2 text-[13.5px] font-medium hover:bg-[#7F1D1D] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>다시 시도</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onGenerate(itemId)}
          className="inline-flex items-center gap-2 min-h-[44px] rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2.5 text-[14px] font-medium transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          <span>{label} 생성하기</span>
        </button>
      )}
    </div>
  )
}
