import type { ChurchStoreItem } from './types'

export const DEFAULT_STORE_ITEMS: ChurchStoreItem[] = [
  {
    id: 'store-fruit-1',
    category: 'fruit',
    title: '산지직송 프리미엄 과일 심방 선물세트',
    subtitle: '어르신·환우·새가족 심방에 바로 들고 갈 수 있는 보자기 포장 구성',
    price_label: '32,900원~',
    badge_text: '심방 추천',
    store_url: 'https://smartstore.naver.com',
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'store-snack-1',
    category: 'snack',
    title: '주일학교 소그룹 간식 30인 패키지',
    subtitle: '유치부·초등부·중고등부 공과 후 나누기 좋은 개별 포장 간식',
    price_label: '29,800원',
    badge_text: '출결 연계',
    store_url: 'https://smartstore.naver.com',
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'store-welcome-1',
    category: 'welcome',
    title: '새가족 정착 웰컴 키트 (10세트)',
    subtitle: '교회 환영 엽서 + 묵상 노트 + 머그컵 맞춤형 웰컴 패키지',
    price_label: '45,000원',
    badge_text: '새가족부',
    store_url: 'https://smartstore.naver.com',
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'store-digital-1',
    category: 'digital',
    title: '사역자 노션·굿노트 목양 플래너 템플릿',
    subtitle: '심방 기록·설교 아카이브·부서 일정 통합 디지털 템플릿',
    price_label: '9,900원',
    badge_text: '즉시 다운로드',
    store_url: 'https://smartstore.naver.com',
    is_active: true,
    sort_order: 4,
  },
]

export const PLAN_LIMITS = {
  free: { label: '전 기능 무료', maxMembers: 99999, priceLabel: '100% 무료' },
  pro: { label: '전 기능 무료', maxMembers: 99999, priceLabel: '100% 무료' },
  church: { label: '전 기능 무료', maxMembers: 99999, priceLabel: '100% 무료' },
} as const
