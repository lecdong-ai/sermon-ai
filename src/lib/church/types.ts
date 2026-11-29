export type ChurchPlanTier = 'free' | 'pro' | 'church'
export type ChurchWorkspaceType = 'church' | 'department' | 'group'
export type ChurchStaffRole = 'admin' | 'pastor' | 'teacher'
export type ChurchMemberStatus = 'active' | 'newcomer' | 'inactive'
export type StoreCategory = 'snack' | 'fruit' | 'welcome' | 'digital'

export interface Church {
  id: string
  name: string
  plan_tier: ChurchPlanTier
  sub_group_label: string
  workspace_type?: ChurchWorkspaceType
  invite_code?: string | null
  created_at: string
}

export interface ChurchStaff {
  id: string
  church_id: string
  user_id: string
  role: ChurchStaffRole
  department_name: string | null
  created_at: string
}

export interface ChurchMember {
  id: string
  church_id: string
  name: string
  phone: string | null
  role_title: string | null
  department: string | null
  sub_group: string | null
  parent_phone: string | null
  status: ChurchMemberStatus
  newcomer_week: number
  created_at: string
}

export interface ChurchAttendance {
  id: string
  church_id: string
  member_id: string
  service_date: string
  is_present: boolean
  alimtalk_sent: boolean
  recorded_by: string | null
  created_at: string
}

export interface ChurchVisitation {
  id: string
  church_id: string
  member_id: string
  staff_id: string | null
  visited_at: string
  raw_note: string
  ai_summary: string | null
  prayer_topics: string[]
  followup_date: string | null
  followup_completed: boolean
  created_at: string
}

export interface ChurchStoreItem {
  id: string
  category: StoreCategory
  title: string
  subtitle: string | null
  price_label: string
  badge_text: string | null
  store_url: string
  is_active: boolean
  sort_order: number
}
