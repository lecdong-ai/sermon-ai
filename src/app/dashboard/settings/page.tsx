'use client'

import { useApp } from '@/lib/dashboard/store'
import { SERMON_TYPES, AUDIENCES, SEASONS } from '@/lib/dashboard/constants'
import { useState } from 'react'

export default function SettingsPage() {
  const { state, dispatch, deleteSermon, deleteSeries } = useApp()
  const [resetting, setResetting] = useState<string | null>(null)

  const handleResetSermons = async () => {
    if (!confirm(`설교 ${state.sermons.length}개를 모두 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`)) return
    if (!confirm('최종 확인: 정말 모든 설교를 삭제하시겠습니까?')) return
    setResetting('sermons')
    for (const sermon of state.sermons) {
      await deleteSermon(sermon.id)
    }
    setResetting(null)
    alert('모든 설교가 삭제되었습니다.')
  }

  const handleResetSeries = () => {
    if (!confirm(`시리즈 ${state.series.length}개를 모두 삭제하시겠습니까?`)) return
    state.series.forEach((srs) => deleteSeries(srs.id))
    alert('모든 시리즈가 삭제되었습니다.')
  }

  const handleResetOptions = () => {
    if (!confirm('설교 유형, 회중, 설교자 옵션을 기본값으로 되돌리시겠습니까?')) return
    dispatch({
      type: 'SET_OPTIONS',
      payload: {
        sermonTypes: [...SERMON_TYPES],
        audiences: [...AUDIENCES],
        preachers: ['김은혜 목사'],
        seasons: [...SEASONS],
      },
    })
    alert('옵션이 기본값으로 초기화되었습니다.')
  }

  const handleResetAllData = async () => {
    if (!confirm('1차 경고: 정말로 내 모든 설교, 시리즈, 성경 한권강해, 큐티, 연구 자료를 삭제하시겠습니까?\n이 작업은 되돌릴 수 없으며 클라우드 DB에서 완전히 초기화됩니다.')) return
    if (!confirm('2차 최종 확인: 내 모든 데이터가 영구히 지워집니다. 진행하시겠습니까?')) return

    setResetting('all')
    try {
      const res = await fetch('/api/user/reset-all', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        localStorage.clear()
        alert('모든 설교 및 연구 자료가 깨끗하게 초기화되었습니다.')
        window.location.reload()
      } else {
        alert(`초기화 실패: ${data.error || '오류 발생'}`)
      }
    } catch (e: any) {
      alert(`초기화 중 에러가 발생했습니다: ${e?.message || '알 수 없는 에러'}`)
    } finally {
      setResetting(null)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-5 border-b border-[#E6E2D9]">
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C877E]">
          SETTINGS
        </p>
        <h2 className="font-editorial text-[1.5rem] sm:text-[1.75rem] font-medium tracking-[-0.02em] text-[#161614] mt-1">
          설정
        </h2>
        <p className="text-[13.5px] text-[#57534E] mt-1">
          클라우드 아카이브 현황 확인 및 데이터 초기화 옵션을 관리합니다.
        </p>
      </div>

      <div className="bg-white border border-[#E6E2D9] rounded-md p-6 sm:p-8 space-y-7">
        <div>
          <h3 className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#8C877E] mb-3">
            데이터 현황
          </h3>
          <div className="grid grid-cols-3 gap-3 text-[13.5px]">
            <div className="p-3.5 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
              <span className="text-[12px] text-[#8C877E] block">설교 수</span>
              <span className="font-editorial text-[18px] font-medium text-[#161614] tabular-nums">{state.sermons.length}개</span>
            </div>
            <div className="p-3.5 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
              <span className="text-[12px] text-[#8C877E] block">태그 수</span>
              <span className="font-editorial text-[18px] font-medium text-[#161614] tabular-nums">{state.themes.length}개</span>
            </div>
            <div className="p-3.5 rounded-md bg-[#FAF9F6] border border-[#E6E2D9]">
              <span className="text-[12px] text-[#8C877E] block">시리즈 수</span>
              <span className="font-editorial text-[18px] font-medium text-[#161614] tabular-nums">{state.series.length}개</span>
            </div>
          </div>
        </div>

        <div className="h-px bg-[#E6E2D9]" />

        <div>
          <h3 className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#8C877E]">
            데이터 초기화
          </h3>
          <p className="text-[13.5px] text-[#57534E] mt-1 mb-4">
            내 계정에 저장된 클라우드 DB 자료 및 로컬 데이터를 영구 초기화합니다.
          </p>
          <div className="space-y-3">
            {/* Master Reset */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-rose-50/70 rounded-md border border-rose-200">
              <div>
                <p className="text-[14px] font-semibold text-rose-900">
                  클라우드 DB &amp; 로컬 전체 초기화 (Master Reset)
                </p>
                <p className="text-[12.5px] text-rose-800/80 mt-0.5 leading-relaxed">
                  내 계정의 모든 설교, 시리즈, 성경 한권강해, 큐티, 연구 자료를 클라우드 DB에서 완전 삭제합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAllData}
                disabled={resetting === 'all'}
                className="px-4 py-2 text-[12.5px] font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                {resetting === 'all' ? '전체 초기화 중...' : '전체 자료 백지화'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#FAF9F6] rounded-md border border-[#E6E2D9]">
              <div>
                <p className="text-[14px] font-medium text-[#161614]">설교 전체 삭제</p>
                <p className="text-[12.5px] text-[#57534E] mt-0.5">{state.sermons.length}개의 설교가 삭제됩니다</p>
              </div>
              <button
                type="button"
                onClick={handleResetSermons}
                disabled={resetting === 'sermons' || state.sermons.length === 0}
                className="px-4 py-2 text-[12.5px] font-medium text-rose-700 bg-white border border-rose-200 rounded-md hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                {resetting === 'sermons' ? '삭제 중...' : '삭제'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#FAF9F6] rounded-md border border-[#E6E2D9]">
              <div>
                <p className="text-[14px] font-medium text-[#161614]">시리즈 전체 삭제</p>
                <p className="text-[12.5px] text-[#57534E] mt-0.5">{state.series.length}개의 시리즈가 삭제됩니다</p>
              </div>
              <button
                type="button"
                onClick={handleResetSeries}
                disabled={state.series.length === 0}
                className="px-4 py-2 text-[12.5px] font-medium text-rose-700 bg-white border border-rose-200 rounded-md hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                삭제
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#FAF9F6] rounded-md border border-[#E6E2D9]">
              <div>
                <p className="text-[14px] font-medium text-[#161614]">옵션 초기화</p>
                <p className="text-[12.5px] text-[#57534E] mt-0.5">설교 유형, 회중, 설교자 옵션이 기본값으로 돌아갑니다</p>
              </div>
              <button
                type="button"
                onClick={handleResetOptions}
                className="px-4 py-2 text-[12.5px] font-medium text-[#161614] bg-white border border-[#E6E2D9] rounded-md hover:bg-[#F4F1EA] transition-colors shrink-0"
              >
                초기화
              </button>
            </div>
          </div>
        </div>

        <div className="h-px bg-[#E6E2D9]" />

        <div>
          <h3 className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#8C877E]">앱 정보</h3>
          <div className="mt-2.5 space-y-1 text-[13.5px] text-[#57534E]">
            <p>버전: 1.0.0</p>
            <p>제작: Bunker 목양 (거창 전집사)</p>
          </div>
        </div>
      </div>
    </div>
  )
}
