'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, BookOpen } from 'lucide-react'
import type { BibleStudyData, WordDetail, CommentaryItem, VerseParallel } from '@/lib/advanced/bibleStudyData'
import { BIBLE_BOOKS } from '@/lib/advanced/bibleBooks'
import { getStorageItem, setStorageItem, removeStorageItem } from '@/lib/storage'
import SavedNotesModal from '@/components/advanced/bible/SavedNotesModal'
import DraggableWordModal from '@/components/common/DraggableWordModal'
import WordHoverCard, { HoverWordInfo } from '@/components/common/WordHoverCard'

type DetailView = 'word' | 'verse' | 'theme' | 'none'

/* ─── 빠른 입력: 성경 참조 파싱 ─── */

const BIBLE_ABBR_MAP: Record<string, string> = {
  // OT
  '창': '창세기', '창세기': '창세기',
  '출': '출애굽기', '출애굽기': '출애굽기',
  '레': '레위기', '레위기': '레위기',
  '민': '민수기', '민수기': '민수기',
  '신': '신명기', '신명기': '신명기',
  '수': '여호수아', '여호수아': '여호수아',
  '삿': '사사기', '사사기': '사사기',
  '룻': '룻기', '룻기': '룻기',
  '삼상': '사무엘상', '사무엘상': '사무엘상',
  '삼하': '사무엘하', '사무엘하': '사무엘하',
  '왕상': '열왕기상', '열왕기상': '열왕기상',
  '왕하': '열왕기하', '열왕기하': '열왕기하',
  '대상': '역대상', '역대상': '역대상',
  '대하': '역대하', '역대하': '역대하',
  '스': '에스라', '에스라': '에스라',
  '느': '느헤미야', '느헤미야': '느헤미야',
  '에': '에스더', '에스더': '에스더',
  '욥': '욥기', '욥기': '욥기',
  '시': '시편', '시편': '시편',
  '잠': '잠언', '잠언': '잠언',
  '전': '전도서', '전도서': '전도서',
  '아': '아가', '아가': '아가',
  '사': '이사야', '이사야': '이사야',
  '렘': '예레미야', '예레미야': '예레미야',
  '애': '예레미야애가', '예레미야애가': '예레미야애가',
  '겔': '에스겔', '에스겔': '에스겔',
  '단': '다니엘', '다니엘': '다니엘',
  '호': '호세아', '호세아': '호세아',
  '욜': '요엘', '요엘': '요엘',
  '암': '아모스', '아모스': '아모스',
  '옵': '오바댜', '오바댜': '오바댜',
  '욘': '요나', '요나': '요나',
  '미': '미가', '미가': '미가',
  '나': '나훔', '나훔': '나훔',
  '합': '하박국', '하박국': '하박국',
  '습': '스바냐', '스바냐': '스바냐',
  '학': '학개', '학개': '학개',
  '슥': '스가랴', '스가랴': '스가랴',
  '말': '말라기', '말라기': '말라기',
  // NT
  '마': '마태복음', '마태복음': '마태복음',
  '막': '마가복음', '마가복음': '마가복음',
  '눅': '누가복음', '누가복음': '누가복음',
  '요': '요한복음', '요한복음': '요한복음',
  '행': '사도행전', '사도행전': '사도행전',
  '롬': '로마서', '로마서': '로마서',
  '고전': '고린도전서', '고린도전서': '고린도전서',
  '고후': '고린도후서', '고린도후서': '고린도후서',
  '갈': '갈라디아서', '갈라디아서': '갈라디아서',
  '엡': '에베소서', '에베소서': '에베소서',
  '빌': '빌립보서', '빌립보서': '빌립보서',
  '골': '골로새서', '골로새서': '골로새서',
  '살전': '데살로니가전서', '데살로니가전서': '데살로니가전서',
  '살후': '데살로니가후서', '데살로니가후서': '데살로니가후서',
  '딤전': '디모데전서', '디모데전서': '디모데전서',
  '딤후': '디모데후서', '디모데후서': '디모데후서',
  '딛': '디도서', '디도서': '디도서',
  '몬': '빌레몬서', '빌레몬서': '빌레몬서',
  '히': '히브리서', '히브리서': '히브리서',
  '약': '야고보서', '야고보서': '야고보서',
  '벧전': '베드로전서', '베드로전서': '베드로전서',
  '벧후': '베드로후서', '베드로후서': '베드로후서',
  '요일': '요한일서', '요한일서': '요한일서',
  '요이': '요한이서', '요한이서': '요한이서',
  '요삼': '요한삼서', '요한삼서': '요한삼서',
  '유': '유다서', '유다서': '유다서',
  '계': '요한계시록', '요한계시록': '요한계시록',
}

interface QuickRef {
  book: string
  chapter: number
  verseStart: number
  verseEnd: number
}

function parseQuickRef(input: string): QuickRef | null {
  const cleaned = input.trim().replace(/\s+/g, '')
  if (!cleaned) return null

  // 패턴: 책이름(가-힣) + 장(숫자) + ":" + 시작(숫자) + (옵션: -끝(숫자))
  const m = cleaned.match(/^([가-힣]+)(\d+):(\d+)(?:[-–~](\d+))?$/)
  if (!m) return null

  const [, bookInput, chapterStr, startStr, endStr] = m
  const book = BIBLE_ABBR_MAP[bookInput]
  if (!book) return null

  const chapter = parseInt(chapterStr, 10)
  const verseStart = parseInt(startStr, 10)
  const verseEnd = endStr ? parseInt(endStr, 10) : verseStart

  if (verseStart > verseEnd) return null
  if (verseStart < 1 || chapter < 1) return null
  return { book, chapter, verseStart, verseEnd }
}

