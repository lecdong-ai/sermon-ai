import { createClient } from '@/lib/supabase/client'

function getSundayIso(weeksAgo: number): string {
  const d = new Date()
  d.setDate(d.getDate() - d.getDay() - weeksAgo * 7)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export async function seedDemoDepartmentData(churchId: string, userId?: string): Promise<number> {
  const supabase = createClient()

  const sampleMembers = [
    { church_id: churchId, name: '김은혜', phone: '010-2101-1101', role_title: '학생', department: '중고등부', sub_group: '고등1반', parent_phone: '010-9101-1101', status: 'active', newcomer_week: 0 },
    { church_id: churchId, name: '박요한', phone: '010-2102-1102', role_title: '학생', department: '중고등부', sub_group: '고등1반', parent_phone: '010-9102-1102', status: 'active', newcomer_week: 0 },
    { church_id: churchId, name: '이소망', phone: '010-2103-1103', role_title: '새가족', department: '청년부', sub_group: '바나바순', parent_phone: null, status: 'newcomer', newcomer_week: 2 },
    { church_id: churchId, name: '정다윗', phone: '010-2104-1104', role_title: '학생', department: '중고등부', sub_group: '중등1반', parent_phone: '010-9104-1104', status: 'active', newcomer_week: 0 },
    { church_id: churchId, name: '최한나', phone: '010-2105-1105', role_title: '집사', department: '장년부', sub_group: '1교구', parent_phone: null, status: 'active', newcomer_week: 0 },
    { church_id: churchId, name: '한믿음', phone: '010-2106-1106', role_title: '청년', department: '청년부', sub_group: '디모데순', parent_phone: null, status: 'active', newcomer_week: 0 },
    { church_id: churchId, name: '윤사랑', phone: '010-2107-1107', role_title: '새가족', department: '장년부', sub_group: '1교구', parent_phone: null, status: 'newcomer', newcomer_week: 1 },
    { church_id: churchId, name: '강바울', phone: '010-2108-1108', role_title: '학생', department: '중고등부', sub_group: '고등2반', parent_phone: '010-9108-1108', status: 'active', newcomer_week: 0 },
  ]

  const { data: insertedMembers, error: mErr } = await supabase
    .from('church_members')
    .insert(sampleMembers)
    .select('*')

  if (mErr || !insertedMembers || insertedMembers.length === 0) {
    throw mErr || new Error('샘플 교인 등록에 실패했습니다.')
  }

  const thisSunday = getSundayIso(0)
  const lastSunday = getSundayIso(1)

  const attendanceRows: Array<{
    church_id: string
    member_id: string
    service_date: string
    is_present: boolean
    alimtalk_sent: boolean
    recorded_by: string | null
  }> = []

  insertedMembers.forEach((m: any, idx: number) => {
    // 2명(박요한, 정다윗)은 2주 연속 결석 예시로 생성
    const twoWeekAbsent = idx === 1 || idx === 3
    attendanceRows.push({
      church_id: churchId,
      member_id: m.id,
      service_date: lastSunday,
      is_present: !twoWeekAbsent,
      alimtalk_sent: false,
      recorded_by: userId ?? null,
    })
    attendanceRows.push({
      church_id: churchId,
      member_id: m.id,
      service_date: thisSunday,
      is_present: !twoWeekAbsent,
      alimtalk_sent: false,
      recorded_by: userId ?? null,
    })
  })

  await supabase.from('church_attendance').insert(attendanceRows)

  const targetFollowup = new Date()
  targetFollowup.setDate(targetFollowup.getDate() + 3)
  const followupIso = targetFollowup.toISOString().slice(0, 10)

  await supabase.from('church_visitations').insert([
    {
      church_id: churchId,
      member_id: insertedMembers[4].id,
      staff_id: userId ?? null,
      visited_at: lastSunday,
      raw_note: '어머님 무릎 수술 후 회복 중. 다음 주 목요일에 안부 전화드리기로 함.',
      ai_summary: '무릎 수술 후 가정 회복 중이며, 목요일 후속 안부 연락이 필요합니다.',
      prayer_topics: ['수술 부위 빠른 회복', '가족들의 평안과 돌봄'],
      followup_date: followupIso,
      followup_completed: false,
    },
    {
      church_id: churchId,
      member_id: insertedMembers[2].id,
      staff_id: userId ?? null,
      visited_at: thisSunday,
      raw_note: '청년부 새가족 2주차 정착 심방. 바나바순 모임에 잘 적응할 수 있도록 기도함.',
      ai_summary: '청년부 새가족 2주차 정착 중이며 순 모임 연결이 순조롭습니다.',
      prayer_topics: ['청년 공동체 정착', '직장 내 믿음의 동역자'],
      followup_date: followupIso,
      followup_completed: false,
    },
  ])

  return insertedMembers.length
}
