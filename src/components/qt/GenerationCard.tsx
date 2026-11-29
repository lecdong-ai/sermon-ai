import Link from 'next/link'
import { FileText, Image, FileArchive, Download, Calendar } from 'lucide-react'
import type { GenerationalQtItem } from '@/lib/data/generational-qt'
import { formatDate, formatFileSize, getGenerationLabel } from '@/lib/data/generational-qt'

function getFileIcon(type: string) {
  if (type.startsWith('image/')) return Image
  if (type === 'application/pdf') return FileText
  return FileArchive
}

export function GenerationCard({ item }: { item: GenerationalQtItem }) {
  const fileCount = item.files.length
  const hasFiles = fileCount > 0

  return (
    <Link
      href={`/qt/published/${item.id}`}
      className="group flex flex-col justify-between h-full bg-white rounded-md border border-[#E6E2D9] hover:border-[#161614]/40 transition-colors p-6 space-y-5"
    >
      <div className="space-y-3">
        {/* Top meta: Generation kicker + week label */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2D9]">
          <span className="text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#2F483B]">
            {getGenerationLabel(item.generation)}
          </span>
          {item.week_label && (
            <span className="text-[12px] text-[#8C877E] font-medium">
              {item.week_label}
            </span>
          )}
        </div>

        {/* Title & description */}
        <div className="space-y-1.5">
          <h3 className="font-editorial text-[1.15rem] font-medium text-[#161614] leading-[1.4] tracking-[-0.015em] line-clamp-2 group-hover:text-[#2F483B] transition-colors">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-[13.5px] text-[#57534E] line-clamp-2 leading-[1.65]">
              {item.description}
            </p>
          )}
        </div>

        {/* Bible passage */}
        {item.bible_passage && (
          <p className="font-editorial text-[13px] font-medium text-[#2F483B]">
            {item.bible_passage}
          </p>
        )}
      </div>

      <div className="space-y-3 pt-3 border-t border-[#E6E2D9]">
        {/* Attached files preview */}
        {hasFiles && (
          <div className="flex flex-wrap gap-1.5">
            {item.files.slice(0, 3).map((file, idx) => {
              const Icon = getFileIcon(file.type)
              return (
                <div
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#FAF9F6] border border-[#E6E2D9] text-[11.5px] text-[#57534E]"
                  title={`${file.name} (${formatFileSize(file.size)})`}
                >
                  <Icon className="w-3 h-3 text-[#8C877E]" aria-hidden="true" />
                  <span className="max-w-[96px] truncate">{file.name}</span>
                </div>
              )
            })}
            {fileCount > 3 && (
              <span className="text-[11.5px] text-[#8C877E] px-1 self-center">
                +{fileCount - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer: File count + Date */}
        <div className="flex items-center justify-between text-[12px] text-[#8C877E]">
          <div className="inline-flex items-center gap-1.5">
            {hasFiles ? (
              <>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>첨부 파일 {fileCount}개</span>
              </>
            ) : (
              <span>첨부 파일 없음</span>
            )}
          </div>
          <div className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formatDate(item.created_at)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
