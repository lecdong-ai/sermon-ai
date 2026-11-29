-- ============================================================================
-- Church Ministry & Pastoral Care Micro-SaaS Module (/church)
-- Multi-tenant schema with strict church_id + Row Level Security (RLS)
-- Safe additive migration: does NOT touch any existing tables.
-- ============================================================================

-- 1. churches: 교회 워크스페이스 마스터
CREATE TABLE IF NOT EXISTS public.churches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  plan_tier TEXT NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro', 'church')),
  sub_group_label TEXT NOT NULL DEFAULT '교구',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. church_staff: 교회별 사역자/교사 계정 매핑
CREATE TABLE IF NOT EXISTS public.church_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id UUID NOT NULL REFERENCES public.churches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'pastor', 'teacher')),
  department_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (church_id, user_id)
);

-- 3. church_members: 교인 및 주일학교 학생 명부
CREATE TABLE IF NOT EXISTS public.church_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id UUID NOT NULL REFERENCES public.churches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  role_title TEXT DEFAULT '성도',
  department TEXT DEFAULT '장년부',
  sub_group TEXT,
  parent_phone TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'newcomer', 'inactive')),
  newcomer_week SMALLINT DEFAULT 0 CHECK (newcomer_week >= 0 AND newcomer_week <= 12),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. church_attendance: 주일/부서 출결 기록
CREATE TABLE IF NOT EXISTS public.church_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id UUID NOT NULL REFERENCES public.churches(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.church_members(id) ON DELETE CASCADE,
  service_date DATE NOT NULL,
  is_present BOOLEAN NOT NULL DEFAULT true,
  alimtalk_sent BOOLEAN NOT NULL DEFAULT false,
  recorded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (church_id, member_id, service_date)
);

-- 5. church_visitations: 심방 기록 및 AI 요약/후속 일정
CREATE TABLE IF NOT EXISTS public.church_visitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id UUID NOT NULL REFERENCES public.churches(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.church_members(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  visited_at DATE NOT NULL DEFAULT CURRENT_DATE,
  raw_note TEXT NOT NULL,
  ai_summary TEXT,
  prayer_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  followup_date DATE,
  followup_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. church_store_items: 사역자 전용 스마트스토어 큐레이션 상품 (공통 카탈로그)
CREATE TABLE IF NOT EXISTS public.church_store_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('snack', 'fruit', 'welcome', 'digital')),
  title TEXT NOT NULL,
  subtitle TEXT,
  price_label TEXT NOT NULL,
  badge_text TEXT,
  store_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- ── Indexes ─────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_church_staff_user ON public.church_staff(user_id);
CREATE INDEX IF NOT EXISTS idx_church_staff_church ON public.church_staff(church_id);
CREATE INDEX IF NOT EXISTS idx_church_members_church_dept ON public.church_members(church_id, department);
CREATE INDEX IF NOT EXISTS idx_church_members_church_status ON public.church_members(church_id, status);
CREATE INDEX IF NOT EXISTS idx_church_attendance_church_date ON public.church_attendance(church_id, service_date DESC);
CREATE INDEX IF NOT EXISTS idx_church_attendance_member_date ON public.church_attendance(member_id, service_date DESC);
CREATE INDEX IF NOT EXISTS idx_church_visitations_church_followup ON public.church_visitations(church_id, followup_completed, followup_date);

-- ── Helper function for RLS (avoids infinite recursion on church_staff) ─────
CREATE OR REPLACE FUNCTION public.get_my_church_ids()
RETURNS SETOF UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT church_id
  FROM public.church_staff
  WHERE user_id = auth.uid();
END;
$$;

-- ── Enable Row Level Security ───────────────────────────────────────────────
ALTER TABLE public.churches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_visitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_store_items ENABLE ROW LEVEL SECURITY;

-- ── RLS Policies: churches ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "churches_select_member" ON public.churches;
CREATE POLICY "churches_select_member" ON public.churches
  FOR SELECT TO authenticated
  USING (id IN (SELECT public.get_my_church_ids()));

DROP POLICY IF EXISTS "churches_insert_authenticated" ON public.churches;
CREATE POLICY "churches_insert_authenticated" ON public.churches
  FOR INSERT TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "churches_update_admin" ON public.churches;
CREATE POLICY "churches_update_admin" ON public.churches
  FOR UPDATE TO authenticated
  USING (id IN (SELECT public.get_my_church_ids()))
  WITH CHECK (id IN (SELECT public.get_my_church_ids()));

-- ── RLS Policies: church_staff ──────────────────────────────────────────────
DROP POLICY IF EXISTS "church_staff_select_same_church" ON public.church_staff;
CREATE POLICY "church_staff_select_same_church" ON public.church_staff
  FOR SELECT TO authenticated
  USING (church_id IN (SELECT public.get_my_church_ids()) OR user_id = auth.uid());

DROP POLICY IF EXISTS "church_staff_insert_self" ON public.church_staff;
CREATE POLICY "church_staff_insert_self" ON public.church_staff
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR church_id IN (SELECT public.get_my_church_ids()));

