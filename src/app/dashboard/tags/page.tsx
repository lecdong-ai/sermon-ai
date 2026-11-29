'use client'

import { useState, useMemo } from 'react'
import { useApp } from '@/lib/dashboard/store'
import { Theme } from '@/lib/dashboard/types'

export default function TagsPage() {
  const { state, dispatch } = useApp()
  const { themes, sermons } = state

  const [newTagName, setNewTagName] = useState('')
  const [newTagCategory, setNewTagCategory] = useState<Theme['category']>('major')
  const [editingTag, setEditingTag] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const categorized = useMemo(() => {
    return {
      major: themes.filter((t) => t.category === 'major'),
      situation: themes.filter((t) => t.category === 'situation'),
      emotion: themes.filter((t) => t.category === 'emotion'),
    }
  }, [themes])

  const getTagUsage = (tagId: string) =>
    sermons.filter((s) => s.themeIds.includes(tagId)).length

  const handleAdd = () => {
    if (!newTagName.trim()) return
    const exists = themes.find(
      (t) => t.name === newTagName.trim() && t.category === newTagCategory
    )
    if (exists) {
      alert('이미 존재하는 태그입니다.')
      return
    }
    const newTag: Theme = {
      id: `custom-${Date.now()}`,
      name: newTagName.trim(),
      category: newTagCategory,
      description: '',
    }
    dispatch({ type: 'ADD_THEME', payload: newTag })
    setNewTagName('')
  }

  const handleDelete = (id: string) => {
    if (confirm('이 태그를 삭제하시겠습니까?')) {
      dispatch({ type: 'DELETE_THEME', payload: id })
    }
  }

  const handleEdit = (id: string) => {
    if (!editName.trim()) return
    const theme = themes.find((t) => t.id === id)
    if (theme) {
      dispatch({
        type: 'UPDATE_THEME',
        payload: { ...theme, name: editName.trim() },
      })
    }
    setEditingTag(null)
    setEditName('')
  }

  const renderTagGroup = (title: string, tags: Theme[], toneClass: string) => (
    <section className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-6">
      <h3 className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#8C877E] pb-3 mb-4 border-b border-[#E6E2D9]">
        {title}
      </h3>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <div key={tag.id} className="group relative">
            {editingTag === tag.id ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="text-[12.5px] border border-[#161614] bg-white text-[#161614] rounded-md px-2.5 py-1 w-28 focus:outline-none"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleEdit(tag.id)
                    if (e.key === 'Escape') setEditingTag(null)
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleEdit(tag.id)}
                  className="text-[12px] font-medium text-[#2F483B] hover:underline px-1.5"
                >
                  저장
                </button>
              </div>
            ) : (
              <span
                className={`text-[12.5px] px-3 py-1.5 rounded-md border inline-flex items-center gap-1.5 font-medium ${toneClass}`}
              >
                <span>{tag.name}</span>
                <span className="text-[11px] opacity-70 tabular-nums">({getTagUsage(tag.id)})</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditingTag(tag.id)
                    setEditName(tag.name)
                  }}
                  aria-label={`${tag.name} 수정`}
                  className="opacity-60 sm:opacity-0 sm:group-hover:opacity-70 hover:!opacity-100 text-[11px] ml-0.5"
                >
                  ✎
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(tag.id)
                  }}
                  aria-label={`${tag.name} 삭제`}
                  className="opacity-60 sm:opacity-0 sm:group-hover:opacity-70 hover:!opacity-100 text-[12px]"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        ))}
        {tags.length === 0 && (
          <p className="text-[13px] text-[#8C877E]">등록된 태그가 없습니다</p>
        )}
      </div>
    </section>
  )

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="pb-5 border-b border-[#E6E2D9]">
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
          TAXONOMY
        </p>
        <h2 className="font-editorial text-[1.5rem] sm:text-[1.75rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
          태그 관리
        </h2>
        <p className="text-[13.5px] text-[#57534E] mt-1">
          설교를 대주제, 목회 상황, 정서별로 분류하는 태그를 관리합니다.
        </p>
      </div>

      <section className="bg-white border border-[#E6E2D9] rounded-md p-5 sm:p-6">
        <h3 className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-3">
          새 태그 추가
        </h3>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="태그 이름"
            className="px-3.5 py-2 text-[13.5px] border border-[#E6E2D9] bg-[#FAF9F6] text-[#161614] placeholder:text-[#8C877E] rounded-md focus:outline-none focus:bg-white focus:border-[#161614] flex-1 min-w-[180px] max-w-xs"
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <select
            value={newTagCategory}
            onChange={(e) => setNewTagCategory(e.target.value as Theme['category'])}
            className="px-3 py-2 text-[13.5px] border border-[#E6E2D9] bg-white text-[#161614] rounded-md focus:outline-none focus:border-[#161614]"
          >
            <option value="major">대주제</option>
            <option value="situation">상황</option>
            <option value="emotion">정서</option>
          </select>
          <button
            type="button"
            onClick={handleAdd}
            className="text-[13.5px] bg-[#161614] hover:bg-[#2C2C28] text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            추가
          </button>
        </div>
      </section>

      {renderTagGroup('대주제 태그', categorized.major, 'bg-[#F4F1EA] text-[#161614] border-[#E6E2D9]')}
      {renderTagGroup('상황 태그', categorized.situation, 'bg-[#2F483B]/10 text-[#2F483B] border-[#2F483B]/20')}
      {renderTagGroup('정서 태그', categorized.emotion, 'bg-[#FAF9F6] text-[#57534E] border-[#E6E2D9]')}

      <p className="text-[12px] text-[#8C877E] tabular-nums">
        총 {themes.length}개의 태그 · 괄호 안 숫자는 사용 횟수
      </p>
    </div>
  )
}
