'use client'

type SaveStatus = 'saving' | 'saved' | 'modified' | 'error' | 'idle'

function formatTime(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000)
  if (diff < 60) return '방금 전'
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  return d.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function SaveStatusIndicator({
  status,
  lastSavedAt,
  minimal,
}: {
  status: SaveStatus
  lastSavedAt: string | null
  message?: string
  minimal?: boolean
}) {
  let icon = '·'
  let color = 'text-[#8C877E]'
  let label = ''

  if (status === 'saving') {
    icon = '⟳'
    color = 'text-[#57534E]'
    label = '저장 중...'
  } else if (status === 'saved') {
    icon = '✓'
    color = 'text-[#2F483B]'
    label = '자동 저장됨'
  } else if (status === 'modified') {
    icon = '●'
    color = 'text-[#854D0E]'
    label = '수정됨'
  } else if (status === 'error') {
    icon = '✕'
    color = 'text-[#991B1B]'
    label = '저장 실패'
  }

  const timeAgo = status === 'saved' && lastSavedAt ? formatTime(lastSavedAt) : null

  if (minimal) {
    return (
      <span className={`text-[11.5px] flex items-center gap-1 ${color}`}>
        <span className={status === 'saving' ? 'animate-spin' : ''}>{icon}</span>
        <span>{label}</span>
        {timeAgo && <span className="text-[#8C877E]">· {timeAgo}</span>}
      </span>
    )
  }

  return (
    <div className="flex items-center gap-1.5 text-[11.5px]">
      <span className={color}>
        <span className={status === 'saving' ? 'animate-spin inline-block' : ''}>{icon}</span>
      </span>
      <span className="text-[#57534E]">{label}</span>
      {timeAgo && <span className="text-[#8C877E]">· {timeAgo}</span>}
    </div>
  )
}
