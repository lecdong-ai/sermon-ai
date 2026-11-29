import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const publicRoutes = [
  '/',
  '/login',
  '/auth/callback',
  '/auth/reset-password',
  '/about',
  '/intro',
  '/preview',
  '/templates',
  '/diary',
  '/support',
  '/terms',
  '/privacy',
  '/school',
  '/school/pricing',
  '/school/mypage',
  '/conti',
  '/conti/songs',
  '/church',
  '/church/store',
  '/shop',
  '/notion',
  '/ready',
]
const publicPrefixes = ['/api/auth', '/school/api/events', '/api/qt-suggest', '/notion', '/admin-planner', '/fonts', '/api/admin/planner']
const publicPatterns = [
  /^\/school\/events\/[^/]+$/,
  /^\/school\/events\/[^/]+\/complete$/,
  /^\/school\/events\/[^/]+\/checkin$/,
  /^\/qt(?:\/(?!admin).*)?$/,
  /^\/notion(?:\/.*)?$/,
  /^\/admin-planner(?:\/.*)?$/,
]

const hasSupabaseConfig = !!(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

function generateNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 16; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

function buildCsp(nonce: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'unsafe-inline' https://t1.kakaocdn.net`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob: data: https://*.kakaocdn.net`,
    `font-src 'self'`,
    `connect-src 'self' ${supabaseUrl} https://api.openai.com https://api.tosspayments.com`,
    `frame-src 'none'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
  ].join('; ')
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isPublic = publicRoutes.includes(pathname) ||
    publicPrefixes.some((prefix) => pathname.startsWith(prefix)) ||
    publicPatterns.some((pattern) => pattern.test(pathname))

  const response = NextResponse.next({ request })

  if (!hasSupabaseConfig) {
    if (!isPublic) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }
    return response
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, {
              ...options,
              sameSite: 'lax',
              secure: process.env.NODE_ENV === 'production',
            }),
          )
        },
      },
    },
  )

  await supabase.auth.getSession()
  const { data: { user } } = await supabase.auth.getUser()

  if (!isPublic && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  if (pathname === '/login' && user) {
    const url = request.nextUrl.clone()
    const redirectTo = url.searchParams.get('redirect') || '/'
    url.pathname = redirectTo
    url.searchParams.delete('redirect')
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|admin-planner|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|otf|mjs|js|css)$).*)'],
}
