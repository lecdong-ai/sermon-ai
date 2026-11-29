-- ============================================================================
-- Church Department / Youth Group / Institution Upgrade (/church)
-- Safe additive migration: extends public.churches & adds join_church_by_code RPC
-- ============================================================================

-- 1. Extend public.churches with workspace_type and invite_code
ALTER TABLE public.churches
  ADD COLUMN IF NOT EXISTS workspace_type TEXT NOT NULL DEFAULT 'church'
  CHECK (workspace_type IN ('church', 'department', 'group'));

ALTER TABLE public.churches
  ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE
  DEFAULT upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

-- Backfill invite_code for any existing rows that might have NULL
UPDATE public.churches
SET invite_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
WHERE invite_code IS NULL;

-- 2. SECURITY DEFINER RPC: join_church_by_code
-- Allows authenticated users (teachers/staff) to join a church/department workspace
-- using its 8-character invite_code without exposing all churches via SELECT RLS.
CREATE OR REPLACE FUNCTION public.join_church_by_code(
  p_code TEXT,
  p_department TEXT DEFAULT NULL
)
RETURNS public.churches
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_code TEXT;
  v_church public.churches;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '로그인이 필요합니다.';
  END IF;

  v_code := upper(trim(COALESCE(p_code, '')));
  IF v_code = '' THEN
    RAISE EXCEPTION '초대 코드를 입력해 주세요.';
  END IF;

  SELECT *
  INTO v_church
  FROM public.churches
  WHERE upper(invite_code) = v_code
  LIMIT 1;

  IF v_church.id IS NULL THEN
    RAISE EXCEPTION '유효하지 않은 초대 코드입니다. 코드를 다시 확인해 주세요.';
  END IF;

  INSERT INTO public.church_staff (church_id, user_id, role, department_name)
  VALUES (
    v_church.id,
    v_user_id,
    'teacher',
    NULLIF(trim(COALESCE(p_department, '')), '')
  )
  ON CONFLICT (church_id, user_id) DO NOTHING;

  RETURN v_church;
END;
$$;

REVOKE ALL ON FUNCTION public.join_church_by_code(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.join_church_by_code(TEXT, TEXT) TO authenticated;
