import { NextResponse, type NextRequest } from 'next/server'
import { verifyTokenEdge, getSessionCookieNameEdge } from '@/lib/auth-edge'

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone()
  const protectedPaths = ['/dashboard', '/events', '/gift-ai']
  const authPaths = ['/auth/login', '/auth/signup']

  const isProtected = protectedPaths.some((p) => url.pathname.startsWith(p))
  const isAuthPage = authPaths.some((p) => url.pathname.startsWith(p))

  const token = request.cookies.get(getSessionCookieNameEdge())?.value
  const user = token ? verifyTokenEdge(token) : null

  if (!user && isProtected) {
    url.pathname = '/auth/login'
    return NextResponse.redirect(url)
  }

  if (user && isAuthPage) {
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
