# PRD: 교회 사역·목양 마이크로 SaaS & 커머스 연동 모듈 (`/church`)

## 1. 프로젝트 개요 및 목표
- 목적: 부교역자 및 주일학교·새가족부 실무자의 반복 행정(출결 체크, 심방 기록, 알림 발송)을 자동화하는 초경량 멀티테넌시 마이크로 SaaS 모듈을 `/church` 경로에 독립 탑재한다.
- 수익화 및 운영 구조:
  1. **100% 무료 사역 지원**: 교회 규모·교인 수 제한 없이 모든 출결·심방·명부 기능을 무료로 제공한다.
  2. 커머스 직결(Out-link): 심방 일정 및 주일학교 출결 완료 후 자사 스마트스토어(산지직송 과일 선물세트, 주일학교 간식 패키지, 맞춤형 웰컴 키트, 노션/굿노트 템플릿)로 연결.
- 핵심 UX 원칙:
  - 제로 세팅: 기존 교회 ERP(디모데, 오병이어 등)에서 추출한 `교인명부.xlsx` 파일을 드래그 앤 드롭하고 컬럼만 매핑하면 10초 만에 세팅 완료.
  - 역방향 내보내기(Export): 주간 출결 및 심방 기록을 기존 ERP 업로드용 CSV/엑셀 양식으로 원클릭 다운로드.

## 2. 기술 스택 및 아키텍처
- Framework: Next.js (App Router), TypeScript, Tailwind CSS
- Backend & DB: Supabase (Auth, PostgreSQL, Row Level Security)
- 외부 연동: `xlsx` (SheetJS), Gemini API (심방 메모 요약/기도제목/후속 일정 추출), 솔라피(Solapi) 카카오 알림톡 API 인터페이스

## 3. Supabase 데이터베이스 스키마 (SQL)
1. `churches` (id, name, plan_tier, sub_group_label, created_at)
2. `church_staff` (id, church_id, user_id, role, department_name, created_at)
3. `church_members` (id, church_id, name, phone, role_title, department, sub_group, parent_phone, status, newcomer_week, created_at)
4. `church_attendance` (id, church_id, member_id, service_date, is_present, alimtalk_sent, recorded_by, created_at)
5. `church_visitations` (id, church_id, member_id, staff_id, visited_at, raw_note, ai_summary, prayer_topics, followup_date, followup_completed, created_at)
6. `church_store_items` (id, category, title, subtitle, price_label, badge_text, store_url, is_active, sort_order)
- 모든 교회 테이블에 `church_id` 기준 RLS 정책 적용 (`church_staff` 테이블의 `user_id = auth.uid()` 소속 교회만 접근 허용).

## 4. 구현 대상 라우팅 및 컴포넌트
- `src/app/church/layout.tsx`: 기존 사이트와 분리된 독립 레이아웃
- `src/app/church/page.tsx`: 교회 SaaS 전용 랜딩 및 시작하기
- `src/app/church/onboarding/page.tsx`: 교회 생성 + `ExcelMapperModal`을 통한 교인명부 엑셀 컬럼 매핑 업로드
- `src/app/church/dashboard/page.tsx`: 이번 주 연락할 새가족, 후속 심방 알림, 2주 연속 결석자 경고 요약
- `src/app/church/attendance/page.tsx`: 모바일 원터치 출석 체크, 2주 연속 결석 경고, 학부모 알림톡 발송 미리보기, 주간 출결 엑셀 내보내기, 하단 `ContextualStoreCard`(간식 패키지 추천)
- `src/app/church/visitation/page.tsx`: 심방 메모 입력 시 핵심 요약·기도제목·후속 연락 예정일을 구조화해서 보여주는 AI 심방 비서 UI, 하단 `ContextualStoreCard`(심방 과일 선물세트 추천)
- `src/app/church/members/page.tsx`: 성도 명단 관리 및 엑셀 일괄 업로드/내보내기
- `src/app/church/store/page.tsx`: 사역자 전용 비품·심방선물·디지털템플릿 큐레이션 (스마트스토어 아웃링크)