export default function BiblePage() {
  const router = useRouter()

  const [book, setBook] = useState('로마서')
  const [chapter, setChapter] = useState(8)
  const [verseStart, setVerseStart] = useState(1)
  const [verseEnd, setVerseEnd] = useState(11)
  const [testament, setTestament] = useState<'OT' | 'NT'>('NT')
  const [memoText, setMemoText] = useState('')
  const [savingMemo, setSavingMemo] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [quickRefInput, setQuickRefInput] = useState('')
  const [quickRefError, setQuickRefError] = useState<string | null>(null)
  const [dynamicMaxVerses, setDynamicMaxVerses] = useState(50)

  const [detailView, setDetailView] = useState<DetailView>('none')
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null)
  const [selectedFallbackWord, setSelectedFallbackWord] = useState<{ word: string; clean: string; verse: number; version?: string } | null>(null)
  const [selectedEnglishWord, setSelectedEnglishWord] = useState<{ word: string; clean: string; verse: number; version: string } | null>(null)
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null)
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null)
  const [isFloatingModal, setIsFloatingModal] = useState(true)
  const [hoverInfo, setHoverInfo] = useState<HoverWordInfo | null>(null)

  const [wordLookup, setWordLookup] = useState<Record<string, WordDetail>>({})
  const [lookupLoading, setLookupLoading] = useState(false)
  const [englishLookup, setEnglishLookup] = useState<Record<string, any>>({})
  const [englishLookupLoading, setEnglishLookupLoading] = useState(false)

  const [showTranslations, setShowTranslations] = useState<Record<string, boolean>>({
    greek: false, krv: true, niv: false, esv: false, translit: false,
  })
  const [translationData, setTranslationData] = useState<Record<string, Record<string, any[]>>>({})
  const [translationLoading, setTranslationLoading] = useState<Record<string, Record<string, boolean>>>({})

  const [data, setData] = useState<BibleStudyData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isAILoading, setIsAILoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const passageKey = `${book}_${chapter}_${verseStart}_${verseEnd}`

  const fetchTranslation = useCallback((version: 'greek' | 'translit' | 'niv' | 'esv') => {
    if (!data) return
    if (translationData[passageKey]?.[version]) return
    if (translationLoading[passageKey]?.[version]) return

    const cached = getStorageItem<any[] | null>(`bible_${passageKey}_trans_${version}`, null)
    if (cached && Array.isArray(cached) && cached[0] && 'text' in cached[0] && !(version in cached[0])) {
      removeStorageItem(`bible_${passageKey}_trans_${version}`)
    } else if (cached) {
      setTranslationData(prev => ({
        ...prev,
        [passageKey]: { ...(prev[passageKey] || {}), [version]: cached },
      }))
      return
    }

    setTranslationLoading(prev => ({
      ...prev,
      [passageKey]: { ...(prev[passageKey] || {}), [version]: true },
    }))

    const start = Math.min(verseStart, verseEnd)
    const end = Math.max(verseStart, verseEnd)
    fetch('/api/advanced/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'bible-study-translation',
        data: {
          book,
          chapter: String(chapter),
          verseStart: String(start),
          verseEnd: String(end),
          passage: `${book} ${chapter}:${start}${end > start ? `-${end}` : ''}`,
          version,
        },
      }),
    })
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          try {
            const parsed = JSON.parse(json.data.output)
            const list = (parsed.verses || []).map((v: any) => ({ verse: v.verse, [version]: v.text }))
            setTranslationData(prev => ({
              ...prev,
              [passageKey]: { ...(prev[passageKey] || {}), [version]: list },
            }))
            setStorageItem(`bible_${passageKey}_trans_${version}`, list)
          } catch {
            // ignore parse error
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        setTranslationLoading(prev => ({
          ...prev,
          [passageKey]: { ...(prev[passageKey] || {}), [version]: false },
        }))
      })
  }, [data, passageKey, book, chapter, verseStart, verseEnd, translationData, translationLoading])

  const cycleTranslation = useCallback(() => {
    setShowTranslations(prev => {
      if (!prev.greek) {
        fetchTranslation('greek')
        return { ...prev, greek: true, translit: true }
      }
      if (!prev.niv) {
        fetchTranslation('niv')
        return { ...prev, niv: true }
      }
      if (!prev.esv) {
        fetchTranslation('esv')
        return { ...prev, esv: true }
      }
      return { ...prev, greek: false, niv: false, esv: false, translit: false }
    })
  }, [fetchTranslation])

  useEffect(() => {
    setDetailView('none')
    setSelectedWordId(null)
    setSelectedFallbackWord(null)
    setSelectedEnglishWord(null)
    setSelectedVerse(null)
    setSelectedTheme(null)
    setWordLookup({})
    setEnglishLookup({})
    setTranslationData({})
    setTranslationLoading({})

    const registeredKey = `bible_${book}_${chapter}_${verseStart}_${verseEnd}`
    const cached = getStorageItem<BibleStudyData | null>(registeredKey, null)
    if (cached) {
      setData(cached)
      return
    }
    setData(null)
  }, [book, chapter, verseStart, verseEnd])

  const handleLoad = useCallback(async () => {
    const key = `bible_${book}_${chapter}_${verseStart}_${verseEnd}`
    setDetailView('none')
    setSelectedWordId(null)
    setSelectedFallbackWord(null)
    setSelectedEnglishWord(null)
    setSelectedVerse(null)
    setSelectedTheme(null)
    setWordLookup({})
    setEnglishLookup({})
    setError(null)
    setTranslationData({})
    setTranslationLoading({})
    
    setData(null)
    setIsLoading(true)
    setIsAILoading(false)
    
    const start = Math.min(verseStart, verseEnd)
    const end = Math.max(verseStart, verseEnd)
    const passageRef = `${book} ${chapter}:${start}${end > start ? `-${end}` : ''}`
    
    // Phase 1: Korean text from bible API (instant)
    let basicData: BibleStudyData | null = null
    try {
      const bibleRes = await fetch(`/api/bible?book=${encodeURIComponent(book)}&chapter=${chapter}&verseStart=${start}&verseEnd=${end}`)
      if (bibleRes.ok) {
        const bibleJson = await bibleRes.json()
        if (bibleJson.success) {
          basicData = {
            passage: passageRef,
            verses: bibleJson.verses.map((v: any) => ({
              verse: v.verse, korean: v.content,
              greek: '', translit: '', niv: '', esv: '',
            })),
            words: {}, commentaries: [],
            translationNotes: [], parallelPassages: [],
            themes: [], contextInfo: { before: '', after: '' },
          }
          setData(basicData)
          setIsLoading(false)
          setIsAILoading(true)
        }
      }
    } catch (e) {
      console.error('Phase 1 (bible API) failed:', e)
    }
    
    // Phase 2: AI analysis
    try {
      const aiRes = await fetch('/api/advanced/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'bible-study-core',
          data: {
            book,
            chapter: String(chapter),
            verseStart: String(start),
            verseEnd: String(end),
            passage: passageRef,
          },
        }),
      })
      const aiJson = await aiRes.json()
      if (aiJson.success) {
        const parsed = JSON.parse(aiJson.data.output)
        const finalData: BibleStudyData = {
          passage: passageRef,
          verses: (parsed.verses && parsed.verses.length > 0)
            ? parsed.verses
            : (basicData?.verses || []),
          words: Object.fromEntries((parsed.words || []).map((w: any) => [w.id, w])),
          commentaries: parsed.commentaries || [],
          translationNotes: parsed.translationNotes || [],
          parallelPassages: parsed.parallelPassages || [],
          themes: parsed.themes || [],
          contextInfo: parsed.contextInfo || { before: '', after: '' },
        }
        if (finalData.verses.length === 0) {
          setError('본문 데이터를 불러올 수 없습니다. 다시 시도해주세요.')
          setIsLoading(false)
          setIsAILoading(false)
          return
        }
        setData(finalData)
        setStorageItem(key, finalData)
      } else if (!basicData) {
        setError(aiJson.error || 'AI 분석에 실패했습니다.')
      }
    } catch (e) {
      if (!basicData) setError('AI 서버에 연결할 수 없습니다.')
    } finally {
      setIsLoading(false)
      setIsAILoading(false)
    }
  }, [book, chapter, verseStart, verseEnd])

  const reAnalyze = useCallback(() => {
    const key = `bible_${passageKey}`
    removeStorageItem(key)
    ;(['greek', 'niv', 'esv', 'translit'] as const).forEach(v => {
      removeStorageItem(`bible_${passageKey}_trans_${v}`)
    })
    setTranslationData({})
    setTranslationLoading({})
    handleLoad()
  }, [passageKey, handleLoad])

  const handleSaveMemo = async () => {
    if (!data) return
    setSavingMemo(true)
    try {
      const res = await fetch('/api/bible/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          book, chapter, verseStart, verseEnd,
          passage: `${book} ${chapter}:${verseStart}${verseEnd > verseStart ? `-${verseEnd}` : ''}`,
          studyData: data,
          memo: memoText,
        }),
      })
      const json = await res.json()
      if (json.success) alert('연구 노트가 저장되었습니다.')
      else alert('저장 실패: ' + (json.error || '알 수 없는 오류'))
    } catch {
      alert('저장 중 오류가 발생했습니다.')
    } finally {
      setSavingMemo(false)
    }
  }

  const handleStartProject = () => {
    router.push(`/advanced/projects/new?book=${book}&chapter=${chapter}&vs=${verseStart}&ve=${verseEnd}`)
  }

  const searchParams = useSearchParams()
  const loadNoteId = searchParams.get('loadNote')

  useEffect(() => {
    if (loadNoteId) {
      fetch(`/api/bible/notes?id=${loadNoteId}`)
        .then(r => r.json())
        .then(json => {
          if (json.success) {
            const note = json.data
            const b = BIBLE_BOOKS.find(bb => bb.name === note.book)
            if (b) {
              setBook(note.book)
              setTestament(b.testament as 'OT' | 'NT')
              setChapter(note.chapter)
              setVerseStart(note.verse_start)
              setVerseEnd(note.verse_end || note.verse_start)
              setMemoText(note.memo || '')
            }
          }
        })
        .catch(() => {})
    }
  }, [loadNoteId])

  const filteredBooks = useMemo(() => {
    let list = BIBLE_BOOKS.filter(b => b.testament === testament)
    if (searchQuery) {
      list = list.filter(b => b.name.includes(searchQuery))
    }
    return list
  }, [testament, searchQuery])

  const currentBook = useMemo(() => BIBLE_BOOKS.find(b => b.name === book), [book])
  const chapterOptions = useMemo(() => {
    if (!currentBook) return []
    return Array.from({ length: currentBook.chapters }, (_, i) => i + 1)
  }, [currentBook])

  const handleBookSelect = useCallback((name: string) => {
    const b = BIBLE_BOOKS.find(bb => bb.name === name)
    if (b) {
      setBook(name)
      setChapter(1)
      setVerseStart(1)
      setVerseEnd(11)
    }
  }, [])

  const handleChapterSelect = useCallback((ch: number) => {
    setChapter(ch)
    setVerseStart(1)
    setVerseEnd(11)
  }, [])

  const handleQuickRef = useCallback(() => {
    const parsed = parseQuickRef(quickRefInput)
    if (!parsed) {
      setQuickRefError('형식: "요 3:16" 또는 "롬 8:1-11"')
      return
    }
    const bookData = BIBLE_BOOKS.find(b => b.name === parsed.book)
    if (!bookData) {
      setQuickRefError('책을 찾을 수 없습니다')
      return
    }
    if (parsed.chapter < 1 || parsed.chapter > bookData.chapters) {
      setQuickRefError(`${parsed.book}는 ${bookData.chapters}장까지 있습니다`)
      return
    }
    setBook(parsed.book)
    setTestament(bookData.testament)
    setChapter(parsed.chapter)
    setVerseStart(parsed.verseStart)
    setVerseEnd(parsed.verseEnd)
    setQuickRefInput('')
    setQuickRefError(null)
  }, [quickRefInput])

  // 책/장이 변경되면 해당 장의 실제 절 수를 동적으로 조회
  useEffect(() => {
    let cancelled = false
    fetch(`/api/bible/max-verses?book=${encodeURIComponent(book)}&chapter=${chapter}`)
      .then(r => r.json())
      .then(json => {
        if (!cancelled && json.success && typeof json.maxVerses === 'number') {
          setDynamicMaxVerses(json.maxVerses)
        }
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [book, chapter])

  const handleWordClick = useCallback((wordId: string, verse: number, fallbackWord?: { word: string; clean: string; verse: number; version?: string } | null) => {
    if (fallbackWord && fallbackWord.version) {
      const cacheKey = `_englk_${verse}_${fallbackWord.version}_${fallbackWord.clean}`
      if (englishLookup[cacheKey]) {
        setSelectedEnglishWord(fallbackWord as { word: string; clean: string; verse: number; version: string })
        setSelectedWordId(null)
        setSelectedFallbackWord(null)
        setSelectedVerse(null)
        setSelectedTheme(null)
        setDetailView('word')
        return
      }
      setSelectedEnglishWord(fallbackWord as { word: string; clean: string; verse: number; version: string })
      setSelectedWordId(null)
      setSelectedFallbackWord(null)
      setSelectedVerse(null)
      setSelectedTheme(null)
      setDetailView('word')
      setEnglishLookupLoading(true)
      fetch('/api/advanced/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'english-word',
          data: { word: fallbackWord.word, context: `${book} ${chapter}:${verse}` },
        }),
      })
        .then(r => r.json())
        .then(json => {
          if (json.success) {
            const parsed = JSON.parse(json.data.output)
            setEnglishLookup(prev => ({ ...prev, [cacheKey]: parsed }))
          }
        })
        .catch(() => {})
        .finally(() => setEnglishLookupLoading(false))
    } else if (fallbackWord) {
      const cacheKey = `_lookup_${verse}_${fallbackWord.clean}`
      if (wordLookup[cacheKey]) {
        setSelectedWordId(cacheKey)
        setSelectedFallbackWord(null)
        setSelectedEnglishWord(null)
        setSelectedVerse(null)
        setSelectedTheme(null)
        setDetailView('word')
        return
      }
      setSelectedFallbackWord(fallbackWord)
      setSelectedWordId(null)
      setSelectedEnglishWord(null)
      setSelectedVerse(null)
      setSelectedTheme(null)
      setDetailView('word')
      setLookupLoading(true)
      fetch('/api/advanced/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'word-lookup',
          data: { word: fallbackWord.word, context: `${book} ${chapter}:${verse}` },
        }),
      })
        .then(r => r.json())
        .then(json => {
          if (json.success) {
            const parsed = JSON.parse(json.data.output)
            const wd: WordDetail = { id: parsed.id || cacheKey, ...parsed }
            setWordLookup(prev => ({ ...prev, [cacheKey]: wd }))
            setSelectedWordId(cacheKey)
            setSelectedFallbackWord(null)
          }
        })
        .catch(() => {})
        .finally(() => setLookupLoading(false))
    } else {
      setSelectedWordId(wordId)
      setSelectedFallbackWord(null)
      setSelectedEnglishWord(null)
      setSelectedVerse(null)
      setSelectedTheme(null)
      setDetailView('word')
    }
  }, [book, chapter, wordLookup, englishLookup])

  const handleVerseClick = useCallback((verse: number) => {
    setDetailView('verse')
    setSelectedVerse(verse)
    setSelectedWordId(null)
    setSelectedTheme(null)
  }, [])

  const handleThemeClick = useCallback((theme: string) => {
    setDetailView('theme')
    setSelectedTheme(theme)
    setSelectedWordId(null)
    setSelectedVerse(null)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setDetailView('none')
    setSelectedWordId(null)
    setSelectedFallbackWord(null)
    setSelectedEnglishWord(null)
    setSelectedVerse(null)
    setSelectedTheme(null)
  }, [])

  const mergedVerses = useMemo(() => {
    if (!data) return []
    const trans = translationData[passageKey] || {}
    return data.verses.map(cv => {
      const g = trans.greek?.find((v: any) => v.verse === cv.verse)
      const t = trans.translit?.find((v: any) => v.verse === cv.verse)
      const n = trans.niv?.find((v: any) => v.verse === cv.verse)
      const e = trans.esv?.find((v: any) => v.verse === cv.verse)
      return {
        ...cv,
        greek: g?.greek ?? cv.greek ?? '',
        translit: t?.translit ?? cv.translit ?? '',
        niv: n?.niv ?? cv.niv ?? '',
        esv: e?.esv ?? cv.esv ?? '',
      }
    })
  }, [data, translationData, passageKey])

  const filteredVerses = useMemo(() => {
    return mergedVerses.filter(v => v.verse >= verseStart && v.verse <= verseEnd)
  }, [mergedVerses, verseStart, verseEnd])

  const allWords = useMemo(() => ({
    ...(data?.words || {}),
    ...wordLookup,
  }), [data?.words, wordLookup])

  useEffect(() => {
    if (!passageKey || !data) return
    if (data.verses[0]?.greek) return
    const trans = translationData[passageKey] || {}
    const loading = translationLoading[passageKey] || {}
    ;(['greek', 'translit', 'niv', 'esv'] as const).forEach(v => {
      if (showTranslations[v] && !trans[v] && !loading[v]) {
        fetchTranslation(v)
      }
    })
  }, [showTranslations, passageKey, data, translationData, translationLoading, fetchTranslation])

  return (
    <div className="flex h-full overflow-hidden">
      <BibleSidebar
        books={filteredBooks}
        selectedBook={book}
        selectedChapter={chapter}
        testament={testament}
        onTestamentChange={setTestament}
        onBookSelect={handleBookSelect}
        onChapterSelect={handleChapterSelect}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        chapterOptions={chapterOptions}
        verseStart={verseStart}
        verseEnd={verseEnd}
        onVerseStartChange={setVerseStart}
        onVerseEndChange={setVerseEnd}
        maxVerses={dynamicMaxVerses}
        onLoad={handleLoad}
        quickRefInput={quickRefInput}
        onQuickRefChange={(q) => {
          setQuickRefInput(q)
          if (quickRefError) setQuickRefError(null)
        }}
        onQuickRef={handleQuickRef}
        quickRefError={quickRefError}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-[#FAF9F6]" key={passageKey}>
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 scrollbar-thin">
          <div className="max-w-[920px] mx-auto space-y-6">
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E2D9]">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C877E]">
                  SCRIPTURE STUDY · 성경 본문 연구
                </p>
                <h2 className="font-editorial text-[1.6rem] sm:text-[2rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
                  {book} {chapter}장 {verseStart}–{verseEnd}절
                </h2>
                <p
                  className="text-[13px] text-[#57534E] font-medium mt-1 cursor-pointer select-none transition-colors hover:text-[#2F483B]"
                  onClick={cycleTranslation}
                  title="번역 순환: 한글 → 원문 → NIV → ESV"
                >
                  번역 보기: 개역개정
                  {showTranslations.greek ? ' · 원문' : ''}
                  {showTranslations.niv ? ' · NIV' : ''}
                  {showTranslations.esv ? ' · ESV' : ''}
                  <span className="text-[#8C877E] ml-1.5">(클릭하여 전환)</span>
                </p>
              </div>
              {data && (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[12px] text-[#57534E] font-medium bg-[#F4F1EA] border border-[#E6E2D9] px-3 py-1.5 rounded-md tabular-nums">
                    원어 {Object.keys(data.words).length}개 · 주석 {data.commentaries.length}건
                  </span>
                </div>
              )}
            </header>

            {isLoading && !data && (
              <div className="flex flex-col items-center justify-center py-20 space-y-5 bg-white border border-[#E6E2D9] rounded-md p-8">
                <div className="w-12 h-12 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-[#2F483B] animate-spin" />
                </div>
                <div className="text-center">
                  <h3 className="font-editorial text-lg font-medium text-[#161614]">본문과 주석을 불러오고 있습니다</h3>
                  <p className="text-[13.5px] text-[#57534E] mt-1">{book} {chapter}:{verseStart}{verseEnd > verseStart ? `–${verseEnd}` : ''}</p>
                  <p className="text-[12.5px] text-[#8C877E] mt-0.5">원문 단어, 문맥, 주석 자료를 정리하는 중입니다 (약 3~5초)</p>
                </div>
                <div className="w-full max-w-md space-y-2.5 animate-pulse pt-2">
                  <div className="h-3.5 bg-[#F4F1EA] rounded w-3/4 mx-auto" />
                  <div className="h-3.5 bg-[#F4F1EA] rounded w-full" />
                  <div className="h-3.5 bg-[#F4F1EA] rounded w-5/6 mx-auto" />
                </div>
              </div>
            )}

            {error && !data && (
              <div className="flex flex-col items-center justify-center py-16 space-y-5 bg-white border border-[#E6E2D9] rounded-md p-8">
                <div className="w-12 h-12 rounded-md bg-[#FCF5F4] border border-[#F2D2CD] flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#B44332]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="text-center">
                  <h3 className="font-editorial text-lg font-medium text-[#161614]">본문을 불러오지 못했습니다</h3>
                  <p className="text-[13px] text-[#B44332] mt-1.5">{error}</p>
                </div>
                <button
                  onClick={handleLoad}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#161614] hover:bg-[#2C2C28] text-white text-[13px] font-medium transition-colors"
                >
                  <Loader2 className="w-4 h-4" />
                  다시 시도
                </button>
              </div>
            )}

            {!data && !isLoading && !error && (
              <div className="flex flex-col items-center justify-center py-20 space-y-4 bg-white border border-[#E6E2D9] rounded-md p-8">
                <div className="w-12 h-12 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-[#2F483B]" />
                </div>
                <div className="text-center">
                  <h3 className="font-editorial text-lg font-medium text-[#161614]">연구할 성경 본문을 선택하세요</h3>
                  <p className="text-[13.5px] text-[#57534E] mt-1.5 leading-relaxed">
                    왼쪽 서재 목록에서 책, 장, 절을 선택한 뒤<br />&ldquo;본문 불러오기&rdquo;를 누르시면 원문과 주석을 한눈에 볼 수 있습니다.
                  </p>
                </div>
              </div>
            )}

            {data && (
              <>
                {isAILoading ? (
                  <div className="rounded-md border border-[#E6E2D9] bg-white p-5">
                    <div className="animate-pulse space-y-3">
                      <div className="h-3 bg-[#F4F1EA] rounded w-1/4" />
                      <div className="h-3.5 bg-[#F4F1EA] rounded w-full" />
                      <div className="h-3.5 bg-[#F4F1EA] rounded w-5/6" />
                    </div>
                  </div>
                ) : (
                  <section className="rounded-md border border-[#E6E2D9] bg-white overflow-hidden">
                    <div className="px-5 py-3 border-b border-[#E6E2D9] bg-[#FAF9F6]">
                      <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">본문 전후 문맥</h3>
                    </div>
                    <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-[13.5px] leading-relaxed text-[#161614]">
                      <div>
                        <p className="text-[11.5px] font-semibold text-[#8C877E] mb-1.5">직전 문맥</p>
                        <p className="text-[#57534E]">{data.contextInfo.before}</p>
                      </div>
                      <div className="md:border-l md:border-[#EFECE5] md:pl-5">
                        <p className="text-[11.5px] font-semibold text-[#8C877E] mb-1.5">이후 문맥</p>
                        <p className="text-[#57534E]">{data.contextInfo.after}</p>
                      </div>
                    </div>
                  </section>
                )}

                <section className="rounded-md border border-[#E6E2D9] bg-white overflow-hidden">
                  <div className="px-5 py-3 border-b border-[#E6E2D9] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">본문 대조 및 원어 연구</h3>
                    <div className="flex items-center gap-1.5">
                      {(['greek', 'krv', 'niv', 'esv', 'translit'] as const).map(key => (
                        <button
                          key={key}
                          onClick={() => setShowTranslations(prev => ({ ...prev, [key]: !prev[key] }))}
                          className={`text-[11.5px] font-medium px-2.5 py-1 rounded-md transition-colors border ${
                            showTranslations[key]
                              ? 'bg-[#2F483B] border-[#2F483B] text-white'
                              : 'bg-white border-[#E6E2D9] text-[#57534E] hover:text-[#161614] hover:border-[#CFC9BD]'
                          }`}
                        >
                          {{ greek: '원문', krv: '개역', niv: 'NIV', esv: 'ESV', translit: '음역' }[key]}
                        </button>
                      ))}
                      <div className="w-px h-4 bg-[#E6E2D9] mx-1" />
                      <button
                        onClick={reAnalyze}
                        className="text-[11.5px] font-medium px-2.5 py-1 rounded-md transition-colors border border-[#E6E2D9] bg-white text-[#57534E] hover:text-[#161614] hover:border-[#CFC9BD]"
                        title="본문 다시 정리하기"
                      >
                        ↻ 다시 정리
                      </button>
                    </div>
                  </div>
                  <div className="divide-y divide-[#EFECE5]">
                    {filteredVerses.map(v => (
                      <VerseCard
                        key={v.verse}
                        verse={v}
                        words={allWords}
                        showTranslations={showTranslations}
                        selectedWordId={selectedWordId}
                        selectedVerse={selectedVerse}
                        onWordClick={handleWordClick}
                        onVerseClick={handleVerseClick}
                        onWordHover={setHoverInfo}
                      />
                    ))}
                  </div>
                </section>

                {isAILoading ? (
                  <div className="space-y-4">
                    <div className="rounded-md border border-[#E6E2D9] bg-white p-5">
                      <div className="animate-pulse space-y-2.5">
                        <div className="h-3 bg-[#F4F1EA] rounded w-1/5" />
                        <div className="h-3.5 bg-[#F4F1EA] rounded w-3/4" />
                        <div className="h-3.5 bg-[#F4F1EA] rounded w-full" />
                      </div>
                    </div>
                    <div className="rounded-md border border-[#E6E2D9] bg-white p-5">
                      <div className="animate-pulse space-y-2.5">
                        <div className="h-3 bg-[#F4F1EA] rounded w-1/6" />
                        <div className="h-3.5 bg-[#F4F1EA] rounded w-5/6" />
                        <div className="h-3.5 bg-[#F4F1EA] rounded w-2/3" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <TranslationNotesSection notes={data.translationNotes} />
                    <CommentarySection
                      commentaries={data.commentaries}
                      selectedVerse={selectedVerse}
                      onVerseClick={handleVerseClick}
                    />
                    <ParallelPassagesSection passages={data.parallelPassages} router={router} />
                    <ThemeSection themes={data.themes} onThemeClick={handleThemeClick} selectedTheme={selectedTheme} />
                  </>
                )}

                <StudyMemoSection value={memoText} onChange={setMemoText} />

                <div className="flex flex-wrap items-center gap-2.5 pb-8">
                  <button
                    onClick={handleSaveMemo}
                    disabled={savingMemo}
                    className="text-[13.5px] font-medium bg-[#161614] hover:bg-[#2C2C28] text-white px-5 py-2.5 rounded-md transition-colors disabled:opacity-50"
                  >
                    {savingMemo ? '저장 중...' : '연구 노트 저장'}
                  </button>
                  <button
                    onClick={() => setShowNotes(true)}
                    className="text-[13.5px] font-medium border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[#161614] px-5 py-2.5 rounded-md transition-colors flex items-center gap-1.5"
                  >
                    <BookOpen className="w-4 h-4 text-[#2F483B]" />
                    내 연구 노트
                  </button>
                  <button
                    onClick={handleStartProject}
                    className="text-[13.5px] font-medium border border-[#E6E2D9] bg-white hover:bg-[#F4F1EA] text-[#161614] px-5 py-2.5 rounded-md transition-colors"
                  >
                    새 설교 프로젝트로 시작 →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ─── Instant Word Hover Preview ─── */}
      <WordHoverCard info={hoverInfo} />

      {/* ─── Draggable Floating Word Detail Modal ─── */}
      <DraggableWordModal
        isOpen={Boolean(selectedWordId || selectedFallbackWord || selectedEnglishWord)}
        isFloating={isFloatingModal}
        onToggleFloating={() => setIsFloatingModal((f) => !f)}
        onClose={handleCloseDetail}
        title={
          selectedEnglishWord
            ? `영어 단어 (${selectedEnglishWord.verse}절, ${selectedEnglishWord.version})`
            : undefined
        }
        wordData={
          selectedWordId
            ? (allWords[selectedWordId] || (data?.words ? data.words[selectedWordId] : null))
            : null
        }
        englishData={
          selectedEnglishWord
            ? englishLookup[`_englk_${selectedEnglishWord.verse}_${selectedEnglishWord.version}_${selectedEnglishWord.clean}`] || null
            : null
        }
        fallbackWord={selectedFallbackWord}
        isLoading={
          lookupLoading ||
          (englishLookupLoading &&
            Boolean(
              selectedEnglishWord &&
                !englishLookup[`_englk_${selectedEnglishWord.verse}_${selectedEnglishWord.version}_${selectedEnglishWord.clean}`]
            ))
        }
      />

      {data && detailView !== 'none' && !isFloatingModal && (
        <DetailPanel
          data={data}
          detailView={detailView}
          selectedWordId={selectedWordId}
          selectedFallbackWord={selectedFallbackWord}
          lookupLoading={lookupLoading}
          selectedEnglishWord={selectedEnglishWord}
          englishLookup={englishLookup}
          englishLookupLoading={englishLookupLoading}
          selectedVerse={selectedVerse}
          selectedTheme={selectedTheme}
          onClose={handleCloseDetail}
          wordLookup={allWords}
        />
      )}

      {showNotes && <SavedNotesModal onClose={() => setShowNotes(false)} />}
    </div>
  )
}

/* ─── Sidebar ─── */

function BibleSidebar({
  books, selectedBook, selectedChapter, testament, onTestamentChange,
  onBookSelect, onChapterSelect, searchQuery, onSearchChange,
  chapterOptions, verseStart, verseEnd, onVerseStartChange, onVerseEndChange,
  maxVerses, onLoad,
  quickRefInput, onQuickRefChange, onQuickRef, quickRefError,
}: {
  books: { name: string; chapters: number }[]
  selectedBook: string
  selectedChapter: number
  testament: 'OT' | 'NT'
  onTestamentChange: (t: 'OT' | 'NT') => void
  onBookSelect: (name: string) => void
  onChapterSelect: (ch: number) => void
  searchQuery: string
  onSearchChange: (q: string) => void
  chapterOptions: number[]
  verseStart: number
  verseEnd: number
  onVerseStartChange: (v: number) => void
  onVerseEndChange: (v: number) => void
  maxVerses: number
  onLoad: () => void
  quickRefInput: string
  onQuickRefChange: (q: string) => void
  onQuickRef: () => void
  quickRefError: string | null
}) {
  return (
    <aside className="w-56 shrink-0 border-r border-[#E6E2D9] bg-white flex flex-col overflow-hidden">
      <div className="p-3 border-b border-[#E6E2D9]">
        <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em] mb-2">빠른 이동</div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={quickRefInput}
            onChange={e => onQuickRefChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') onQuickRef()
            }}
            placeholder="요 3:16"
            className="flex-1 min-w-0 text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-md px-2.5 py-1.5 outline-none focus:border-[#161614] placeholder:text-[#8C877E] text-[#161614] font-medium"
          />
          <button
            onClick={onQuickRef}
            className="text-[11.5px] font-medium bg-[#F4F1EA] border border-[#E6E2D9] text-[#161614] hover:bg-[#EAE5DA] px-3 rounded-md transition-colors"
          >
            이동
          </button>
        </div>
        {quickRefError ? (
          <p className="text-[11px] text-[#B44332] mt-1.5">{quickRefError}</p>
        ) : (
          <p className="text-[10.5px] text-[#8C877E] mt-1.5">예: 요 3:16, 롬 8:1-11, 창 1:1</p>
        )}
      </div>

      <div className="p-3 border-b border-[#E6E2D9]">
        <div className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em] mb-2">성경 선택</div>
        <div className="flex rounded-md overflow-hidden border border-[#E6E2D9] mb-2 bg-[#FAF9F6] p-0.5 gap-0.5">
          <button
            onClick={() => onTestamentChange('OT')}
            className={`flex-1 text-[11.5px] py-1.5 font-medium transition-colors rounded ${
              testament === 'OT' ? 'bg-[#161614] text-white' : 'text-[#57534E] hover:text-[#161614]'
            }`}
          >
            구약
          </button>
          <button
            onClick={() => onTestamentChange('NT')}
            className={`flex-1 text-[11.5px] py-1.5 font-medium transition-colors rounded ${
              testament === 'NT' ? 'bg-[#161614] text-white' : 'text-[#57534E] hover:text-[#161614]'
            }`}
          >
            신약
          </button>
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="책 이름 검색..."
          className="w-full text-xs bg-[#FAF9F6] border border-[#E6E2D9] rounded-md px-2.5 py-1.5 outline-none focus:border-[#161614] placeholder:text-[#8C877E] text-[#161614] font-medium"
        />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {books.map(b => (
          <button
            key={b.name}
            onClick={() => onBookSelect(b.name)}
            className={`w-full text-left px-4 py-2 text-[12.5px] transition-colors flex items-center justify-between border-l-2 ${
              selectedBook === b.name
                ? 'bg-[#F2F6F4] text-[#2F483B] font-semibold border-[#2F483B]'
                : 'text-[#57534E] font-medium hover:bg-[#FAF9F6] hover:text-[#161614] border-transparent'
            }`}
          >
            <span>{b.name}</span>
            <span className="text-[10.5px] text-[#8C877E] tabular-nums">{b.chapters}장</span>
          </button>
        ))}
      </div>

      <div className="border-t border-[#E6E2D9] p-3 space-y-2.5 bg-[#FAF9F6]">
        <div>
          <label className="text-[11px] text-[#8C877E] font-semibold block mb-1">장</label>
          <select
            value={selectedChapter}
            onChange={e => onChapterSelect(Number(e.target.value))}
            className="w-full text-[12.5px] font-medium border border-[#E6E2D9] rounded-md px-2 py-1.5 outline-none focus:border-[#161614] bg-white text-[#161614]"
          >
            {chapterOptions.map(ch => (
              <option key={ch} value={ch}>{ch}장</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-[11px] text-[#8C877E] font-semibold block mb-1">시작</label>
            <select
              value={verseStart}
              onChange={e => onVerseStartChange(Number(e.target.value))}
              className="w-full text-[12.5px] font-medium border border-[#E6E2D9] rounded-md px-2 py-1.5 outline-none focus:border-[#161614] bg-white text-[#161614]"
            >
              {Array.from({ length: maxVerses }, (_, i) => i + 1).map(v => (
                <option key={v} value={v}>{v}절</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-[11px] text-[#8C877E] font-semibold block mb-1">끝</label>
            <select
              value={verseEnd}
              onChange={e => onVerseEndChange(Number(e.target.value))}
              className="w-full text-[12.5px] font-medium border border-[#E6E2D9] rounded-md px-2 py-1.5 outline-none focus:border-[#161614] bg-white text-[#161614]"
            >
              {Array.from({ length: maxVerses }, (_, i) => i + 1).filter(v => v >= verseStart).map(v => (
                <option key={v} value={v}>{v}절</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={onLoad}
          className="w-full text-[12.5px] font-medium bg-[#161614] hover:bg-[#2C2C28] text-white py-2 rounded-md transition-colors"
        >
          본문 불러오기
        </button>

      </div>
    </aside>
  )
}

/* ─── Verse Card ─── */

function VerseCard({
  verse, words, showTranslations, selectedWordId, selectedVerse,
  onWordClick, onVerseClick, onWordHover,
}: {
  verse: VerseParallel
  words: BibleStudyData['words']
  showTranslations: Record<string, boolean>
  selectedWordId: string | null
  selectedVerse: number | null
  onWordClick: (wordId: string, verse: number, fallbackWord?: { word: string; clean: string; verse: number; version?: string } | null) => void
  onVerseClick: (verse: number) => void
  onWordHover?: (info: HoverWordInfo | null) => void
}) {
  const isSelected = selectedVerse === verse.verse

  function normalizeGreek(s: string): string {
    return s.normalize('NFD').replace(/[\u0300-\u036f\u0313\u0314\u0342\u0345]/g, '').toLowerCase()
  }

  function renderKoreanText(text: string) {
    if (!text) return null
    const words_arr = text.split(' ')
    return words_arr.map((word, i) => {
      const clean = word.replace(/[.,;:'"!?()\[\]{}…·]/g, '')
      const wordId = `_kr_${verse.verse}_${i}`
      const isSel = selectedWordId === wordId
      return (
        <span key={i} className="inline">
          <button
            onClick={() => {
              onWordHover?.(null)
              onWordClick(wordId, verse.verse, { word, clean, verse: verse.verse, version: '개역개정' })
            }}
            onMouseEnter={(e) => {
              onWordHover?.({
                word,
                verse: verse.verse,
                version: '개역개정',
                basicMeaning: `${clean} (클릭 시 단어 풀이)`,
                x: e.clientX,
                y: e.clientY,
              })
            }}
            onMouseMove={(e) => {
              onWordHover?.({
                word,
                verse: verse.verse,
                version: '개역개정',
                basicMeaning: `${clean} (클릭 시 단어 풀이)`,
                x: e.clientX,
                y: e.clientY,
              })
            }}
            onMouseLeave={() => onWordHover?.(null)}
            className={`transition-colors cursor-pointer rounded px-0.5 ${
              isSel
                ? 'text-[#2F483B] bg-[#F2F6F4] underline decoration-[#2F483B]'
                : 'hover:text-[#2F483B] hover:bg-[#F4F1EA]'
            }`}
          >
            {word}
          </button>
          {i < words_arr.length - 1 && <span className="text-inherit"> </span>}
        </span>
      )
    })
  }

  function renderAlignedText(text: string, version: string) {
    if (!text) return null
    const words_arr = text.split(' ')
    return words_arr.map((word, i) => {
      const clean = word.replace(/[.,;:'"!?()\[\]{}…·]/g, '').toLowerCase()
      const wordId = `_eng_${verse.verse}_${version}_${i}`
      const isSel = selectedWordId === wordId
      return (
        <span key={i} className="inline">
          <button
            onClick={() => {
              onWordHover?.(null)
              onWordClick(wordId, verse.verse, { word, clean, verse: verse.verse, version })
            }}
            onMouseEnter={(e) => {
              onWordHover?.({
                word,
                verse: verse.verse,
                version,
                basicMeaning: `${version} 영어 단어`,
                x: e.clientX,
                y: e.clientY,
              })
            }}
            onMouseMove={(e) => {
              onWordHover?.({
                word,
                verse: verse.verse,
                version,
                basicMeaning: `${version} 영어 단어`,
                x: e.clientX,
                y: e.clientY,
              })
            }}
            onMouseLeave={() => onWordHover?.(null)}
            className={`transition-colors cursor-pointer ${
              isSel ? 'text-[#2F483B] bg-[#F2F6F4] rounded px-0.5' : 'hover:text-[#161614]'
            }`}
            title={`${version}: ${clean}`}
          >
            {word}
          </button>
          {i < words_arr.length - 1 && <span className="text-inherit"> </span>}
        </span>
      )
    })
  }

  return (
    <div className={`px-5 py-4 transition-colors ${isSelected ? 'bg-[#F2F6F4]/70' : 'hover:bg-[#FAF9F6]'}`}>
      <div className="flex gap-4">
        <button
          onClick={() => onVerseClick(verse.verse)}
          className={`w-8 h-8 rounded-md text-xs font-semibold shrink-0 transition-colors ${
            isSelected
              ? 'bg-[#2F483B] text-white'
              : 'bg-[#F4F1EA] border border-[#E6E2D9] text-[#57534E] hover:border-[#2F483B] hover:text-[#2F483B]'
          }`}
        >
          {verse.verse}
        </button>
        <div className="flex-1 min-w-0 space-y-2.5">
          {showTranslations.greek && (
            <div className="flex items-start gap-2.5">
              <span className="text-[10px] font-semibold text-[#2F483B] w-8 shrink-0 mt-1 uppercase tracking-wider">원문</span>
              <p className="text-[15px] text-[#161614] leading-relaxed font-greek flex-1">
                {verse.greek.split(' ').map((word, i) => {
                  const clean = word.replace(/[.,;:'"!?()\[\]{}…·]/g, '')
                  const normalized = normalizeGreek(clean)
                  const matchedEntry = Object.entries(words).find(([_, w]) =>
                    w.lemmaGreek && normalized.includes(normalizeGreek(w.lemmaGreek.slice(0, 4)))
                  )
                  if (matchedEntry) {
                    const isSel = selectedWordId === matchedEntry[0]
                    const wd = matchedEntry[1]
                    return (
                      <span key={i} className="inline">
                        <button
                          onClick={() => {
                            onWordHover?.(null)
                            onWordClick(matchedEntry[0], verse.verse)
                          }}
                          onMouseEnter={(e) => {
                            onWordHover?.({
                              word,
                              lemma: wd.lemmaGreek,
                              strong: wd.strong,
                              partOfSpeech: wd.partOfSpeech,
                              basicMeaning: wd.basicMeaning,
                              contextualMeaning: wd.contextualMeaning,
                              simpleExplanation: wd.simpleExplanation,
                              transliteration: wd.transliteration,
                              pronunciation: wd.pronunciation,
                              verse: verse.verse,
                              x: e.clientX,
                              y: e.clientY,
                            })
                          }}
                          onMouseMove={(e) => {
                            onWordHover?.({
                              word,
                              lemma: wd.lemmaGreek,
                              strong: wd.strong,
                              partOfSpeech: wd.partOfSpeech,
                              basicMeaning: wd.basicMeaning,
                              contextualMeaning: wd.contextualMeaning,
                              simpleExplanation: wd.simpleExplanation,
                              transliteration: wd.transliteration,
                              pronunciation: wd.pronunciation,
                              verse: verse.verse,
                              x: e.clientX,
                              y: e.clientY,
                            })
                          }}
                          onMouseLeave={() => onWordHover?.(null)}
                          className={`transition-colors cursor-pointer border-b border-dotted ${
                            isSel
                              ? 'text-[#2F483B] border-[#2F483B] bg-[#F2F6F4] rounded px-0.5'
                              : 'border-[#CFC9BD] hover:border-[#2F483B] hover:text-[#2F483B]'
                          }`}
                          title={matchedEntry[1].basicMeaning}
                        >
                          {word}
                        </button>
                        {' '}
                      </span>
                    )
                  }
                  const wordId = `_gk_${verse.verse}_${i}`
                  const isSel = selectedWordId === wordId
                  return (
                    <span key={i} className="inline">
                      <button
                        onClick={() => onWordClick(wordId, verse.verse, { word, clean, verse: verse.verse })}
                        className={`transition-colors cursor-pointer ${
                          isSel ? 'text-[#2F483B] bg-[#F2F6F4] rounded px-0.5' : 'hover:text-[#2F483B]'
                        }`}
                        title={clean}
                      >
                        {word}
                      </button>
                      {' '}
                    </span>
                  )
                })}
              </p>
            </div>
          )}
          {showTranslations.translit && (
            <p className="text-[12.5px] text-[#8C877E] italic pl-10">{verse.translit}</p>
          )}
          {showTranslations.krv && (
            <div className="flex items-start gap-2.5">
              <span className="text-[10px] font-semibold text-[#8C877E] w-8 shrink-0 mt-1">KRV</span>
              <span className="text-[15px] text-[#161614] leading-[1.75] font-medium">{renderKoreanText(verse.korean)}</span>
            </div>
          )}
          {showTranslations.niv && (
            <div className="flex items-start gap-2.5">
              <span className="text-[10px] font-semibold text-[#24407A] w-8 shrink-0 mt-0.5">NIV</span>
              <span className="text-[13px] text-[#57534E] leading-relaxed">{renderAlignedText(verse.niv, 'NIV')}</span>
            </div>
          )}
          {showTranslations.esv && (
            <div className="flex items-start gap-2.5">
              <span className="text-[10px] font-semibold text-[#625680] w-8 shrink-0 mt-0.5">ESV</span>
              <span className="text-[13px] text-[#57534E] leading-relaxed">{renderAlignedText(verse.esv, 'ESV')}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── Translation Notes ─── */

function TranslationNotesSection({ notes }: { notes: BibleStudyData['translationNotes'] }) {
  return (
    <section className="rounded-md border border-[#E6E2D9] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E2D9]">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">번역 비교 노트</h3>
        <span className="text-[12px] text-[#8C877E] font-medium tabular-nums">{notes.length}건</span>
      </div>
      <div className="space-y-3">
        {notes.map((n, i) => (
          <div key={i} className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[12px] font-semibold text-[#161614]">{n.verse}절</span>
              <div className="flex gap-1">
                {n.versions.map(v => (
                  <span key={v} className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-white border border-[#E6E2D9] text-[#57534E]">
                    {v}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-[13.5px] text-[#57534E] leading-relaxed">{n.note}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ─── Commentary ─── */

function CommentarySection({
  commentaries, selectedVerse, onVerseClick,
}: {
  commentaries: BibleStudyData['commentaries']
  selectedVerse: number | null
  onVerseClick: (v: number) => void
}) {
  const grouped = commentaries.reduce<Record<number, typeof commentaries>>((acc, c) => {
    if (!acc[c.verse]) acc[c.verse] = []
    acc[c.verse].push(c)
    return acc
  }, {})

  const typeLabel: Record<string, string> = {
    exegetical: '본문 주석',
    theological: '신학',
    historical: '역사',
    pastoral: '목회',
  }

  const typeColor: Record<string, string> = {
    exegetical: 'bg-[#F2F6F4] text-[#2F483B] border-[#CFE0D6]',
    theological: 'bg-[#F6F4FA] text-[#625680] border-[#DFDAEB]',
    historical: 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]',
    pastoral: 'bg-[#FCF5F4] text-[#B44332] border-[#F2D2CD]',
  }

  return (
    <section className="rounded-md border border-[#E6E2D9] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E2D9]">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">원문 주석</h3>
        <span className="text-[12px] text-[#8C877E] font-medium tabular-nums">{commentaries.length}건</span>
      </div>
      <div className="space-y-5">
        {Object.entries(grouped).map(([verse, comms]) => (
          <div key={verse}>
            <button
              onClick={() => onVerseClick(parseInt(verse))}
              className={`inline-flex items-center gap-2 text-[13px] font-semibold mb-2.5 transition-colors ${
                selectedVerse === parseInt(verse) ? 'text-[#2F483B]' : 'text-[#161614] hover:text-[#2F483B]'
              }`}
            >
              <span className="w-6 h-6 rounded-md bg-[#F4F1EA] border border-[#E6E2D9] text-[11px] flex items-center justify-center font-semibold text-[#161614]">{verse}</span>
              절 주석 ({comms.length}건)
            </button>
            <div className="space-y-3">
              {comms.map((c, i) => (
                <div key={i} className="text-[13.5px] text-[#57534E] leading-relaxed pl-4 border-l-2 border-[#E6E2D9]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-[#161614]">{c.author}</span>
                    <span className={`text-[10.5px] font-medium px-2 py-0.5 rounded border ${typeColor[c.type] || 'bg-[#FAF9F6] border-[#E6E2D9] text-[#57534E]'}`}>
                      {typeLabel[c.type] || c.type}
                    </span>
                  </div>
                  {c.text.length > 150 ? c.text.slice(0, 150) + '...' : c.text}
                  <p className="text-[11.5px] text-[#8C877E] mt-1 italic">— {c.source}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ─── Parallel Passages ─── */

function ParallelPassagesSection({ passages, router }: { passages: BibleStudyData['parallelPassages']; router: ReturnType<typeof useRouter> }) {
  const relationLabel: Record<string, string> = {
    direct_quote: '직접 인용',
    allusion: '암시',
    thematic: '주제적 연결',
    typology: '예표/성취',
  }

  return (
    <section className="rounded-md border border-[#E6E2D9] bg-white p-5 sm:p-6 space-y-4">
      <div className="pb-2.5 border-b border-[#E6E2D9]">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">평행본문 / 관련 본문</h3>
      </div>
      <div className="space-y-3">
        {passages.map((p, i) => (
          <div key={i} className="flex gap-3 p-4 rounded-md bg-[#FAF9F6] border border-[#E6E2D9] hover:border-[#CFC9BD] transition-colors">
            <span className="text-[10.5px] font-medium px-2.5 py-1 rounded bg-[#F2F6F4] border border-[#CFE0D6] text-[#2F483B] h-fit shrink-0">
              {relationLabel[p.relation] || p.relation}
            </span>
            <div>
              <span className="text-[13px] font-semibold text-[#161614]">{p.ref}</span>
              <p className="text-[13px] text-[#57534E] leading-relaxed mt-0.5">{p.text}</p>
              <p className="text-[11.5px] text-[#8C877E] mt-1 italic">{p.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ─── Themes ─── */

function ThemeSection({ themes, onThemeClick, selectedTheme }: {
  themes: BibleStudyData['themes']
  onThemeClick: (t: string) => void
  selectedTheme: string | null
}) {
  return (
    <section className="rounded-md border border-[#E6E2D9] bg-white p-5 sm:p-6 space-y-4">
      <div className="pb-2.5 border-b border-[#E6E2D9]">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">주제 사전 연결</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {themes.map(t => (
          <button
            key={t.name}
            onClick={() => onThemeClick(t.name)}
            className={`text-[12px] font-medium px-3.5 py-1.5 rounded-md border transition-colors ${
              selectedTheme === t.name
                ? 'bg-[#2F483B] border-[#2F483B] text-white'
                : 'bg-[#FAF9F6] border-[#E6E2D9] text-[#161614] hover:border-[#2F483B] hover:text-[#2F483B]'
            }`}
          >
            {t.name}
            <span className="ml-1.5 text-[11px] opacity-65 tabular-nums">{t.connectedSermons}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

/* ─── Study Memo ─── */

function StudyMemoSection({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <section className="rounded-md border border-[#E6E2D9] bg-white p-5 sm:p-6 space-y-4">
      <div className="pb-2.5 border-b border-[#E6E2D9]">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">연구 메모</h3>
      </div>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="본문을 연구하면서 떠오른 통찰, 질문, 적용 아이디어를 기록하세요..."
        className="w-full min-h-[120px] text-[13.5px] text-[#161614] bg-[#FAF9F6] rounded-md p-4 border border-[#E6E2D9] outline-none resize-y focus:border-[#161614] transition-colors leading-relaxed placeholder:text-[#8C877E]"
      />
      <div className="flex justify-between items-center">
        <div className="flex gap-1.5">
          <span className="text-[11px] font-medium text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-2.5 py-1 rounded">통찰</span>
          <span className="text-[11px] font-medium text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-2.5 py-1 rounded">질문</span>
          <span className="text-[11px] font-medium text-[#57534E] bg-[#F4F1EA] border border-[#E6E2D9] px-2.5 py-1 rounded">적용</span>
        </div>
        <span className="text-[11.5px] text-[#8C877E] tabular-nums">{value.length}자</span>
      </div>
    </section>
  )
}

/* ─── Detail Panel ─── */

function DetailPanel({
  data, detailView, selectedWordId, selectedFallbackWord, lookupLoading,
  selectedEnglishWord, englishLookup, englishLookupLoading,
  selectedVerse, selectedTheme, onClose, wordLookup,
}: {
  data: BibleStudyData
  detailView: DetailView
  selectedWordId: string | null
  selectedFallbackWord: { word: string; clean: string; verse: number; version?: string } | null
  lookupLoading: boolean
  selectedEnglishWord: { word: string; clean: string; verse: number; version: string } | null
  englishLookup: Record<string, any>
  englishLookupLoading: boolean
  selectedVerse: number | null
  selectedTheme: string | null
  onClose: () => void
  wordLookup: Record<string, WordDetail>
}) {
  if (selectedFallbackWord) {
    return (
      <aside className="w-[380px] shrink-0 border-l border-[#E6E2D9] bg-white overflow-y-auto scrollbar-thin">
        <div className="p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E6E2D9]">
            <h3 className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">
              원어 단어 ({selectedFallbackWord.verse}절)
            </h3>
            <button onClick={onClose} className="text-[#8C877E] hover:text-[#161614] p-1.5 rounded-md hover:bg-[#FAF9F6] transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="space-y-4">
            <div className="text-center py-6 bg-[#FAF9F6] border border-[#E6E2D9] rounded-md">
              <p className="text-2xl font-greek text-[#161614]">{selectedFallbackWord.word}</p>
              <p className="text-sm text-[#57534E] mt-1">{selectedFallbackWord.clean}</p>
            </div>
            {lookupLoading ? (
              <div className="flex flex-col items-center py-6 space-y-3">
                <Loader2 className="w-7 h-7 text-[#2F483B] animate-spin" />
                <p className="text-xs text-[#57534E]">단어 풀이를 불러오는 중입니다...</p>
              </div>
            ) : (
              <div className="bg-[#FAF9F6] rounded-md p-4 border border-[#E6E2D9]">
                <p className="text-xs text-[#57534E] text-center">단어를 클릭하면 원어와 문맥 의미를 볼 수 있습니다.</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    )
  }

  if (selectedEnglishWord) {
    const cacheKey = `_englk_${selectedEnglishWord.verse}_${selectedEnglishWord.version}_${selectedEnglishWord.clean}`
    const wordData = englishLookup[cacheKey]
    if (englishLookupLoading && !wordData) {
      return (
        <aside className="w-[380px] shrink-0 border-l border-[#E6E2D9] bg-white overflow-y-auto scrollbar-thin">
          <div className="p-5">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E6E2D9]">
              <h3 className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">
                영어 단어 ({selectedEnglishWord.verse}절, {selectedEnglishWord.version})
              </h3>
              <button onClick={onClose} className="text-[#8C877E] hover:text-[#161614] p-1.5 rounded-md hover:bg-[#FAF9F6] transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex flex-col items-center py-10 space-y-3">
              <Loader2 className="w-7 h-7 text-[#2F483B] animate-spin" />
              <p className="text-xs text-[#57534E]">단어 풀이를 불러오는 중입니다...</p>
            </div>
          </div>
        </aside>
      )
    }
    if (wordData) {
      return (
        <aside className="w-[380px] shrink-0 border-l border-[#E6E2D9] bg-white overflow-y-auto scrollbar-thin">
          <div className="p-5">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E6E2D9]">
              <h3 className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">
                영어 단어 ({selectedEnglishWord.verse}절, {selectedEnglishWord.version})
              </h3>
              <button onClick={onClose} className="text-[#8C877E] hover:text-[#161614] p-1.5 rounded-md hover:bg-[#FAF9F6] transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div className="text-center py-4 bg-[#FAF9F6] border border-[#E6E2D9] rounded-md">
                <p className="text-2xl font-bold text-[#161614] font-serif">{wordData.word}</p>
                <p className="text-sm text-[#57534E] mt-1">{wordData.pronunciation}</p>
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <InfoBox label="품사" value={wordData.partOfSpeech} />
              </div>
              <SectionBox title="기본 의미" className="bg-[#FAF9F6] border border-[#E6E2D9]">
                {wordData.basicMeaning}
              </SectionBox>
              <SectionBox title="문맥상 의미" className="bg-[#F2F6F4] border border-[#CFE0D6]">
                {wordData.contextualMeaning}
              </SectionBox>
              <div className="bg-[#F4F1EA] rounded-md p-4 border border-[#E6E2D9]">
                <h4 className="text-[10.5px] font-semibold text-[#57534E] uppercase tracking-[0.1em] mb-1.5">쉽게 설명하면</h4>
                <p className="text-[13px] text-[#161614] leading-relaxed">{wordData.simpleExplanation}</p>
              </div>
              {wordData.sermonNote && (
                <SectionBox title="설교적 의미" className="bg-[#FAF9F6] border border-[#E6E2D9] border-l-2 border-l-[#2F483B]">
                  {wordData.sermonNote}
                </SectionBox>
              )}
            </div>
          </div>
        </aside>
      )
    }
  }

  return (
    <aside className="w-[380px] shrink-0 border-l border-[#E6E2D9] bg-white overflow-y-auto scrollbar-thin">
      {detailView === 'word' && selectedWordId && wordLookup[selectedWordId] && (
        <WordDetailView word={wordLookup[selectedWordId]} onClose={onClose} />
      )}
      {detailView === 'word' && selectedWordId && data.words[selectedWordId] && (
        <WordDetailView word={data.words[selectedWordId]} onClose={onClose} />
      )}
      {detailView === 'verse' && selectedVerse && (
        <CommentaryDetailView
          verse={selectedVerse}
          text={data.verses.find(v => v.verse === selectedVerse)?.korean || ''}
          commentaries={data.commentaries.filter(c => c.verse === selectedVerse)}
          onClose={onClose}
        />
      )}
      {detailView === 'theme' && selectedTheme && (
        <ThemeDetailView
          theme={data.themes.find(t => t.name === selectedTheme) || null}
          onClose={onClose}
        />
      )}
    </aside>
  )
}

function DetailHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E2D9]">
      <h3 className="text-[11px] font-semibold text-[#8C877E] uppercase tracking-[0.1em]">{title}</h3>
      <button onClick={onClose} className="text-[#8C877E] hover:text-[#161614] p-1.5 rounded-md hover:bg-[#FAF9F6] transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

function WordDetailView({ word, onClose }: { word: WordDetail; onClose: () => void }) {
  return (
    <div>
      <DetailHeader title="원어 단어 풀이" onClose={onClose} />
      <div className="p-5 space-y-4">
        <div className="text-center py-6 bg-[#FAF9F6] border border-[#E6E2D9] rounded-md">
          <p className="text-3xl font-greek text-[#161614]">{word.lemmaGreek}</p>
          <p className="text-xs text-[#57534E] font-medium mt-1.5">{word.transliteration || word.pronunciation}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <InfoBox label="Strong 번호" value={word.strong} />
          <InfoBox label="품사" value={word.partOfSpeech} />
          <InfoBox label="발음" value={word.pronunciation} />
          <InfoBox label="형태" value={word.morphology} />
        </div>
        <SectionBox title="기본 의미" className="bg-[#FAF9F6] border border-[#E6E2D9]">
          {word.basicMeaning}
        </SectionBox>
        <SectionBox title="문맥상 의미" className="bg-[#F2F6F4] border border-[#CFE0D6]">
          {word.contextualMeaning}
        </SectionBox>
        <div className="bg-[#F4F1EA] rounded-md p-4 border border-[#E6E2D9]">
          <h4 className="text-[10.5px] font-semibold text-[#57534E] uppercase tracking-[0.1em] mb-1.5">쉽게 설명하면</h4>
          <p className="text-[13px] text-[#161614] leading-relaxed">{word.simpleExplanation}</p>
        </div>
        {word.usage.length > 0 && (
          <div>
            <h4 className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em] mb-1.5">성경 용례</h4>
            <div className="space-y-1.5">
              {word.usage.map((u, i) => (
                <div key={i} className="text-xs text-[#57534E] bg-[#FAF9F6] rounded-md p-3 border border-[#E6E2D9]">
                  <span className="font-semibold text-[#161614]">{u.ref}: </span>
                  {u.text}
                </div>
              ))}
            </div>
          </div>
        )}
        {word.sermonNote && (
          <SectionBox title="설교 적용 노트" className="bg-[#F2F6F4] border border-[#CFE0D6]">
            {word.sermonNote}
          </SectionBox>
        )}
        {word.relatedWords.length > 0 && (
          <div>
            <h4 className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em] mb-1.5">관련 원어</h4>
            <div className="flex flex-wrap gap-1.5">
              {word.relatedWords.map(r => (
                <span key={r} className="text-[11px] px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E6E2D9] text-[#57534E] font-mono">{r}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function CommentaryDetailView({ verse, text, commentaries, onClose }: {
  verse: number
  text: string
  commentaries: CommentaryItem[]
  onClose: () => void
}) {
  const typeLabel: Record<string, string> = {
    exegetical: '본문 주석',
    theological: '신학',
    historical: '역사',
    pastoral: '목회',
  }
  const typeColor: Record<string, string> = {
    exegetical: 'bg-[#F2F6F4] text-[#2F483B] border-[#CFE0D6]',
    theological: 'bg-[#F6F4FA] text-[#625680] border-[#DFDAEB]',
    historical: 'bg-[#F4F1EA] text-[#57534E] border-[#E6E2D9]',
    pastoral: 'bg-[#FCF5F4] text-[#B44332] border-[#F2D2CD]',
  }

  return (
    <div>
      <DetailHeader title={`${verse}절 주석`} onClose={onClose} />
      <div className="p-5 space-y-4">
        <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-4">
          <p className="text-sm text-[#161614] leading-relaxed font-medium">{text}</p>
        </div>
        {commentaries.length > 0 ? (
          <div className="space-y-3">
            {commentaries.map((c, i) => (
              <div key={i} className="bg-white border border-[#E6E2D9] rounded-md p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-[#161614]">{c.author}</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${typeColor[c.type] || 'bg-[#FAF9F6] border-[#E6E2D9] text-[#57534E]'}`}>
                    {typeLabel[c.type] || c.type}
                  </span>
                </div>
                <p className="text-[13px] text-[#57534E] leading-relaxed">{c.text}</p>
                <p className="text-[11px] text-[#8C877E] mt-1.5 italic">— {c.source}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-[#8C877E] text-center py-8">
            이 절에 대한 주석이 없습니다.
          </div>
        )}
      </div>
    </div>
  )
}

function ThemeDetailView({ theme, onClose }: {
  theme: { name: string; description: string; connectedSermons: number } | null
  onClose: () => void
}) {
  const router = useRouter()
  if (!theme) return null
  return (
    <div>
      <DetailHeader title="주제 연결" onClose={onClose} />
      <div className="p-5 space-y-4">
        <div className="text-center py-4">
          <span className="inline-block px-5 py-1.5 rounded-md bg-[#F2F6F4] border border-[#CFE0D6] text-[#2F483B] text-sm font-semibold">
            {theme.name}
          </span>
        </div>
        <p className="text-sm text-[#57534E] leading-relaxed">{theme.description}</p>
        <div className="flex items-center justify-between text-xs text-[#57534E] bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-3">
          <span className="font-medium">연결된 설교</span>
          <span className="font-semibold text-[#161614] tabular-nums">{theme.connectedSermons}편</span>
        </div>
        <button
          onClick={() => router.push(`/advanced/projects?search=${encodeURIComponent(theme.name)}`)}
          className="w-full text-xs font-medium text-[#161614] border border-[#E6E2D9] bg-[#FAF9F6] rounded-md py-2.5 hover:bg-[#F4F1EA] transition-colors"
        >
          이 주제로 설교 검색 →
        </button>
      </div>
    </div>
  )
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#FAF9F6] border border-[#E6E2D9] rounded-md p-3">
      <div className="text-[10px] font-semibold text-[#8C877E] uppercase tracking-wider">{label}</div>
      <div className="text-[12.5px] font-medium text-[#161614] mt-0.5">{value}</div>
    </div>
  )
}

function SectionBox({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-md p-4 ${className || 'bg-[#FAF9F6] border border-[#E6E2D9]'}`}>
      <h4 className="text-[10.5px] font-semibold text-[#8C877E] uppercase tracking-[0.1em] mb-1.5">{title}</h4>
      <p className="text-[13px] text-[#161614] leading-relaxed">{children}</p>
    </div>
  )
}
