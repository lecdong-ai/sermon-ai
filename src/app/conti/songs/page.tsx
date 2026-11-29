'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Suspense } from 'react'
import type { ContiSong } from '@/types/conti'
import { ALL_SAMPLE_SONGS } from '@/lib/conti/samples'
import { loadMockSongList, saveMockSongList } from '@/lib/conti/mockStorage'
import SongLibrary from '@/components/conti/SongLibrary'
import SongUploadHub from '@/components/conti/SongUploadHub'
import SongEditModal from '@/components/conti/SongEditModal'
import { Loader2, Music, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

function SongsPageInner() {
  const router = useRouter()
  const [userSongs, setUserSongs] = useState<ContiSong[]>([])
  const [searchText, setSearchText] = useState('')
  const [sourceFilter, setSourceFilter] = useState<'all' | 'system' | 'user'>('all')
  const [showUpload, setShowUpload] = useState(false)
  const [editingSong, setEditingSong] = useState<ContiSong | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = loadMockSongList()
    // 시스템 곡 외에 사용자가 추가한 곡만 필터
    setUserSongs(stored.filter((s) => s.user_id !== null))
    setMounted(true)
  }, [])

  const handleSaved = useCallback((song: ContiSong) => {
    setUserSongs((prev) => {
      const next = [song, ...prev.filter((s) => s.id !== song.id)]
      // 전체 (시스템 포함) 목록을 mockStorage 에 저장
      const all = [...ALL_SAMPLE_SONGS.filter((s) => s.user_id === null), ...next]
      saveMockSongList(all)
      return next
    })
    setShowUpload(false)
  }, [])

  const handleUpdate = useCallback((updated: ContiSong) => {
    setUserSongs((prev) => {
      const next = prev.map((s) => (s.id === updated.id ? updated : s))
      const all = [...ALL_SAMPLE_SONGS.filter((s) => s.user_id === null), ...next]
      saveMockSongList(all)
      return next
    })
  }, [])

  const handleDelete = useCallback((id: string) => {
    setUserSongs((prev) => {
      const next = prev.filter((s) => s.id !== id)
      const all = [...ALL_SAMPLE_SONGS.filter((s) => s.user_id === null), ...next]
      saveMockSongList(all)
      return next
    })
    setEditingSong(null)
  }, [])

  if (!mounted) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center bg-[#FAF9F6]">
        <Loader2 className="w-6 h-6 text-[#2F483B] animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-[#FAF9F6] text-[#161614] overflow-hidden">
      <div className="relative z-10 flex flex-col min-w-0 bg-[#FAF9F6] overflow-hidden w-full h-full">
          {/* 헤더 */}
          <div className="px-6 py-5 border-b border-[#E6E2D9] bg-white">
            <div className="max-w-5xl mx-auto flex items-center gap-3">
              <Link
                href="/conti"
                className="p-1.5 rounded-lg hover:bg-[#F4F1EA] text-[#57534E] hover:text-[#161614] transition-colors"
                title="콘티로 돌아가기"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="font-editorial text-[22px] font-semibold text-[#161614] tracking-tight flex items-center gap-2">
                  <Music className="w-5 h-5 text-[#2F483B]" />
                  곡 라이브러리
                </h1>
                <p className="text-xs text-[#57534E] font-medium mt-0.5">
                  시스템 제공 {ALL_SAMPLE_SONGS.filter((s) => (s as any).is_system === true || s.user_id == null).length}곡 + 내가 추가한 {userSongs.length}곡
                </p>
              </div>
            </div>
          </div>

          {/* 본문 */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-6 pb-24">
            <div className="max-w-5xl mx-auto">
              <SongLibrary
                userSongs={userSongs}
                searchText={searchText}
                onSearchChange={setSearchText}
                sourceFilter={sourceFilter}
                onSourceFilterChange={setSourceFilter}
                onSelectSong={(song) => setEditingSong(song as ContiSong)}
                onAdd={() => setShowUpload(true)}
              />
            </div>
          </div>
        {/* 모달 */}
        {showUpload && (
          <SongUploadHub
            onClose={() => setShowUpload(false)}
            onSaved={handleSaved}
          />
        )}

        {editingSong && (
          <SongEditModal
            song={editingSong}
            onClose={() => setEditingSong(null)}
            onSave={handleUpdate}
            onDelete={() => handleDelete(editingSong.id)}
          />
        )}
      </div>
    </div>
  )
}

export default function SongsPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-[#050814]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    }>
      <SongsPageInner />
    </Suspense>
  )
}