DROP POLICY IF EXISTS "church_staff_update_same_church" ON public.church_staff;
CREATE POLICY "church_staff_update_same_church" ON public.church_staff
  FOR UPDATE TO authenticated
  USING (church_id IN (SELECT public.get_my_church_ids()))
  WITH CHECK (church_id IN (SELECT public.get_my_church_ids()));

DROP POLICY IF EXISTS "church_staff_delete_same_church" ON public.church_staff;
CREATE POLICY "church_staff_delete_same_church" ON public.church_staff
  FOR DELETE TO authenticated
  USING (church_id IN (SELECT public.get_my_church_ids()));

-- ── RLS Policies: church_members ────────────────────────────────────────────
DROP POLICY IF EXISTS "church_members_all_same_church" ON public.church_members;
CREATE POLICY "church_members_all_same_church" ON public.church_members
  FOR ALL TO authenticated
  USING (church_id IN (SELECT public.get_my_church_ids()))
  WITH CHECK (church_id IN (SELECT public.get_my_church_ids()));

-- ── RLS Policies: church_attendance ─────────────────────────────────────────
DROP POLICY IF EXISTS "church_attendance_all_same_church" ON public.church_attendance;
CREATE POLICY "church_attendance_all_same_church" ON public.church_attendance
  FOR ALL TO authenticated
  USING (church_id IN (SELECT public.get_my_church_ids()))
  WITH CHECK (church_id IN (SELECT public.get_my_church_ids()));

-- ── RLS Policies: church_visitations ────────────────────────────────────────
DROP POLICY IF EXISTS "church_visitations_all_same_church" ON public.church_visitations;
CREATE POLICY "church_visitations_all_same_church" ON public.church_visitations
  FOR ALL TO authenticated
  USING (church_id IN (SELECT public.get_my_church_ids()))
  WITH CHECK (church_id IN (SELECT public.get_my_church_ids()));

-- ── RLS Policies: church_store_items (read-only public catalog) ─────────────
DROP POLICY IF EXISTS "church_store_items_select_active" ON public.church_store_items;
CREATE POLICY "church_store_items_select_active" ON public.church_store_items
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- ── Seed default store curation items ───────────────────────────────────────
INSERT INTO public.church_store_items (category, title, subtitle, price_label, badge_text, store_url, is_active, sort_order)
SELECT * FROM (
  VALUES
    ('fruit', '산지직송 프리미엄 과일 심방 선물세트', '어르신·환우·새가족 심방에 바로 들고 갈 수 있는 보자기 포장 구성', '32,900원~', '심방 추천', 'https://smartstore.naver.com', true, 1),
    ('snack', '주일학교 소그룹 간식 30인 패키지', '유치부·초등부·중고등부 공과 후 나누기 좋은 개별 포장 간식', '29,800원', '출결 연계', 'https://smartstore.naver.com', true, 2),
    ('welcome', '새가족 정착 웰컴 키트 (10세트)', '교회 환영 엽서 + 묵상 노트 + 머그컵 맞춤형 웰컴 패키지', '45,000원', '새가족부', 'https://smartstore.naver.com', true, 3),
    ('digital', '사역자 노션·굿노트 목양 플래너 템플릿', '심방 기록·설교 아카이브·부서 일정 통합 디지털 템플릿', '9,900원', '즉시 다운로드', 'https://smartstore.naver.com', true, 4)
) AS v(category, title, subtitle, price_label, badge_text, store_url, is_active, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.church_store_items LIMIT 1);
