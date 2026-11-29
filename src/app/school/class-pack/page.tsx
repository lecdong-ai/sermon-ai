'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ClipboardCheck,
  ClipboardList,
  ListOrdered,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react'

/* ── types ─────────────────────────────────────────────── */

type PackTab = 'roster' | 'checklist' | 'order'

interface Student {
  id: string
  name: string
  isNew: boolean
  note: string
}

interface RosterState {
  className: string
  date: string
  teacher: string
  students: Student[]
}

interface CheckItem {
  id: string
  label: string
  checked: boolean
  custom: boolean
}

interface CheckGroup {
  id: string
  title: string
  items: CheckItem[]
}

interface OrderItem {
  id: string
  label: string
  detail: string
  owner: string
  minutes: string
}

interface OrderState {
  title: string
  date: string
  passage: string
  items: OrderItem[]
}

/* ── helpers ───────────────────────────────────────────── */

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`

const today = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const esc = (s: string) =>
  (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...JSON.parse(raw) } as T
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

/* ── defaults ──────────────────────────────────────────── */

const DEFAULT_CHECKLIST: CheckGroup[] = [
  {
    id: 'worship',
    title: '예배 준비',
    items: [
      { id: 'w1', label: '반주·음향 점검', checked: false, custom: false },
      { id: 'w2', label: 'PPT·영상 재생 확인', checked: false, custom: false },
      { id: 'w3', label: '마이크·배터리', checked: false, custom: false },
      { id: 'w4', label: '조명·냉난방', checked: false, custom: false },
    ],
  },
  {
    id: 'classroom',
    title: '교실 준비',
    items: [
      { id: 'c1', label: '출석부·필기도구', checked: false, custom: false },
      { id: 'c2', label: '분반 나눔지 인쇄', checked: false, custom: false },
      { id: 'c3', label: '간식·생수', checked: false, custom: false },
      { id: 'c4', label: '휴지·물티슈', checked: false, custom: false },
    ],
  },
  {
    id: 'safety',
    title: '안전',
    items: [
      { id: 's1', label: '구급상자', checked: false, custom: false },
      { id: 's2', label: '비상연락망 지참', checked: false, custom: false },
      { id: 's3', label: '귀가·인계 확인', checked: false, custom: false },
    ],
  },
  {
    id: 'closing',
    title: '마무리',
    items: [
      { id: 'e1', label: '교실 정리정돈', checked: false, custom: false },
      { id: 'e2', label: '출석 입력·명단 정리', checked: false, custom: false },
      { id: 'e3', label: '다음 주 준비물 메모', checked: false, custom: false },
    ],
  },
]

const DEFAULT_ORDER_ITEMS: OrderItem[] = [
  { id: 'o1', label: '여는 찬양', detail: '', owner: '', minutes: '10' },
  { id: 'o2', label: '대표기도', detail: '', owner: '', minutes: '3' },
  { id: 'o3', label: '말씀', detail: '', owner: '', minutes: '20' },
  { id: 'o4', label: '분반 나눔', detail: '', owner: '', minutes: '20' },
  { id: 'o5', label: '광고와 축도', detail: '', owner: '', minutes: '5' },
]

/* ── print ─────────────────────────────────────────────── */

const PRINT_CSS = `
  *{box-sizing:border-box;margin:0;padding:0}
  @page{size:A4;margin:15mm}
  body{font-family:"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;color:#161614;line-height:1.6;background:#fff}
  .sheet{max-width:180mm;margin:0 auto}
  .masthead{text-align:center;border-bottom:2.5px solid #161614;padding-bottom:10px;margin-bottom:14px}
  .masthead h1{font-size:22px;font-weight:800;letter-spacing:-0.02em}
  .masthead p{font-size:12.5px;color:#57534E;margin-top:3px}
  .meta{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;margin-bottom:12px}
  .meta b{font-weight:700}
  table{width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:12px}
  th,td{border:1px solid #8C877E;padding:6px 8px;text-align:left;vertical-align:middle}
  th{background:#F4F1EA;font-weight:700;text-align:center;white-space:nowrap}
  td.c{text-align:center;white-space:nowrap}
  .box{width:13px;height:13px;border:1.5px solid #161614;display:inline-block;vertical-align:-2px}
  .foot{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;border-top:1px solid #8C877E;padding-top:10px}
  .memo{margin-top:10px;border:1px dashed #8C877E;border-radius:4px;min-height:56px;padding:8px;font-size:12px;color:#8C877E}
  .check-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dotted #E6E2D9;font-size:13px}
  .group-title{font-size:14px;font-weight:800;margin:14px 0 4px 0;padding-bottom:3px;border-bottom:2px solid #E6E2D9}
`

function printHtml(title: string, body: string) {
  const w = window.open('', '_blank', 'width=960,height=720')
  if (!w) {
    alert('팝업이 차단되어 인쇄창을 열 수 없습니다. 팝업 차단을 해제한 뒤 다시 시도해주세요.')
    return
  }
  w.document.write(
    `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${PRINT_CSS}</style></head><body><div class="sheet">${body}</div><script>window.onload=function(){window.print()}<\/script></body></html>`
  )
  w.document.close()
}

/* ── page ──────────────────────────────────────────────── */

export default function ClassPackPage() {
  const [tab, setTab] = useState<PackTab>('roster')

  const [roster, setRoster] = useState<RosterState>(() => ({
    className: '',
    date: today(),
    teacher: '',
    students: [],
  }))
  const [checklist, setChecklist] = useState<CheckGroup[]>(DEFAULT_CHECKLIST)
  const [order, setOrder] = useState<OrderState>(() => ({
    title: '주일 분반 예배',
    date: today(),
    passage: '',
    items: DEFAULT_ORDER_ITEMS,
  }))
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setRoster(load<RosterState>('school:classpack:roster', {
      className: '',
      date: today(),
      teacher: '',
      students: [],
    }))
    setChecklist(load<CheckGroup[]>('school:classpack:checklist', DEFAULT_CHECKLIST) as CheckGroup[])
    setOrder(
      load<OrderState>('school:classpack:order', {
        title: '주일 분반 예배',
        date: today(),
        passage: '',
        items: DEFAULT_ORDER_ITEMS,
      })
    )
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) save('school:classpack:roster', roster)
  }, [roster, hydrated])
  useEffect(() => {
    if (hydrated) save('school:classpack:checklist', checklist)
  }, [checklist, hydrated])
  useEffect(() => {
    if (hydrated) save('school:classpack:order', order)
  }, [order, hydrated])

  const newCount = useMemo(() => roster.students.filter((s) => s.isNew).length, [roster.students])
  const totalMinutes = useMemo(
    () => order.items.reduce((sum, it) => sum + (parseInt(it.minutes, 10) || 0), 0),
    [order.items]
  )
  const checkedCount = useMemo(
    () => checklist.reduce((sum, g) => sum + g.items.filter((i) => i.checked).length, 0),
    [checklist]
  )
  const totalChecks = useMemo(
    () => checklist.reduce((sum, g) => sum + g.items.length, 0),
    [checklist]
  )

  /* ----- roster actions ----- */
  const addStudent = () =>
    setRoster((r) => ({ ...r, students: [...r.students, { id: uid(), name: '', isNew: false, note: '' }] }))
  const updateStudent = (id: string, patch: Partial<Student>) =>
    setRoster((r) => ({ ...r, students: r.students.map((s) => (s.id === id ? { ...s, ...patch } : s)) }))
  const removeStudent = (id: string) =>
    setRoster((r) => ({ ...r, students: r.students.filter((s) => s.id !== id) }))

  const printRoster = () => {
    const rows = roster.students
      .map(
        (s, i) => `<tr>
          <td class="c">${i + 1}</td>
          <td><b>${esc(s.name) || '&nbsp;'}</b>${s.isNew ? ' <span style="font-size:11px;color:#2F483B;font-weight:700;">★새친구</span>' : ''}</td>
          <td class="c"><span class="box"></span></td>
          <td class="c"><span class="box"></span></td>
          <td class="c"><span class="box"></span></td>
          <td>${esc(s.note)}</td>
        </tr>`
      )
      .join('')
    printHtml(
      `${roster.className || '분반'} 출석부`,
      `<div class="masthead"><h1>${esc(roster.className) || '분반'} 출석부</h1><p>주일 분반 예배 · Bunker 교회학교 분반 운영팩</p></div>
      <div class="meta"><span><b>일자</b> ${esc(roster.date)}</span><span><b>교사</b> ${esc(roster.teacher) || '　'}</span><span><b>재적</b> ${roster.students.length}명</span></div>
      <table><thead><tr><th style="width:36px">번호</th><th>이름</th><th style="width:44px">출석</th><th style="width:44px">결석</th><th style="width:44px">지각</th><th>메모</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6" class="c">명단을 먼저 입력해주세요</td></tr>'}</tbody></table>
      <div class="foot"><span>출석 ____명</span><span>결석 ____명</span><span>지각 ____명</span><span>새친구 ${newCount}명</span></div>
      <div class="memo">다음 주 준비물 · 전달사항 메모</div>`
    )
  }

  /* ----- checklist actions ----- */
  const toggleCheck = (gid: string, id: string) =>
    setChecklist((cs) =>
      cs.map((g) => (g.id === gid ? { ...g, items: g.items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)) } : g))
    )
  const addCheckItem = (gid: string) =>
    setChecklist((cs) =>
      cs.map((g) => (g.id === gid ? { ...g, items: [...g.items, { id: uid(), label: '', checked: false, custom: true }] } : g))
    )
  const updateCheckItem = (gid: string, id: string, label: string) =>
    setChecklist((cs) =>
      cs.map((g) => (g.id === gid ? { ...g, items: g.items.map((i) => (i.id === id ? { ...i, label } : i)) } : g))
    )
  const removeCheckItem = (gid: string, id: string) =>
    setChecklist((cs) => cs.map((g) => (g.id === gid ? { ...g, items: g.items.filter((i) => i.id !== id) } : g)))
  const resetChecks = () =>
    setChecklist((cs) => cs.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, checked: false })) })))

  const printChecklist = () => {
    const groups = checklist
      .map(
        (g) => `<div class="group-title">${esc(g.title)}</div>` +
          g.items.map((i) => `<div class="check-row"><span class="box"></span><span>${esc(i.label) || '(항목 입력 필요)'}</span></div>`).join('')
      )
      .join('')
    printHtml(
      '예배 준비 체크리스트',
      `<div class="masthead"><h1>예배 준비 체크리스트</h1><p>${esc(roster.className) || '분반'} · ${esc(roster.date)} · Bunker 교회학교 분반 운영팩</p></div>
      ${groups}
      <div class="memo">특이사항 메모</div>`
    )
  }

  /* ----- order actions ----- */
  const updateOrderItem = (id: string, patch: Partial<OrderItem>) =>
    setOrder((o) => ({ ...o, items: o.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }))
  const addOrderItem = () =>
    setOrder((o) => ({ ...o, items: [...o.items, { id: uid(), label: '', detail: '', owner: '', minutes: '' }] }))
  const removeOrderItem = (id: string) =>
    setOrder((o) => ({ ...o, items: o.items.filter((it) => it.id !== id) }))
  const moveOrderItem = (index: number, dir: -1 | 1) =>
    setOrder((o) => {
      const items = [...o.items]
      const j = index + dir
      if (j < 0 || j >= items.length) return o
      ;[items[index], items[j]] = [items[j], items[index]]
      return { ...o, items }
    })

  const printOrder = () => {
    const rows = order.items
      .map(
        (it, i) => `<tr><td class="c">${i + 1}</td><td><b>${esc(it.label) || '&nbsp;'}</b>${it.detail ? `<br><span style="font-size:11.5px;color:#57534E;">${esc(it.detail)}</span>` : ''}</td><td class="c">${esc(it.owner) || ''}</td><td class="c">${esc(it.minutes) ? `${esc(it.minutes)}분` : ''}</td></tr>`
      )
      .join('')
    printHtml(
      order.title || '분반 예배 순서지',
      `<div class="masthead"><h1>${esc(order.title) || '분반 예배 순서지'}</h1><p>${esc(order.date)}${order.passage ? ` · 본문 ${esc(order.passage)}` : ''} · Bunker 교회학교 분반 운영팩</p></div>
      <table><thead><tr><th style="width:36px">순서</th><th>내용</th><th style="width:84px">담당</th><th style="width:56px">시간</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="foot"><span>전체 약 ${totalMinutes}분</span></div>
      <div class="memo">진행 메모</div>`
    )
  }

  const TABS: { id: PackTab; label: string; icon: typeof Users; desc: string }[] = [
    { id: 'roster', label: '주일 출석부', icon: Users, desc: `재적 ${roster.students.length}명` },
    { id: 'checklist', label: '준비 체크리스트', icon: ClipboardCheck, desc: `${checkedCount}/${totalChecks} 완료` },
    { id: 'order', label: '예배 순서지', icon: ListOrdered, desc: `약 ${totalMinutes}분` },
  ]

  return (
    <div className="bg-[#FAF9F6] text-[#161614] break-keep">
      <section className="border-b border-[#E6E2D9] py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <Link
            href="/school"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-[13.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>교회학교 홈으로</span>
          </Link>
          <div className="mt-4 space-y-3">
            <p className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#57534E]">
              CLASS OPERATION PACK · 비로그인 이용
            </p>
            <h1 className="font-editorial text-[2rem] sm:text-[2.6rem] font-medium tracking-[-0.025em] leading-[1.25]">
              주일 아침, 책상 위에
              <br />
              펼쳐놓는 분반 운영팩.
            </h1>
            <p className="text-[15px] text-[#57534E] leading-[1.78] max-w-xl">
              출석부 명단은 저장해두고 매주 꺼내 쓰고, 준비 체크리스트와 예배 순서지는
              A4 한 장으로 바로 인쇄하세요. 가입 없이 이 브라우저에 저장됩니다.
            </p>
          </div>

          <div role="tablist" aria-label="분반 운영팩 문서" className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`min-h-[76px] p-4 rounded-md border text-left transition-colors ${
                  tab === t.id
                    ? 'border-[#161614] bg-[#161614] text-white'
                    : 'border-[#E6E2D9] bg-white text-[#161614] hover:border-[#8C877E]'
                }`}
              >
                <span className="flex items-center gap-2 text-[15px] font-semibold">
                  <t.icon className="w-4 h-4" aria-hidden="true" />
                  {t.label}
                </span>
                <span className={`block mt-1 text-[12.5px] ${tab === t.id ? 'text-white/70' : 'text-[#8C877E]'}`}>{t.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {tab === 'roster' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1.5">
                    <span className="text-[12.5px] font-medium text-[#57534E]">분반명</span>
                    <input
                      value={roster.className}
                      onChange={(e) => setRoster((r) => ({ ...r, className: e.target.value }))}
                      placeholder="예: 초등부 3학년 2반"
                      className="w-full min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] outline-none focus:border-[#161614]"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-[12.5px] font-medium text-[#57534E]">일자</span>
                    <input
                      type="date"
                      value={roster.date}
                      onChange={(e) => setRoster((r) => ({ ...r, date: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] outline-none focus:border-[#161614]"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-[12.5px] font-medium text-[#57534E]">담당 교사</span>
                    <input
                      value={roster.teacher}
                      onChange={(e) => setRoster((r) => ({ ...r, teacher: e.target.value }))}
                      placeholder="예: 김은혜 선생님"
                      className="w-full min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] outline-none focus:border-[#161614]"
                    />
                  </label>
                </div>
              </div>

              <div className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-7 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-editorial text-[1.15rem] font-semibold">
                    명단 <span className="text-[13px] font-normal text-[#8C877E]">재적 {roster.students.length}명 · 새친구 {newCount}명</span>
                  </h2>
                  <button
                    type="button"
                    onClick={addStudent}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>학생 추가</span>
                  </button>
                </div>
                {roster.students.length === 0 && (
                  <p className="text-[13.5px] text-[#8C877E] py-4 text-center border border-dashed border-[#E6E2D9] rounded-md">
                    학생 추가 버튼으로 명단을 입력하세요. 입력한 명단은 이 브라우저에 저장되어 매주 그대로 꺼내 쓸 수 있습니다.
                  </p>
                )}
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                  {roster.students.map((s, i) => (
                    <li key={s.id} className="py-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
                      <span className="font-editorial text-[13px] text-[#8C877E] w-8 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                      <input
                        value={s.name}
                        onChange={(e) => updateStudent(s.id, { name: e.target.value })}
                        placeholder="이름"
                        className="min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] w-full sm:w-40 outline-none focus:border-[#161614]"
                      />
                      <input
                        value={s.note}
                        onChange={(e) => updateStudent(s.id, { note: e.target.value })}
                        placeholder="메모 (알레르기, 특이사항 등)"
                        className="min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] flex-1 outline-none focus:border-[#161614]"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateStudent(s.id, { isNew: !s.isNew })}
                          aria-pressed={s.isNew}
                          className={`inline-flex items-center min-h-[44px] px-3.5 rounded-md border text-[13px] font-medium transition-colors ${
                            s.isNew
                              ? 'border-[#2F483B] bg-[#2F483B] text-white'
                              : 'border-[#E6E2D9] bg-white text-[#57534E] hover:border-[#2F483B] hover:text-[#2F483B]'
                          }`}
                        >
                          ★ 새친구
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStudent(s.id)}
                          aria-label={`${s.name || '학생'} 삭제`}
                          className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E6E2D9] text-[#8C877E] hover:text-[#991B1B] hover:border-[#FECACA] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={printRoster}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>출석부 인쇄하기 (A4)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'checklist' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-7 space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-editorial text-[1.15rem] font-semibold">
                    예배 준비 체크리스트 <span className="text-[13px] font-normal text-[#8C877E]">{checkedCount}/{totalChecks} 완료</span>
                  </h2>
                  <button
                    type="button"
                    onClick={resetChecks}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md border border-[#E6E2D9] text-[13px] font-medium text-[#57534E] hover:text-[#161614] hover:border-[#8C877E] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>전체 해제</span>
                  </button>
                </div>
                {checklist.map((g) => (
                  <div key={g.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[14px] font-semibold text-[#161614]">{g.title}</h3>
                      <button
                        type="button"
                        onClick={() => addCheckItem(g.id)}
                        className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-md text-[12.5px] font-medium text-[#57534E] hover:text-[#161614] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>항목 추가</span>
                      </button>
                    </div>
                    <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                      {g.items.map((item) => (
                        <li key={item.id} className="py-2.5 flex items-center gap-3">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={item.checked}
                            aria-label={item.label || '준비 항목'}
                            onClick={() => toggleCheck(g.id, item.id)}
                            className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              item.checked ? 'border-[#2F483B] bg-[#2F483B] text-white' : 'border-[#8C877E] bg-white text-transparent hover:border-[#161614]'
                            }`}
                          >
                            <ClipboardList className="w-4 h-4" aria-hidden="true" />
                          </button>
                          {item.custom ? (
                            <input
                              value={item.label}
                              onChange={(e) => updateCheckItem(g.id, item.id, e.target.value)}
                              placeholder="직접 입력 (예: 냉장고 간식 꺼내놓기)"
                              className="flex-1 min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] outline-none focus:border-[#161614]"
                            />
                          ) : (
                            <span className={`flex-1 text-[14px] ${item.checked ? 'line-through text-[#8C877E]' : 'text-[#161614]'}`}>{item.label}</span>
                          )}
                          {item.custom && (
                            <button
                              type="button"
                              onClick={() => removeCheckItem(g.id, item.id)}
                              aria-label="항목 삭제"
                              className="inline-flex items-center justify-center w-11 h-11 rounded-md text-[#8C877E] hover:text-[#991B1B] transition-colors shrink-0"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={printChecklist}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>체크리스트 인쇄하기 (A4)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'order' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1.5">
                    <span className="text-[12.5px] font-medium text-[#57534E]">예배명</span>
                    <input
                      value={order.title}
                      onChange={(e) => setOrder((o) => ({ ...o, title: e.target.value }))}
                      placeholder="예: 주일 분반 예배"
                      className="w-full min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] outline-none focus:border-[#161614]"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-[12.5px] font-medium text-[#57534E]">일자</span>
                    <input
                      type="date"
                      value={order.date}
                      onChange={(e) => setOrder((o) => ({ ...o, date: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] outline-none focus:border-[#161614]"
                    />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-[12.5px] font-medium text-[#57534E]">본문</span>
                    <input
                      value={order.passage}
                      onChange={(e) => setOrder((o) => ({ ...o, passage: e.target.value }))}
                      placeholder="예: 누가복음 15:11-32"
                      className="w-full min-h-[44px] px-3.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] outline-none focus:border-[#161614]"
                    />
                  </label>
                </div>
              </div>

              <div className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-7 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-editorial text-[1.15rem] font-semibold">
                    순서 <span className="text-[13px] font-normal text-[#8C877E]">전체 약 {totalMinutes}분</span>
                  </h2>
                  <button
                    type="button"
                    onClick={addOrderItem}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13.5px] font-medium transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>순서 추가</span>
                  </button>
                </div>
                <ul className="divide-y divide-[#E6E2D9] border-y border-[#E6E2D9]">
                  {order.items.map((it, i) => (
                    <li key={it.id} className="py-3.5 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-editorial text-[13px] text-[#8C877E] w-8 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                        <input
                          value={it.label}
                          onChange={(e) => updateOrderItem(it.id, { label: e.target.value })}
                          placeholder="순서명 (예: 여는 찬양)"
                          className="min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] text-[14px] font-medium flex-1 min-w-0 outline-none focus:border-[#161614]"
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveOrderItem(i, -1)}
                            disabled={i === 0}
                            aria-label="위로 이동"
                            className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E6E2D9] text-[#57534E] hover:text-[#161614] disabled:opacity-30 transition-colors"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveOrderItem(i, 1)}
                            disabled={i === order.items.length - 1}
                            aria-label="아래로 이동"
                            className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E6E2D9] text-[#57534E] hover:text-[#161614] disabled:opacity-30 transition-colors"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeOrderItem(it.id)}
                            aria-label="순서 삭제"
                            className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#E6E2D9] text-[#8C877E] hover:text-[#991B1B] hover:border-[#FECACA] transition-colors"
                          >
                            <Minus className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pl-0 sm:pl-10">
                        <input
                          value={it.detail}
                          onChange={(e) => updateOrderItem(it.id, { detail: e.target.value })}
                          placeholder="내용 (예: 찬양 2곡, 곡명)"
                          className="min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] outline-none focus:border-[#161614]"
                        />
                        <input
                          value={it.owner}
                          onChange={(e) => updateOrderItem(it.id, { owner: e.target.value })}
                          placeholder="담당 (예: 이요한 선생님)"
                          className="min-h-[44px] px-3 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] outline-none focus:border-[#161614]"
                        />
                        <div className="flex items-center gap-1.5">
                          <input
                            value={it.minutes}
                            onChange={(e) => updateOrderItem(it.id, { minutes: e.target.value.replace(/[^0-9]/g, '') })}
                            placeholder="분"
                            inputMode="numeric"
                            className="min-h-[44px] w-20 px-3 rounded-md border border-[#E6E2D9] bg-white text-[13.5px] text-center outline-none focus:border-[#161614]"
                          />
                          <span className="text-[13px] text-[#8C877E]">분</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={printOrder}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[14px] font-medium transition-colors"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>순서지 인쇄하기 (A4)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="mt-10 bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="p-3 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] shrink-0 w-fit">
              <ClipboardCheck className="w-6 h-6 text-[#2F483B]" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-[15px] font-semibold">인쇄는 팝업 창으로 열립니다</h2>
              <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                인쇄 버튼을 누르면 A4용 새 창이 열립니다. 명단·체크 항목·순서는 이 브라우저에 자동 저장되어 다음 주에도 그대로 이어 쓸 수 있습니다.
              </p>
            </div>
            <Link
              href="/school/workspace?tab=groupDiscussion"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-md border border-[#E6E2D9] bg-[#FAF9F6] hover:bg-[#F4F1EA] text-[13.5px] font-medium shrink-0 transition-colors"
            >
              <span>분반 나눔지도 함께 인쇄</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
