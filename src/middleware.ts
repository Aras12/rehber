import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()
  const path = request.nextUrl.pathname

  // Admin sayfalarını koru
  if (path.startsWith('/admin') && !path.startsWith('/admin/giris')) {
    if (!session) {
      return NextResponse.redirect(new URL('/admin/giris', request.url))
    }
    // Admin rolü kontrol
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()
    
    if (profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // Admin giriş - zaten giriş yapmışsa yönlendir
  if (path === '/admin/giris' && session) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  // Müşteri paneli koru
  if (path.startsWith('/hesabim')) {
    if (!session) {
      return NextResponse.redirect(new URL('/giris', request.url))
    }
  }

  // Firma paneli koru
  if (path.startsWith('/firma') && !path.startsWith('/firma/')) {
    // /firma route'u panel, /firma/slug detay sayfası
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/hesabim/:path*'],
}
