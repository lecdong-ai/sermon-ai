import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getGenerationalQt,
  formatDate,
  formatFileSize,
  getGenerationLabel,
} from '@/lib/data/generational-qt'
import {
  ArrowLeft,
  Download,
  FileText,
  Image as ImageIcon,
  FileArchive,
  Calendar,
} from 'lucide-react'

interface Props {
  params: { id: string }
}

function getFileIcon(type: string) {
  if (type.startsWith('image/')) return ImageIcon
  if (type === 'application/pdf') return FileText
  return FileArchive
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getGenerationalQt(params.id)
  if (!item) return { title: '자료를 찾을 수 없음' }
  return {
    title: item.title,
    description: item.description || `${getGenerationLabel(item.generation)} 큐티 자료`,
  }
}

export default async function GenerationalQtDetailPage({ params }: Props) {
  const item = await getGenerationalQt(params.id)

  if (!item) {
    notFound()
  }

  const hasFiles = item.files.length > 0

  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      {/* Back bar */}
      <div className="border-b border-[#E6E2D9] bg-white print:hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2">
          <Link
            href={`/qt/published${item.generation ? `?generation=${item.generation}` : ''}`}
            className="inline-flex items-center gap-2 min-h-[40px] text-[13.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors group"
          >
            <ArrowLeft
              className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
            <span>{getGenerationLabel(item.generation)} 큐티 자료 목록</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <article className="max-w-3xl mx-auto space-y-8">
          {/* Header paper card */}
          <header className="bg-white rounded-md border border-[#E6E2D9] p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6E2D9] text-[12px] text-[#8C877E]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-medium tracking-[0.08em] uppercase text-[#2F483B]">
                  {getGenerationLabel(item.generation)}
                </span>
                {item.week_label && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#57534E]">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.week_label}</span>
                    </span>
                  </>
                )}
              </div>
              <span>{formatDate(item.created_at)}</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-editorial text-[1.75rem] sm:text-[2.25rem] font-medium text-[#161614] leading-[1.28] tracking-[-0.02em]">
                {item.title}
              </h1>

              {item.description && (
                <p className="text-[15.5px] sm:text-[16.5px] text-[#57534E] leading-[1.8]">
                  {item.description}
                </p>
              )}
            </div>

            {item.bible_passage && (
              <div className="bg-[#F4F1EA] border-l-2 border-[#2F483B] rounded-r-md px-5 py-4 space-y-1">
                <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#2F483B]">
                  SCRIPTURE PASSAGE · 말씀 본문
                </p>
                <p className="font-editorial text-[16.5px] text-[#161614]">
                  {item.bible_passage}
                </p>
              </div>
            )}
          </header>

          {/* Attached Files */}
          <section
            aria-label="첨부 파일 목록"
            className="bg-white rounded-md border border-[#E6E2D9] p-6 sm:p-10 space-y-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D9]">
              <div className="space-y-0.5">
                <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
                  ATTACHMENTS
                </p>
                <h2 className="font-editorial text-[1.3rem] font-medium text-[#161614]">
                  첨부 파일 내려받기
                </h2>
              </div>
              {hasFiles && (
                <span className="text-[13px] text-[#57534E]">
                  총 {item.files.length}개 파일
                </span>
              )}
            </div>

            {!hasFiles ? (
              <div className="text-center py-12 space-y-2">
                <div className="w-11 h-11 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] mx-auto flex items-center justify-center">
                  <FileText className="w-5 h-5 text-[#8C877E]" aria-hidden="true" />
                </div>
                <p className="text-[14.5px] text-[#57534E]">
                  첨부된 파일이 없습니다.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E6E2D9] border-b border-[#E6E2D9]">
                {item.files.map((file, idx) => {
                  const Icon = getFileIcon(file.type)
                  const isImage = file.type.startsWith('image/')

                  return (
                    <a
                      key={idx}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 py-4 px-2 -mx-2 rounded-md hover:bg-[#FAF9F6] transition-colors group"
                    >
                      <div className="w-11 h-11 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center shrink-0 text-[#57534E] group-hover:text-[#161614] transition-colors">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-medium text-[#161614] truncate group-hover:text-[#2F483B] transition-colors">
                          {file.name}
                        </p>
                        <p className="text-[12.5px] text-[#8C877E] mt-0.5">
                          {formatFileSize(file.size)}
                          {isImage && ' · 이미지'}
                          {file.type === 'application/pdf' && ' · PDF'}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md border border-[#E6E2D9] bg-white group-hover:bg-[#161614] group-hover:text-white group-hover:border-[#161614] text-[13px] font-medium text-[#161614] transition-colors shrink-0">
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>내려받기</span>
                      </span>
                    </a>
                  )
                })}
              </div>
            )}
          </section>
        </article>
      </div>
    </div>
  )
}
