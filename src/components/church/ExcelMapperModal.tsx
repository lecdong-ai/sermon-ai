'use client'

import { useCallback, useState } from 'react'
import * as XLSX from 'xlsx'
import { Upload, X, FileSpreadsheet, CheckCircle2, AlertCircle, Download } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ExcelMapperModalProps {
  churchId: string
  subGroupLabel?: string
  onClose: () => void
  onImported: (count: number, summary?: { inserted: number; updated: number }) => void
}

type DbFieldKey =
  | 'name'
  | 'phone'
  | 'role_title'
  | 'department'
  | 'sub_group'
  | 'parent_phone'
  | 'status'

interface MappingRule {
  key: DbFieldKey
  label: string
  required?: boolean
  hints: string[]
}

const DB_FIELDS: MappingRule[] = [
  { key: 'name', label: '이름 (성명)', required: true, hints: ['이름', '성명', '학생명', '성도명', 'name'] },
  { key: 'phone', label: '연락처 (휴대폰)', hints: ['연락처', '전화', '휴대폰', '핸드폰', 'mobile', 'phone'] },
  { key: 'role_title', label: '직분 / 역할', hints: ['직분', '직책', '역할', 'role'] },
  { key: 'department', label: '부서', hints: ['부서', '소속', '공동체', 'department'] },
  { key: 'sub_group', label: '교구 / 목장 / 반', hints: ['교구', '목장', '속회', '구역', '순', '반', '셀'] },
  { key: 'parent_phone', label: '학부모 연락처', hints: ['학부모', '부모', '보호자', '모친', '부친', 'parent'] },
  { key: 'status', label: '등록 상태 (일반/새가족)', hints: ['상태', '구분', '새가족', 'status'] },
]

function autoDetectColumn(headers: string[], hints: string[]): string {
  for (const header of headers) {
    const norm = header.trim().toLowerCase()
    if (hints.some((h) => norm.includes(h.toLowerCase()))) {
      return header
    }
  }
  return ''
}

function normalizeStatus(raw: unknown): 'active' | 'newcomer' | 'inactive' {
  const s = String(raw ?? '').trim().toLowerCase()
  if (s.includes('새가족') || s.includes('신규') || s === 'newcomer') return 'newcomer'
  if (s.includes('휴면') || s.includes('비활성') || s.includes('이명') || s === 'inactive') return 'inactive'
  return 'active'
}

function normalizePhone(raw: string | null | undefined): string {
  return String(raw ?? '').replace(/\D/g, '')
}

function normalizeKey(raw: string | null | undefined): string {
  return String(raw ?? '').trim().toLowerCase()
}

