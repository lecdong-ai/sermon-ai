'use client'

import { useCallback, useState } from 'react'
import { Upload, FileText, FileArchive, X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface FileEntry {
  file: File
  preview: string
  uploading?: boolean
  uploaded?: boolean
  url?: string
  error?: string
}

interface FileDropzoneProps {
  maxFiles?: number
  maxSizeMB?: number
  accept?: string
  onFilesChange: (files: { file: File; url?: string }[]) => void
}

export function FileDropzone({
  maxFiles = 10,
  maxSizeMB = 100,
  accept = '.pdf,.png,.jpg,.jpeg,.gif,.webp',
  onFilesChange,
}: FileDropzoneProps) {
  const [entries, setEntries] = useState<FileEntry[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [globalError, setGlobalError] = useState<string | null>(null)

  const updateEntries = useCallback(
    (newEntries: FileEntry[]) => {
      setEntries(newEntries)
      onFilesChange(
        newEntries
          .filter((e) => !e.error)
          .map((e) => ({ file: e.file, url: e.url }))
      )
    },
    [onFilesChange]
  )

  const handleFiles = useCallback(
    (files: FileList) => {
      setGlobalError(null)
      const newEntries: FileEntry[] = []
      const remaining = maxFiles - entries.length

      for (let i = 0; i < Math.min(files.length, remaining); i++) {
        const file = files[i]
        if (file.size > maxSizeMB * 1024 * 1024) {
          setGlobalError(`"${file.name}" 파일이 너무 큽니다 (최대 ${maxSizeMB}MB)`)
          continue
        }
        newEntries.push({
          file,
          preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
        })
      }

      if (files.length > remaining) {
        setGlobalError(`최대 ${maxFiles}개까지 업로드 가능합니다`)
      }

      updateEntries([...entries, ...newEntries])
    },
    [entries, maxFiles, maxSizeMB, updateEntries]
  )

  const removeEntry = useCallback(
    (idx: number) => {
      const entry = entries[idx]
      if (entry.preview) URL.revokeObjectURL(entry.preview)
      const newEntries = entries.filter((_, i) => i !== idx)
      updateEntries(newEntries)
    },
    [entries, updateEntries]
  )

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() => document.getElementById('file-input')?.click()}
        className={cn(
          'border border-dashed rounded-md p-8 text-center cursor-pointer transition-colors',
          dragOver
            ? 'border-[#161614] bg-[#F4F1EA]'
            : 'border-[#E6E2D9] bg-white hover:border-[#8C877E] hover:bg-[#FAF9F6]'
        )}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <Upload
          className={cn(
            'w-7 h-7 mx-auto mb-3 transition-colors',
            dragOver ? 'text-[#161614]' : 'text-[#8C877E]'
          )}
          aria-hidden="true"
        />
        <p className="text-[14px] text-[#57534E] mb-1">
          <span className="text-[#161614] font-medium underline underline-offset-4 decoration-[#E6E2D9]">
            파일을 드래그
          </span>
          하거나 클릭하여 선택
        </p>
        <p className="text-[12px] text-[#8C877E]">
          PDF, PNG, JPG · 최대 {maxFiles}개 · 파일당 {maxSizeMB}MB
        </p>
      </div>

      {/* Global error */}
      {globalError && (
        <p className="text-[12.5px] text-red-700 flex items-center gap-1.5">
          <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{globalError}</span>
        </p>
      )}

      {/* File list */}
      {entries.length > 0 && (
        <div className="space-y-2">
          <p className="text-[13px] font-medium text-[#57534E]">
            선택된 파일 ({entries.length})
          </p>
          <div className="grid gap-2">
            {entries.map((entry, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-md border bg-white transition-colors',
                  entry.error ? 'border-red-300 bg-red-50' : 'border-[#E6E2D9]',
                  entry.uploaded ? 'border-[#2F483B]/40 bg-[#F4F1EA]' : ''
                )}
              >
                {entry.preview ? (
                  <div className="w-10 h-10 rounded overflow-hidden bg-[#F4F1EA] border border-[#E6E2D9] shrink-0">
                    <img src={entry.preview} alt="" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center shrink-0">
                    {entry.file.type === 'application/pdf' ? (
                      <FileText className="w-5 h-5 text-[#2F483B]" aria-hidden="true" />
                    ) : (
                      <FileArchive className="w-5 h-5 text-[#57534E]" aria-hidden="true" />
                    )}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-medium text-[#161614] truncate">
                    {entry.file.name}
                  </p>
                  <p className="text-[12px] text-[#8C877E]">
                    {(entry.file.size / 1024 / 1024).toFixed(1)}MB
                    {entry.uploaded && ' · 업로드 완료'}
                    {entry.error && ` · ${entry.error}`}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {entry.uploading && (
                    <Loader2 className="w-4 h-4 animate-spin text-[#2F483B]" aria-hidden="true" />
                  )}
                  {entry.uploaded && (
                    <div className="w-2 h-2 rounded-full bg-[#2F483B]" />
                  )}
                  <button
                    onClick={() => removeEntry(idx)}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md hover:bg-[#F4F1EA] text-[#8C877E] hover:text-[#161614] transition-colors"
                    aria-label="파일 제거"
                    type="button"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
