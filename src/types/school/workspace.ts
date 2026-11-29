// ─── Workspace Types (church-school) ───

export interface Summary {
  central_topic: string
  intro: string
  body: string
  conclusion: string
  application: string
  passage_text?: string
}

export interface AgeGroupMaterial {
  goal: string
  coreMessage: string
  icebreakers: string[]
  observationQuestions: string[]
  interpretationQuestions: string[]
  applicationQuestions: string[]
  prayerTopics: string[]
}

export interface GroupDiscussion {
  title: string
  passage: string
  topic: string
  summary: string
  directionPoints: string[]
  preschool: AgeGroupMaterial
  elementary: AgeGroupMaterial
  youth: AgeGroupMaterial
  closingQuestions: string[]
  representativePrayer: string
}

export interface CardSlide {
  title: string
  content: string
  imagePrompt: string
}

export interface CardNews {
  slides: CardSlide[]
}

export interface SermonResultData {
  summary?: Summary | null
  groupDiscussion?: GroupDiscussion | null
  cardNews?: CardNews | null
  sermonScript?: string | null
  shortsScript?: string | null
  sermon_title?: string
  sermon_passage?: string
}

export interface SermonRecord {
  id: string
  title: string
  passage: string
  file_name: string
  raw_text: string
  result: SermonResultData
  created_at: string
}

export type GenerationItem =
  | 'summary'
  | 'groupDiscussion'
  | 'cardNews'
  | 'sermonScript'
  | 'shortsScript'

export type GenerationStatus = 'idle' | 'generating' | 'done' | 'error'

export interface GenerationState {
  status: GenerationStatus
  error?: string
}

// ─── OpenAI Response Schemas ───

export interface SummaryResponse {
  title: string
  passage: string
  central_topic: string
  intro: string
  body: string
  conclusion: string
  application: string
  passage_text: string
}

export const SUMMARY_SCHEMA = {
  type: 'json_schema' as const,
  json_schema: {
    name: 'summary',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: '설교 제목 (원고에서 추출)' },
        passage: { type: 'string', description: '성경 본문 (참조 구절)' },
        central_topic: { type: 'string', description: '중심 주제 — 설교 전체를 관통하는 핵심 주제를 한 문장으로 밝힘' },
        intro: { type: 'string', description: '서론 — 본문 배경과 저자의 의도, 인간 문제와 복음의 대답을 포함하여 설교 도입부 작성. 600~1000자. 구체적이고 풍성하게.' },
        body: { type: 'string', description: '본론 — 3대지 설교형. 각 대지: 제목(짧고 명확) + 설명(2~4문장) + ▶ 핵심 의미: .... 가독성 좋게 줄바꿈 충분히. 각 대지당 400~600자, 총 1000~1500자. 성경 인용과 예화 포함.' },
        conclusion: { type: 'string', description: '결론 — 설교 전체의 핵심 메시지를 압축해서 정리. 중심 진술이 한눈에 보이도록 작성. 300~500자.' },
        application: { type: 'string', description: '적용 — 성도들이 실제 삶에서 붙들 수 있도록 3~5가지 구체적 방법 제시. 개인과 공동체 측면을 나눔. 400~700자.' },
        passage_text: { type: 'string', description: '설교 본문 성경 구절 전문 (개역개정, KRV)을 그대로 인용하세요. 예: "오순절 날이 이미 이르매 그들이 다 같이 한 곳에 모였더니..."' },
      },
      required: ['title', 'passage', 'central_topic', 'intro', 'body', 'conclusion', 'application', 'passage_text'],
      additionalProperties: false,
    },
  },
}

export const CARD_NEWS_SCHEMA = {
  type: 'json_schema' as const,
  json_schema: {
    name: 'card_news',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        slides: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string', description: '카드 제목 (12자 이내, 짧고 임팩트 있게)' },
              content: { type: 'string', description: '카드 내용 (4~6문장, 150~250자, 풍성하게)' },
              imagePrompt: { type: 'string', description: 'DALL-E 이미지 생성을 위한 상세 영어 프롬프트 (100~200자)' },
            },
            required: ['title', 'content', 'imagePrompt'],
            additionalProperties: false,
          },
          description: '8장의 카드뉴스 (커버/도입, 배경+메시지1, 메시지2, 메시지3, 메시지4+예화, 적용1, 적용2, 마무리)',
        },
      },
      required: ['slides'],
      additionalProperties: false,
    },
  },
}

const AGE_GROUP_MATERIAL_SCHEMA = {
  type: 'object',
  properties: {
    goal: { type: 'string', description: '나눔 목표' },
    coreMessage: { type: 'string', description: '부서에 맞는 핵심 메시지' },
    icebreakers: { type: 'array', items: { type: 'string' }, description: '아이스브레이크 질문 2개' },
    observationQuestions: { type: 'array', items: { type: 'string' }, description: '본문 관찰 질문 2개' },
    interpretationQuestions: { type: 'array', items: { type: 'string' }, description: '해석/이해 질문 2개' },
    applicationQuestions: { type: 'array', items: { type: 'string' }, description: '삶 적용 질문 3개' },
    prayerTopics: { type: 'array', items: { type: 'string' }, description: '기도제목 3개' },
  },
  required: ['goal', 'coreMessage', 'icebreakers', 'observationQuestions', 'interpretationQuestions', 'applicationQuestions', 'prayerTopics'],
  additionalProperties: false,
}

export const GROUP_DISCUSSION_SCHEMA = {
  type: 'json_schema' as const,
  json_schema: {
    name: 'group_discussion',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: '제목' },
        passage: { type: 'string', description: '본문' },
        topic: { type: 'string', description: '주제' },
        summary: { type: 'string', description: '본문 핵심 요약 (4~6문장)' },
        directionPoints: { type: 'array', items: { type: 'string' }, description: '전체 나눔 방향 핵심 포인트 (bullet)' },
        preschool: AGE_GROUP_MATERIAL_SCHEMA,
        elementary: AGE_GROUP_MATERIAL_SCHEMA,
        youth: AGE_GROUP_MATERIAL_SCHEMA,
        closingQuestions: { type: 'array', items: { type: 'string' }, description: '전체 마무리 질문 4개' },
        representativePrayer: { type: 'string', description: '대표기도문 1개' },
      },
      required: ['title', 'passage', 'topic', 'summary', 'directionPoints', 'preschool', 'elementary', 'youth', 'closingQuestions', 'representativePrayer'],
      additionalProperties: false,
    },
  },
}

export const SERMON_SCRIPT_SCHEMA = {
  type: 'json_schema' as const,
  json_schema: {
    name: 'sermon_script',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        script: { type: 'string', description: '유튜브 영상용 설교 대본. 약 2000자 내외. 첫 2~3문장은 집중을 끄는 훅, 본론은 2~3개 핵심 포인트(짧은 설명+삶의 적용), 마지막은 은혜로운 결론. 따뜻하고 부드러운 구어체.' },
      },
      required: ['script'],
      additionalProperties: false,
    },
  },
}

export const SHORTS_SCRIPT_SCHEMA = {
  type: 'json_schema' as const,
  json_schema: {
    name: 'shorts_script',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        script: { type: 'string', description: '60~90초 유튜브 쇼츠 대본 (250~350자, 오프닝훅/본문/클로징 구조, 은유와 비유 활용, 평어체)' },
      },
      required: ['script'],
      additionalProperties: false,
    },
  },
}