export default function ExcelMapperModal({
  churchId,
  subGroupLabel = '교구',
  onClose,
  onImported,
}: ExcelMapperModalProps) {
  const [fileName, setFileName] = useState<string>('')
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [mapping, setMapping] = useState<Record<DbFieldKey, string>>({
    name: '',
    phone: '',
    role_title: '',
    department: '',
    sub_group: '',
    parent_phone: '',
    status: '',
  })
  const [dragging, setDragging] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [importResult, setImportResult] = useState<{ inserted: number; updated: number } | null>(null)

  const handleFile = useCallback((file: File) => {
    setError(null)
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const firstSheet = workbook.SheetNames[0]
        if (!firstSheet) {
          setError('엑셀 시트를 찾을 수 없습니다.')
          return
        }
        const sheet = workbook.Sheets[firstSheet]
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
        if (jsonRows.length === 0) {
          setError('데이터 행이 비어 있습니다.')
          return
        }
        const detectedHeaders = Object.keys(jsonRows[0]).filter((h) => h.trim().length > 0)
        setHeaders(detectedHeaders)
        setRows(jsonRows)
        setMapping({
          name: autoDetectColumn(detectedHeaders, DB_FIELDS[0].hints),
          phone: autoDetectColumn(detectedHeaders, DB_FIELDS[1].hints),
          role_title: autoDetectColumn(detectedHeaders, DB_FIELDS[2].hints),
          department: autoDetectColumn(detectedHeaders, DB_FIELDS[3].hints),
          sub_group: autoDetectColumn(detectedHeaders, DB_FIELDS[4].hints),
          parent_phone: autoDetectColumn(detectedHeaders, DB_FIELDS[5].hints),
          status: autoDetectColumn(detectedHeaders, DB_FIELDS[6].hints),
        })
      } catch (err: any) {
        setError(err?.message || '엑셀 파일을 읽는 중 오류가 발생했습니다.')
      }
    }
    reader.readAsArrayBuffer(file)
  }, [])

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const downloadSampleExcel = () => {
    const sample = [
      { 이름: '김은혜', 연락처: '010-1234-5678', 직분: '집사', 부서: '장년부', [subGroupLabel]: '1교구', 학부모연락처: '', 구분: '일반' },
      { 이름: '박요한', 연락처: '010-2345-6789', 직분: '학생', 부서: '중고등부', [subGroupLabel]: '고등1반', 학부모연락처: '010-9988-7766', 구분: '일반' },
      { 이름: '이소망', 연락처: '010-3456-7890', 직분: '성도', 부서: '청년부', [subGroupLabel]: '바나바순', 학부모연락처: '', 구분: '새가족' },
    ]
    const ws = XLSX.utils.json_to_sheet(sample)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '교인명부')
    XLSX.writeFile(wb, '교인명부_샘플.xlsx')
  }

  const handleImport = async () => {
    if (!mapping.name) {
      setError('이름(성명) 열은 반드시 매핑해야 합니다.')
      return
    }
    setImporting(true)
    setError(null)
    setImportResult(null)
    try {
      const payload = rows
        .map((r) => {
          const name = String(r[mapping.name] ?? '').trim()
          if (!name) return null
          const status = mapping.status ? normalizeStatus(r[mapping.status]) : 'active'
          return {
            church_id: churchId,
            name,
            phone: mapping.phone ? String(r[mapping.phone] ?? '').trim() || null : null,
            role_title: mapping.role_title ? String(r[mapping.role_title] ?? '').trim() || '성도' : '성도',
            department: mapping.department ? String(r[mapping.department] ?? '').trim() || '장년부' : '장년부',
            sub_group: mapping.sub_group ? String(r[mapping.sub_group] ?? '').trim() || null : null,
            parent_phone: mapping.parent_phone ? String(r[mapping.parent_phone] ?? '').trim() || null : null,
            status,
            newcomer_week: status === 'newcomer' ? 1 : 0,
          }
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)

      if (payload.length === 0) {
        setError('유효한 성도 데이터가 없습니다.')
        setImporting(false)
        return
      }

      const supabase = createClient()
      const { data: existingMembers, error: fetchErr } = await supabase
        .from('church_members')
        .select('id, name, phone, department')
        .eq('church_id', churchId)

      if (fetchErr) {
        throw fetchErr
      }

      const byNamePhone = new Map<string, string>()
      const byNameDept = new Map<string, string>()

      for (const m of existingMembers || []) {
        const nName = normalizeKey(m.name)
        const nPhone = normalizePhone(m.phone)
        const nDept = normalizeKey(m.department || '장년부')
        if (nPhone) {
          byNamePhone.set(`${nName}::${nPhone}`, m.id)
        }
        if (!byNameDept.has(`${nName}::${nDept}`)) {
          byNameDept.set(`${nName}::${nDept}`, m.id)
        }
      }

      type PayloadRow = (typeof payload)[number]
      const updatesById = new Map<string, PayloadRow>()
      const insertsByKey = new Map<string, PayloadRow>()

      for (const item of payload) {
        const nName = normalizeKey(item.name)
        const nPhone = normalizePhone(item.phone)
        const nDept = normalizeKey(item.department || '장년부')

        const matchedId = nPhone
          ? byNamePhone.get(`${nName}::${nPhone}`)
          : byNameDept.get(`${nName}::${nDept}`)

        if (matchedId) {
          updatesById.set(matchedId, item)
        } else {
          const batchKey = nPhone ? `p::${nName}::${nPhone}` : `d::${nName}::${nDept}`
          insertsByKey.set(batchKey, item)
        }
      }

      const toInsert = Array.from(insertsByKey.values())
      const toUpdate = Array.from(updatesById.entries())

      for (let i = 0; i < toInsert.length; i += 100) {
        const chunk = toInsert.slice(i, i + 100)
        const { error: insertErr } = await supabase.from('church_members').insert(chunk)
        if (insertErr) {
          throw insertErr
        }
      }

      for (let i = 0; i < toUpdate.length; i += 10) {
        const batch = toUpdate.slice(i, i + 10)
        const results = await Promise.all(
          batch.map(([id, item]) => {
            const updateFields: Record<string, unknown> = {
              name: item.name,
            }
            if (mapping.phone) updateFields.phone = item.phone
            if (mapping.role_title) updateFields.role_title = item.role_title
            if (mapping.department) updateFields.department = item.department
            if (mapping.sub_group) updateFields.sub_group = item.sub_group
            if (mapping.parent_phone) updateFields.parent_phone = item.parent_phone
            if (mapping.status) {
              updateFields.status = item.status
              updateFields.newcomer_week = item.newcomer_week
            }
            return supabase
              .from('church_members')
              .update(updateFields)
              .eq('id', id)
              .eq('church_id', churchId)
          })
        )
        const failed = results.find((r) => r.error)
        if (failed?.error) {
          throw failed.error
        }
      }

      const summary = { inserted: toInsert.length, updated: toUpdate.length }
      setImportResult(summary)
      onImported(summary.inserted + summary.updated, summary)
    } catch (err: any) {
      setError(err?.message || 'DB 업로드 중 오류가 발생했습니다. Supabase 마이그레이션 적용 여부를 확인해 주세요.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white border border-[#E5E4DF] rounded-xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E4DF] flex items-center justify-between bg-[#F7F7F5]">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-4 h-4 text-[#0F172A]" />
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">교인명부 엑셀 일괄 업로드</h2>
              <p className="text-xs text-[#64748B]">디모데·오병이어 등에서 추출한 `.xlsx` / `.csv` 열을 자동 매핑합니다.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#E5E4DF]/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {importResult && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-lg bg-[#F1F0EC] border border-[#0F172A]/20 text-xs text-[#0F172A]">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#0F172A] shrink-0" />
                <span>
                  업로드 완료: 신규 등록 <strong>{importResult.inserted}명</strong> · 기존 정보 업데이트{' '}
                  <strong>{importResult.updated}명</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="self-end sm:self-center px-3 py-1 rounded-md bg-[#0F172A] text-white font-medium hover:bg-[#1E293B]"
              >
                확인 및 닫기
              </button>
            </div>
          )}

          {/* Dropzone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
              dragging ? 'border-[#0F172A] bg-[#F1F0EC]' : 'border-[#E5E4DF] bg-[#F7F7F5]'
            }`}
          >
            <Upload className="w-6 h-6 text-[#475569] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#0F172A]">
              {fileName ? `${fileName} (${rows.length}명 감지됨)` : '교인명부.xlsx 파일을 여기에 끌어다 놓으세요'}
            </p>
            <p className="text-xs text-[#64748B] mt-1">또는 아래 버튼으로 파일을 선택하세요 (.xlsx, .xls, .csv)</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <label className="cursor-pointer px-4 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors">
                파일 선택
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) handleFile(f)
                  }}
                />
              </label>
              <button
                type="button"
                onClick={downloadSampleExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] text-xs font-medium text-[#334155]"
              >
                <Download className="w-3.5 h-3.5" />
                샘플 엑셀 받기
              </button>
            </div>
          </div>

          {/* Column Mapping */}
          {headers.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569]">1. 엑셀 열 ↔ DB 필드 매핑</h3>
                <span className="text-xs text-[#64748B]">감지된 열 {headers.length}개</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DB_FIELDS.map((field) => {
                  const displayLabel = field.key === 'sub_group' ? `${subGroupLabel} (세부 그룹)` : field.label
                  return (
                    <div key={field.key} className="p-3 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] space-y-1.5">
                      <label className="text-xs font-semibold text-[#0F172A] flex items-center justify-between">
                        <span>
                          {displayLabel}
                          {field.required && <span className="text-rose-600 ml-1">*</span>}
                        </span>
                        {mapping[field.key] && <CheckCircle2 className="w-3.5 h-3.5 text-[#0F172A]" />}
                      </label>
                      <select
                        value={mapping[field.key]}
                        onChange={(e) => setMapping((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-md border border-[#E5E4DF] bg-white text-xs text-[#0F172A] outline-none focus:border-[#0F172A]"
                      >
                        <option value="">-- 매핑 안 함 --</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                    </div>
                  )
                })}
              </div>

              {/* Preview Table */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                  2. 변환 미리보기 (상위 {Math.min(5, rows.length)}명)
                </h3>
                <div className="overflow-x-auto border border-[#E5E4DF] rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F1F0EC] text-[#475569] border-b border-[#E5E4DF]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">이름</th>
                        <th className="px-3 py-2 font-semibold">연락처</th>
                        <th className="px-3 py-2 font-semibold">부서</th>
                        <th className="px-3 py-2 font-semibold">{subGroupLabel}</th>
                        <th className="px-3 py-2 font-semibold">학부모 연락처</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E4DF]">
                      {rows.slice(0, 5).map((r, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="px-3 py-2 font-medium text-[#0F172A]">
                            {mapping.name ? String(r[mapping.name] ?? '—') : '—'}
                          </td>
                          <td className="px-3 py-2 text-[#475569]">
                            {mapping.phone ? String(r[mapping.phone] ?? '—') : '—'}
                          </td>
                          <td className="px-3 py-2 text-[#475569]">
                            {mapping.department ? String(r[mapping.department] ?? '장년부') : '장년부'}
                          </td>
                          <td className="px-3 py-2 text-[#475569]">
                            {mapping.sub_group ? String(r[mapping.sub_group] ?? '—') : '—'}
                          </td>
                          <td className="px-3 py-2 text-[#475569]">
                            {mapping.parent_phone ? String(r[mapping.parent_phone] ?? '—') : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#E5E4DF] bg-[#F7F7F5] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-[#E5E4DF] bg-white text-xs font-medium text-[#475569] hover:text-[#0F172A]"
          >
            {importResult ? '닫기' : '취소'}
          </button>
          {!importResult && (
            <button
              type="button"
              disabled={importing || rows.length === 0 || !mapping.name}
              onClick={handleImport}
              className="px-5 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-40 text-white text-xs font-medium transition-colors"
            >
              {importing ? '중복 확인 및 반영 중...' : `${rows.length}명 일괄 반영하기`}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
