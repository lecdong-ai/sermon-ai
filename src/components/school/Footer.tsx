import Link from 'next/link'
import { GraduationCap, Mail, Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#0F1629] text-[#F8F6F1] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <Link href="/school" className="inline-flex items-center gap-2.5 mb-4 group">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-[#F5B942]" />
              </div>
              <div>
                <span className="text-[15px] font-bold leading-tight block text-[#F8F6F1]">
                  Bunker 목양 · 교회학교
                </span>
                <span className="text-[10.5px] text-slate-400 font-medium block mt-0.5">
                  다음 세대 사역 워크스페이스
                </span>
              </div>
            </Link>
            <p className="text-[13px] text-slate-400 leading-relaxed break-keep">
              교회학교 교역자와 선생님이 아이들을 돌보는 일에 온전히 집중할 수 있도록 돕습니다.
            </p>
          </div>

          {/* 교회학교 도구 */}
          <div>
            <h4 className="text-[13px] font-bold text-[#F8F6F1] mb-3.5">교회학교 도구</h4>
            <ul className="space-y-2.5 text-[13px]">
              <li>
                <Link href="/school/notice-writer" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  공지문 작성기
                </Link>
              </li>
              <li>
                <Link href="/school/ppt-studio" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  PPT 스튜디오
                </Link>
              </li>
              <li>
                <Link href="/school/events/manage" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  행사 관리
                </Link>
              </li>
              <li>
                <Link href="/school/workspace" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  워크스페이스
                </Link>
              </li>
            </ul>
          </div>

          {/* Bunker 목양 */}
          <div>
            <h4 className="text-[13px] font-bold text-[#F8F6F1] mb-3.5">Bunker 목양</h4>
            <ul className="space-y-2.5 text-[13px]">
              <li>
                <Link href="/" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  Bunker 목양 홈
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  설교 대시보드
                </Link>
              </li>
              <li>
                <Link href="/advanced/bible" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  말씀 연구실
                </Link>
              </li>
              <li>
                <Link href="/conti" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  예배 콘티
                </Link>
              </li>
              <li>
                <Link href="/qt" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  매일 큐티
                </Link>
              </li>
            </ul>
          </div>

          {/* 지원 및 문의 */}
          <div>
            <h4 className="text-[13px] font-bold text-[#F8F6F1] mb-3.5">지원 및 안내</h4>
            <ul className="space-y-2.5 text-[13px]">
              <li>
                <Link href="/mypage" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  마이페이지
                </Link>
              </li>
              <li>
                <Link href="/school/pricing" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  스토어 · 무료 안내
                </Link>
              </li>
              <li>
                <Link href="/support" className="text-slate-400 hover:text-[#F5B942] transition-colors">
                  사역 후원 안내
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@churchschool.kr"
                  className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#F5B942] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>support@churchschool.kr</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[12px] text-slate-400">
            © {new Date().getFullYear()} Bunker 목양. All rights reserved.
          </p>
          <p className="text-[12px] text-slate-400 flex items-center gap-1.5 break-keep">
            Made with <Heart className="w-3.5 h-3.5 text-[#F5B942] fill-[#F5B942]" /> for 다음세대 사역
          </p>
        </div>
      </div>
    </footer>
  )
}
