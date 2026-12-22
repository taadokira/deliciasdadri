import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Rotas que exigem autenticação de admin (API)
const ADMIN_API_PREFIXES = ['/api/dishes', '/api/daily-menu', '/api/settings', '/api/orders']

// Rotas públicas de auth que não exigem sessão
const AUTH_PUBLIC_ROUTES = ['/api/auth/login', '/api/auth/logout', '/api/auth/me']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protege rotas da API admin (menos auth pública)
  if (ADMIN_API_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const token = request.cookies.get('admin_token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*'],
}
