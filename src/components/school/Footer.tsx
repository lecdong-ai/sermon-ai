import Link from 'next/link'

const SCHOOL_LINKS = [
  { label: '공지문 작성기', href: '/school/notice-writer' },
  { label: 'PPT 스튜디오', href: '/school/ppt-studio' },
  { label: '행사 관리', href: '/school/events/manage' },
  { label: '설교 워크스페이스', href: '/school/workspace' },
  { label: '설교 프로젝트', href: '/school/projects' },
]

const BUNKER_LINKS = [
  { label: 'Bunker 목양 홈', href: '/' },
  { label: '설교 대시보드', href: '/dashboard' },
  { label: '말씀 연구실', href: '/advanced/bible' },
  { label: '예배 콘티', href: '/conti' },
  { label: '매일 큐티', href: '/qt' },
  { label: '세컨드 브레인', href: '/notion' },
]

const INFO_LINKS = [
  { label: '마이페이지', href: '/mypage' },
  { label: '스토어 · 무료 안내', href: '/school/pricing' },
  { label: '사역 후원 안내', href: '/support' },
  { label: '준비물 체크리스트', href: '/ready' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer
      aria-label="교회학교 하단 안내"
      className="bg-[#F4F1EA] border-t border-[#E6E2D9] text-[#57534E] break-keep"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Brand & Philosophy */}
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/school"
              className="inline-block rounded-sm focus-visible:outline-none"
            >
              <span className="font-editorial text-[19px] font-semibold tracking-[-0.02em] text-[#161614]">
                Bunker 교회학교
              </span>
            </Link>

            <p className="text-[14px] leading-relaxed max-w-sm text-[#57534E]">
              교회학교 교역자와 선생님이 아이들의 마음을 살피고 말씀을 전하는 본질에만
              온전히 머무르실 수 있도록 돕는 비영리 다음 세대 사역 도구입니다.
            </p>

            <div className="pt-1">
              <Link
                href="/school/pricing"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#161614] underline underline-offset-4 decoration-[#8C877E] hover:decoration-[#161614] transition-colors"
              >
                <span>사역 후원과 스토어 안내</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* 교회학교 도구 */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
              CHURCH SCHOOL
            </h3>
            <ul className="space-y-2.5">
              {SCHOOL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-[14px] text-[#57534E] hover:text-[#161614] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Bunker 목양 */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
              BUNKER MINISTRY
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {BUNKER_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-[14px] text-[#57534E] hover:text-[#161614] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 안내 및 문의 */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="text-[11.5px] font-medium tracking-[0.12em] uppercase text-[#8C877E]">
              INFORMATION
            </h3>
            <ul className="space-y-2.5">
              {INFO_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-[14px] text-[#57534E] hover:text-[#161614] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="mailto:support@churchschool.kr"
                  className="inline-block py-0.5 text-[13.5px] text-[#57534E] hover:text-[#161614] transition-colors break-all"
                >
                  support@churchschool.kr
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-6 border-t border-[#E6E2D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] text-[#8C877E]">
          <p>
            &copy; {year} Bunker 교회학교 · 다음 세대 사역을 위한 비영리 도구
          </p>
          <div className="flex items-center gap-5">
            <Link href="/terms" className="hover:text-[#161614] transition-colors">
              이용약관
            </Link>
            <Link href="/privacy" className="hover:text-[#161614] transition-colors">
              개인정보처리방침
            </Link>
            <Link href="/support" className="hover:text-[#161614] transition-colors">
              후원 안내
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
