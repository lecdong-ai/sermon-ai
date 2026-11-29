'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  HeartHandshake,
  CheckSquare,
  ShieldCheck,
  ShoppingBag,
  AlertTriangle,
  Check,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import { useChurchContext } from '@/lib/church/useChurchContext'

export default function ChurchLandingPage() {
  const { user } = useAuth()
  const { church, loading } = useChurchContext()
  const [previewTab, setPreviewTab] = useState<'attendance' | 'visitation' | 'dashboard'>('attendance')
  const [demoAttendance, setDemoAttendance] = useState<Record<string, boolean>>({
    '김은혜': true,
    '박요한': false,
    '이소망': true,
  })

  return (
    <div className="space-y-12 py-4 sm:py-8">
      {/* Minimal B2B Hero */}
      <section className="bg-white border border-[#E5E4DF] rounded-xl p-6 sm:p-10">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#F1F0EC] border border-[#E5E4DF] text-xs font-medium text-[#1E293B]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F172A]" />
            <span>개척교회 · 부서 · 기관 · 학생회 독립 워크스페이스</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] leading-snug">
            기존 명부 엑셀 그대로,
            <br />
            10초 만에 시작하는 출결·심방 실무 데스크
          </h1>

          <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl">
            개척교회 전체 교인 관리부터 주일학교 부서, 청년부, 학생회, 선교기관까지 독립된 DB로 바로 시작하세요.
            기존 엑셀 파일을 올려 열만 연결하면 원터치 출결 체크, 2주 연속 결석자 자동 감지,
            AI 심방 요약, 재업로드용 엑셀 내보내기까지 한 화면에서 처리합니다.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!loading && church ? (
              <Link
                href="/church/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors"
              >
                <span>{church.name} 대시보드 열기</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/church/onboarding"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-medium transition-colors"
                >
                  <span>워크스페이스 무료로 시작하기</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/church/onboarding?tab=join"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E4DF] bg-white hover:bg-[#F1F0EC] text-[#0F172A] text-sm font-medium transition-colors"
                >
                  <span>초대 코드로 합류하기</span>
                </Link>
              </>
            )}
            <Link
              href="/church/store"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] hover:bg-[#F1F0EC] text-[#1E293B] text-sm font-medium transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>사역자 비품·심방 선물 보기</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Workflows */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          href="/church/onboarding"
          className="group bg-white border border-[#E5E4DF] hover:border-[#0F172A] rounded-xl p-6 space-y-3 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-[#F1F0EC] border border-[#E5E4DF] flex items-center justify-center text-[#0F172A]">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F172A] transition-colors" />
          </div>
          <h2 className="text-base font-bold text-[#0F172A]">제로 세팅 엑셀 매핑</h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            기존 교적 프로그램의 교인명부.xlsx를 드래그 앤 드롭하고 이름·연락처·부서·속회/교구 열만 연결하면 즉시 세팅됩니다.
          </p>
        </Link>

        <Link
          href="/church/attendance"
          className="group bg-white border border-[#E5E4DF] hover:border-[#0F172A] rounded-xl p-6 space-y-3 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-[#F1F0EC] border border-[#E5E4DF] flex items-center justify-center text-[#0F172A]">
              <CheckSquare className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F172A] transition-colors" />
          </div>
          <h2 className="text-base font-bold text-[#0F172A]">원터치 출결 & 알림톡</h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            모바일에서 터치 한 번으로 출석을 체크하고, 2주 연속 결석 성도를 즉시 확인하며, 학부모 알림톡 발송 및 주간 엑셀 다운로드가 가능합니다.
          </p>
        </Link>

        <Link
          href="/church/visitation"
          className="group bg-white border border-[#E5E4DF] hover:border-[#0F172A] rounded-xl p-6 space-y-3 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-[#F1F0EC] border border-[#E5E4DF] flex items-center justify-center text-[#0F172A]">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F172A] transition-colors" />
          </div>
          <h2 className="text-base font-bold text-[#0F172A]">AI 심방 비서</h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            심방 직후 메모를 그대로 입력하면 핵심 요약, 기도제목, 후속 연락 예정일을 자동으로 구조화해 저장합니다.
          </p>
        </Link>
      </section>

      {/* Interactive Preview for Visitors (No Login Required) */}
      <section className="bg-white border border-[#E5E4DF] rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E4DF] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">Live Preview</p>
            <h2 className="text-lg font-bold text-[#0F172A] mt-0.5">로그인 없이 먼저 눌러보는 목양 데스크</h2>
          </div>
          <div className="flex items-center gap-1 bg-[#F7F7F5] p-1 rounded-lg border border-[#E5E4DF] w-fit">
            {(
              [
                { id: 'attendance', label: '원터치 출결' },
                { id: 'visitation', label: 'AI 심방 비서' },
                { id: 'dashboard', label: '목양 브리핑' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPreviewTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  previewTab === tab.id ? 'bg-[#0F172A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {previewTab === 'attendance' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>예시: 은혜샘교회 중고등부 학생회 · 고등1반</span>
              <button
                type="button"
                onClick={() => setDemoAttendance({ '김은혜': true, '박요한': true, '이소망': true })}
                className="px-2.5 py-1 rounded bg-[#F1F0EC] hover:bg-[#E5E4DF] text-[#0F172A] font-medium"
              >
                전원 출석 처리
              </button>
            </div>
            <div className="border border-[#E5E4DF] rounded-lg divide-y divide-[#E5E4DF]">
              {[
                { name: '김은혜', sub: '고등1반 · 학부모 연락처 등록됨', warn: false },
                { name: '박요한', sub: '고등1반 · 지난주 결석', warn: !demoAttendance['박요한'] },
                { name: '이소망', sub: '고등1반 · 새가족 2주차', warn: false },
              ].map((student) => {
                const present = demoAttendance[student.name]
                return (
                  <div key={student.name} className="p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0F172A]">{student.name}</span>
                        {student.warn && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            <AlertTriangle className="w-3 h-3" />
                            2주 연속 결석
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#64748B]">{student.sub}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDemoAttendance((p) => ({ ...p, [student.name]: true }))}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 border ${
                          present ? 'bg-[#0F172A] border-[#0F172A] text-white' : 'bg-[#F7F7F5] border-[#E5E4DF] text-[#475569]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        출석
                      </button>
                      <button
                        type="button"
                        onClick={() => setDemoAttendance((p) => ({ ...p, [student.name]: false }))}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 border ${
                          !present ? 'bg-rose-700 border-rose-700 text-white' : 'bg-[#F7F7F5] border-[#E5E4DF] text-[#475569]'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        결석
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {previewTab === 'visitation' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] space-y-2">
              <p className="text-xs font-semibold text-[#64748B]">입력한 심방 메모 원문</p>
              <p className="text-xs text-[#1E293B] leading-relaxed">
                &ldquo;어머님 무릎 수술 후 회복 중. 다음 주 목요일에 다시 안부 전화드리고, 가족 구원과 빠른 회복을 위해 함께 기도함.&rdquo;
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E4DF] space-y-2.5">
              <p className="text-xs font-semibold text-[#0F172A]">AI 자동 구조화 결과</p>
              <p className="text-xs text-[#334155]">
                <strong>핵심 요약:</strong> 무릎 수술 회복 심방 및 목요일 후속 안부 예정
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-[#E5E4DF] text-[#475569]">🙏 무릎 수술 빠른 회복</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-[#E5E4DF] text-[#475569]">🙏 가족 구원과 평안</span>
              </div>
              <p className="text-[11px] text-[#64748B]">후속 연락 예정일: 다음 주 목요일</p>
            </div>
          </div>
        )}

        {previewTab === 'dashboard' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/50 space-y-1">
              <p className="text-xs font-semibold text-amber-800">2주 연속 결석 경고</p>
              <p className="text-xl font-bold text-amber-900">2명</p>
              <p className="text-[11px] text-amber-800">이름 클릭 시 최근 출결·기도제목 즉시 확인</p>
            </div>
            <div className="p-4 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] space-y-1">
              <p className="text-xs font-semibold text-[#64748B]">이번 주 새가족 연락</p>
              <p className="text-xl font-bold text-[#0F172A]">3명</p>
              <p className="text-[11px] text-[#475569]">1~4주차 정착 단계 자동 표시</p>
            </div>
            <div className="p-4 rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] space-y-1">
              <p className="text-xs font-semibold text-[#64748B]">후속 심방 대기</p>
              <p className="text-xl font-bold text-[#0F172A]">4건</p>
              <p className="text-[11px] text-[#475569]">기도제목 모아 복사 & 엑셀 내보내기</p>
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E4DF]">
          <p className="text-xs text-[#64748B]">
            우리 교회·부서 데이터를 안전하게 격리 저장하려면 로그인 후 10초 만에 시작하세요.
          </p>
          <Link
            href={church ? '/church/dashboard' : '/church/onboarding'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium transition-colors"
          >
            <span>{church ? '내 워크스페이스로 이동' : user ? '워크스페이스 만들기' : '무료로 시작하기 (로그인/가입)'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 100% Free Ministry Commitment */}
      <section className="bg-white border border-[#E5E4DF] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#E5E4DF] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">모든 교회·부서·기관을 위한 100% 무료 사역 도구</h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              개척교회, 주일학교 부서, 청년부, 학생회, 선교기관까지 규모나 인원 제한 없이 모든 기능을 무료로 제공합니다.
            </p>
          </div>
          <span className="self-start sm:self-center text-xs font-semibold px-3 py-1 rounded-md bg-[#0F172A] text-white shrink-0">
            전 기능 무료 · 인원 무제한
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: '교인·학생 명부 무제한',
              desc: '30명, 200명 제한 없이 우리 교회와 부서 모든 성도 명부를 엑셀 매핑으로 한 번에 관리하세요.',
            },
            {
              title: '출결·심방·엑셀 내보내기 무료',
              desc: '원터치 출석 체크, 2주 연속 결석 감지, AI 심방 요약, 기존 ERP 재업로드용 엑셀 다운로드까지 모두 무료입니다.',
            },
            {
              title: '교회·부서·기관별 독립 DB 격리',
              desc: '각 워크스페이스의 명부와 심방 기록은 보안 정책(RLS)으로 완전히 분리되며, 초대 코드로 교사·팀원을 안전하게 합류시킬 수 있습니다.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-lg border border-[#E5E4DF] bg-[#F7F7F5] p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <CheckCircle2 className="w-4 h-4 text-[#0F172A] shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
