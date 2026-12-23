import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PROTECTED_PATHS = ['/dashboard', '/transactions', '/insights', '/budgets', '/recap', '/report', '/settings']
const AUTH_PATHS = ['/login', '/register']

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // PENTING: pakai getUser(), bukan getSession(). getUser() validasi ulang
  // ke Supabase Auth server, getSession() cuma baca cookie tanpa validasi.
  const { data: { user } } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isProtected = PROTECTED_PATHS.some((p) => path.startsWith(p))
  const isAuthPath = AUTH_PATHS.some((p) => path.startsWith(p))

  // Redirect harus bawa cookie dari supabaseResponse. getUser() di atas
  // bisa aja baru refresh token; kalau cookie barunya gak ikut, browser
  // masih pegang refresh token lama yang udah dipake, dan user bisa
  // ke-logout sendiri di request berikutnya.
  const redirectTo = (pathname: string) => {
    const url = request.nextUrl.clone()
    url.pathname = pathname
    const res = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((cookie) => res.cookies.set(cookie))
    return res
  }

  // Server action (contohnya Keluar) waktu sesinya sudah habis juga dilewatkan,
  // alasannya sama kayak di bawah. Datanya tetap aman karena RLS.
  const serverAction =
    request.method === 'POST' && request.headers.has('next-action')

  if (!user && isProtected && !serverAction) {
    return redirectTo('/login')
  }

  // Kiriman form Masuk (POST) dilewatkan. Kalau ikut dialihkan, balasannya
  // bukan yang ditunggu React dan halamannya jadi error.
  if (user && isAuthPath && request.method === 'GET') {
    return redirectTo('/dashboard')
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
