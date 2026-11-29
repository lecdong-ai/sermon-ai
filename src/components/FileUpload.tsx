'use client'

import { useState, useRef, memo, useEffect, type DragEvent, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  X,
  Loader2,
  Sparkles,
  ArrowRight,
  BookOpen,
  Users,
  Image,
  Film,
  Presentation,
} from 'lucide-react'

interface Props {
  onSuccess?: (sermonId: string) => void
  dark?: boolean
}

const VALUE_PROPS = [
  { icon: BookOpen, label: '성도용 요약' },
  { icon: Users, label: '소그룹 질문' },
  { icon: Image, label: '카드뉴스' },
  { icon: Film, label: '설교·쇼츠 대본' },
  { icon: Presentation, label: '16:9 PPT' },
]

export default memo(function FileUpload({ onSuccess, dark }: Props) {
  const router = useRouter()
  const [isDragging, setIsDragging] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'uploading' | 'parsing' | 'done' | 'error'>('idle')
  const [progress, setProgress] = useState(0)
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [preview, setPreview] = useState('')
  const [fullText, setFullText] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [warningMsg, setWarningMsg] = useState<string | null>(null)
  const [sermonId, setSermonId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<File | null>(null)
  const progressRef = useRef<number>(0)

  useEffect(() => {
    if (phase === 'uploading' && progress < 90) {
      const timer = setInterval(() => {
        progressRef.current += Math.random() * 15 + 5
        if (progressRef.current > 90) progressRef.current = 90
        setProgress(Math.round(progressRef.current))
      }, 400)
      return () => clearInterval(timer)
    }
  }, [phase, progress])

  useEffect(() => {
    if (phase === 'done' || phase === 'error') {
      setProgress(100)
      progressRef.current = 0
    }
  }, [phase])

  const handleFile = async (file: File) => {
    setErrorMsg(null)
    setWarningMsg(null)
    setPreview('')
    const ext = file.name.split('.').pop()?.toLowerCase()

    if (ext === 'doc') {
      setWarningMsg('.doc 파일은 호환성 문제로 .docx로 변환 후 업로드를 권장합니다.')
      return
    }

    if (ext === 'hwp' || ext === 'hwpx') {
      setWarningMsg("한글(.hwp) 파일은 '다른 이름으로 저장 → PDF 또는 DOCX'로 저장한 뒤 올려주세요.")
      return
    }

    if (!['txt', 'pdf', 'docx'].includes(ext || '')) {
      setErrorMsg('PDF, DOCX, TXT 파일만 업로드할 수 있습니다.')
      return
    }

    if (file.size > 100 * 1024 * 1024) {
      setErrorMsg(`파일 크기가 100MB를 초과합니다. (${(file.size / 1024 / 1024).toFixed(1)}MB)`)
      return
    }

    fileRef.current = file
    setFileName(file.name)
    setFileSize(file.size)
    progressRef.current = 0
    setProgress(0)
    setPhase('uploading')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()

      if (data.success && data.sermonId) {
        setPhase('done')
        setSermonId(data.sermonId)
        if (data.preview) setPreview(data.preview)
        if (data.fullText) setFullText(data.fullText)
      } else {
        setErrorMsg(data.error || '업로드 실패')
        if (data.warning) setWarningMsg(data.warning)
        setPhase('error')
      }
    } catch (e) {
      setErrorMsg((e instanceof Error && e.message) || '네트워크 오류가 발생했습니다. 다시 시도해주세요.')
      setPhase('error')
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      inputRef.current?.click()
    }
  }

  const reset = () => {
    setPhase('idle')
    setFileName('')
    setFileSize(0)
    setPreview('')
    setErrorMsg(null)
    setWarningMsg(null)
    setFullText('')
    setSermonId(null)
    fileRef.current = null
    progressRef.current = 0
    setProgress(0)
    if (inputRef.current) inputRef.current.value = ''
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
    return `${(bytes / 1024 / 1024).toFixed(1)}MB`
  }

  const theme = dark ? 'dark' : 'light'

  return (
    <div className="break-keep">
      {phase === 'idle' || phase === 'error' ? (
        <div>
          <div
            role="button"
            tabIndex={0}
            aria-label="설교 원고 파일 업로드 (PDF, DOCX, TXT)"
            onKeyDown={onKeyDown}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative rounded-2xl p-8 sm:p-11 text-center cursor-pointer transition-all duration-300 overflow-hidden focus:outline-none focus-visible:ring-2 ${
              theme === 'dark'
                ? isDragging
                  ? 'border-2 border-[#F5B942] bg-[#F5B942]/10 scale-[1.01] focus-visible:ring-[#F5B942]'
                  : phase === 'error'
                    ? 'border border-rose-400/40 bg-rose-500/[0.06] focus-visible:ring-rose-400'
                    : 'border-2 border-dashed border-white/15 bg-[#0F1629]/80 hover:bg-[#151D33] hover:border-[#F5B942]/50 focus-visible:ring-[#F5B942]'
                : isDragging
                  ? 'border-2 border-[#3B5BDB] bg-[#EEF2FF]/80 scale-[1.01] focus-visible:ring-[#3B5BDB]'
                  : phase === 'error'
                    ? 'border-2 border-rose-300 bg-rose-50/50 focus-visible:ring-rose-400'
                    : 'border-2 border-dashed border-[#D6CEC2] bg-[#FAF8F4]/70 hover:border-[#3B5BDB] hover:bg-white hover:shadow-md focus-visible:ring-[#3B5BDB]'
            }`}
          >
            <div className="relative space-y-4">
              <div
                className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center transition-all duration-300 ${
                  isDragging
                    ? theme === 'dark'
                      ? 'bg-[#F5B942]/20 scale-105'
                      : 'bg-[#3B5BDB] scale-105 shadow-md'
                    : theme === 'dark'
                      ? 'bg-[#F5B942]/15 border border-[#F5B942]/25'
                      : 'bg-[#EEF2FF] border border-[#DCE4FF]'
                }`}
              >
                <Upload
                  className={`w-6 h-6 transition-colors ${
                    isDragging
                      ? theme === 'dark'
                        ? 'text-[#F5B942]'
                        : 'text-white'
                      : theme === 'dark'
                        ? 'text-[#F5B942]'
                        : 'text-[#3B5BDB]'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <p
                  className={`font-bold text-base sm:text-lg transition-colors ${
                    isDragging
                      ? theme === 'dark'
                        ? 'text-[#F5B942]'
                        : 'text-[#3B5BDB]'
                      : theme === 'dark'
                        ? 'text-[#F8F6F1]'
                        : 'text-[#1A1D24]'
                  }`}
                >
                  {isDragging ? '여기에 원고 파일을 놓아주세요' : '설교 원고를 드래그하거나 눌러서 선택하세요'}
                </p>
                <p className={`text-sm ${theme === 'dark' ? 'text-[#9CA7BC]' : 'text-[#525866]'}`}>
                  PDF · DOCX · TXT 지원 (최대 100MB)
                </p>
                <p className={`text-xs ${theme === 'dark' ? 'text-[#9CA7BC]/80' : 'text-[#6B7280]'}`}>
                  한글(.hwp) 원고는 PDF로 저장한 뒤 올려주시면 가장 정확하게 인식됩니다
                </p>
              </div>

              <div className="pt-1">
                <span
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                    theme === 'dark'
                      ? 'bg-[#F5B942] text-[#0B1020]'
                      : 'bg-[#1A1D24] text-white'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>파일 선택하기</span>
                </span>
              </div>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept=".txt,.pdf,.docx"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleFile(f)
              }}
            />
          </div>

          {theme === 'dark' && phase === 'idle' && (
            <div className="mt-5 text-center">
              <p className="text-xs text-[#9CA7BC] mb-2.5">원고 1편으로 자동 완성되는 6종 목회 자료</p>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {VALUE_PROPS.map((v, i) => {
                  const Icon = v.icon
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-[#E2E8F0] text-xs font-medium"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#F5B942]" />
                      {v.label}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              className={`mt-3 flex items-start gap-3 p-4 rounded-xl text-left ${
                theme === 'dark' ? 'bg-rose-500/10 border border-rose-400/25' : 'bg-rose-50 border border-rose-200'
              }`}
            >
              <AlertCircle
                className={`w-4 h-4 mt-0.5 shrink-0 ${theme === 'dark' ? 'text-rose-300' : 'text-rose-500'}`}
              />
              <div>
                <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-rose-200' : 'text-rose-700'} mb-0.5`}>
                  업로드 오류
                </p>
                <p className={`text-sm ${theme === 'dark' ? 'text-rose-200/85' : 'text-rose-600'}`}>{errorMsg}</p>
              </div>
            </div>
          )}

          {warningMsg && (
            <div
              className={`mt-3 flex items-start gap-3 p-4 rounded-xl text-left ${
                theme === 'dark'
                  ? 'bg-[#F5B942]/10 border border-[#F5B942]/30'
                  : 'bg-[#FFFBEB] border border-[#FDE68A]'
              }`}
            >
              <AlertCircle
                className={`w-4 h-4 mt-0.5 shrink-0 ${theme === 'dark' ? 'text-[#F5B942]' : 'text-[#D97706]'}`}
              />
              <p className={`text-sm ${theme === 'dark' ? 'text-[#FDE68A]' : 'text-[#92400E]'}`}>{warningMsg}</p>
            </div>
          )}
        </div>
      ) : phase === 'uploading' || phase === 'parsing' ? (
        <div
          className={`rounded-2xl p-8 text-center ${
            theme === 'dark'
              ? 'bg-[#0F1629] border border-white/10'
              : 'border border-[#E6E0D6] bg-white'
          }`}
        >
          <div
            className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
              theme === 'dark' ? 'bg-[#F5B942]/15' : 'bg-[#EEF2FF]'
            }`}
          >
            {phase === 'parsing' ? (
              <Sparkles
                className={`w-6 h-6 ${theme === 'dark' ? 'text-[#F5B942]' : 'text-[#3B5BDB]'} animate-pulse`}
              />
            ) : (
              <Loader2
                className={`w-6 h-6 ${theme === 'dark' ? 'text-[#F5B942]' : 'text-[#3B5BDB]'} animate-spin`}
              />
            )}
          </div>
          <p className={`font-bold text-base mb-1 ${theme === 'dark' ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'}`}>
            {fileName}
          </p>
          <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-[#9CA7BC]' : 'text-[#525866]'}`}>
            {phase === 'uploading'
              ? '설교 원고를 읽고 6종 목회 자료를 준비하고 있습니다...'
              : 'AI가 설교 본문과 맥락을 정리하고 있습니다'}
          </p>
          <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-white/10' : 'bg-[#F3EFE8]'}`}>
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                theme === 'dark' ? 'bg-[#F5B942]' : 'bg-[#3B5BDB]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className={`text-xs mt-2 font-medium ${theme === 'dark' ? 'text-[#9CA7BC]' : 'text-[#6B7280]'}`}>
            {progress}%
          </p>
        </div>
      ) : phase === 'done' ? (
        <div className="space-y-4 text-left">
          <div
            className={`rounded-2xl p-5 ${
              theme === 'dark'
                ? 'bg-emerald-500/10 border border-emerald-400/25'
                : 'border border-emerald-200 bg-emerald-50/70'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    theme === 'dark' ? 'bg-emerald-500/20' : 'bg-emerald-100'
                  }`}
                >
                  <CheckCircle className={`w-5 h-5 ${theme === 'dark' ? 'text-emerald-300' : 'text-emerald-600'}`} />
                </div>
                <div className="min-w-0">
                  <p className={`font-bold text-base truncate ${theme === 'dark' ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'}`}>
                    {fileName}
                  </p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-[#9CA7BC]' : 'text-[#525866]'}`}>
                    {formatSize(fileSize)} · 텍스트 추출 및 6종 가공 완료
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                aria-label="다른 파일 선택"
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  theme === 'dark' ? 'hover:bg-white/10 text-[#9CA7BC]' : 'hover:bg-emerald-100 text-[#525866]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {preview && (
            <div
              className={`rounded-2xl p-5 ${
                theme === 'dark' ? 'bg-[#0F1629] border border-white/10' : 'border border-[#E6E0D6] bg-white'
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <FileText className={`w-4 h-4 ${theme === 'dark' ? 'text-[#F5B942]' : 'text-[#525866]'}`} />
                <span className={`font-semibold text-sm ${theme === 'dark' ? 'text-[#F8F6F1]' : 'text-[#1A1D24]'}`}>
                  추출된 원고 미리보기
                </span>
                <span className={`text-xs ${theme === 'dark' ? 'text-[#9CA7BC]' : 'text-[#6B7280]'}`}>
                  ({fullText.length.toLocaleString()}자)
                </span>
              </div>
              <div
                className={`max-h-48 overflow-y-auto rounded-xl p-4 text-sm leading-relaxed ${
                  theme === 'dark' ? 'bg-[#0B1020] text-[#CBD5E1]' : 'bg-[#FAF8F4] text-[#525866]'
                }`}
              >
                {preview}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (sermonId) {
                if (onSuccess) {
                  onSuccess(sermonId)
                  return
                }
                router.push(`/dashboard/sermons/uploaded/${sermonId}`)
              }
            }}
            className={`w-full min-h-[48px] py-3.5 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 ${
              theme === 'dark'
                ? 'bg-[#F5B942] hover:bg-[#F7C65E] text-[#0B1020] shadow-lg shadow-[#F5B942]/15'
                : 'bg-[#3B5BDB] hover:bg-[#364FC7] text-white shadow-sm'
            }`}
          >
            <span>완성된 6종 자료 보러가기</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : null}
    </div>
  )
})
