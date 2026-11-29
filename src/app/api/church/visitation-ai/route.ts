import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

function buildHeuristicStructure(rawNote: string, visitedAt: string) {
  const lines = rawNote
    .split(/[\n.]+/)
    .map((l) => l.trim())
    .filter(Boolean)
  const aiSummary = lines.slice(0, 2).join('. ') || rawNote.slice(0, 120)

  const prayerTopics = lines
    .filter((l) => /기도|건강|회복|직장|가족|자녀|시험|은혜|치유|평안/.test(l))
    .slice(0, 3)

  if (prayerTopics.length === 0) {
    prayerTopics.push('가정의 평안과 영적 강건함을 위해', '주일 예배와 공동체 정착을 위해')
  }

  const baseDate = visitedAt ? new Date(visitedAt) : new Date()
  if (Number.isNaN(baseDate.getTime())) {
    baseDate.setTime(Date.now())
  }
  baseDate.setDate(baseDate.getDate() + 7)
  const followupDate = baseDate.toISOString().slice(0, 10)

  return { aiSummary, prayerTopics, followupDate }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const rawNote = String(body?.rawNote || '').trim()
    const memberName = String(body?.memberName || '성도').trim()
    const visitedAt = String(body?.visitedAt || new Date().toISOString().slice(0, 10))

    if (!rawNote) {
      return NextResponse.json({ error: '심방 메모를 입력해 주세요.' }, { status: 400 })
    }

    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY
    if (!geminiKey) {
      return NextResponse.json({
        source: 'structured',
        ...buildHeuristicStructure(rawNote, visitedAt),
      })
    }

    try {
      const genAI = new GoogleGenerativeAI(geminiKey)
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
      const prompt = `다음은 교역자가 "${memberName}" 성도 심방 후 작성한 메모입니다.
심방일(${visitedAt})을 기준으로 JSON 형식으로만 응답해 주세요.

메모:
"""
${rawNote}
"""

JSON 스키마:
{
  "aiSummary": "핵심 상황과 목양 포인트를 2문장 이내로 차분하게 요약",
  "prayerTopics": ["구체적 기도제목 1", "구체적 기도제목 2"],
  "followupDate": "YYYY-MM-DD (메모에 언급된 일정이 없으면 심방일로부터 7일 뒤)"
}`

      const result = await model.generateContent(prompt)
      const text = result.response.text().trim()
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        return NextResponse.json({
          source: 'structured',
          ...buildHeuristicStructure(rawNote, visitedAt),
        })
      }

      const parsed = JSON.parse(jsonMatch[0])
      return NextResponse.json({
        source: 'gemini',
        aiSummary: String(parsed.aiSummary || '').trim() || buildHeuristicStructure(rawNote, visitedAt).aiSummary,
        prayerTopics: Array.isArray(parsed.prayerTopics) && parsed.prayerTopics.length > 0
          ? parsed.prayerTopics.map((p: unknown) => String(p))
          : buildHeuristicStructure(rawNote, visitedAt).prayerTopics,
        followupDate: /^\d{4}-\d{2}-\d{2}$/.test(String(parsed.followupDate || ''))
          ? String(parsed.followupDate)
          : buildHeuristicStructure(rawNote, visitedAt).followupDate,
      })
    } catch {
      return NextResponse.json({
        source: 'structured',
        ...buildHeuristicStructure(rawNote, visitedAt),
      })
    }
  } catch {
    return NextResponse.json({ error: '심방 메모 처리 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
