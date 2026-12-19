import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyPassword, createAdminToken, setAdminCookie } from '@/lib/auth'
import { z } from 'zod'

// Rate limiting simples em memória (para produção usar Redis/Upstash)
const loginAttempts = new Map<string, { count: number; firstAttempt: number }>()
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutos
const RATE_LIMIT_MAX = 5 // máximo 5 tentativas por janela

function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now()
  const record = loginAttempts.get(ip)

  if (!record) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now })
    return { allowed: true }
  }

  // Reset se a janela expirou
  if (now - record.firstAttempt > RATE_LIMIT_WINDOW) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now })
    return { allowed: true }
  }

  if (record.count >= RATE_LIMIT_MAX) {
    const retryAfter = Math.ceil((RATE_LIMIT_WINDOW - (now - record.firstAttempt)) / 1000)
    return { allowed: false, retryAfter }
  }

  record.count++
  return { allowed: true }
}

const loginSchema = z.object({
  password: z.string().min(1, 'Senha é obrigatória'),
})

// POST /api/auth/login - Login do admin
export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    const rateLimit = checkRateLimit(ip)

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: `Muitas tentativas. Tente novamente em ${rateLimit.retryAfter} segundos.` },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { password } = loginSchema.parse(body)

    const settings = await prisma.settings.findUnique({
      where: { id: 'singleton' },
    })

    if (!settings) {
      return NextResponse.json({ error: 'Configurações não encontradas' }, { status: 500 })
    }

    const isValid = await verifyPassword(password, settings.adminPasswordHash)

    if (!isValid) {
      // Registrar tentativa falha para rate limiting
      const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
      const record = loginAttempts.get(clientIp)
      if (record) {
        record.count++
      }
      return NextResponse.json({ error: 'Senha incorreta' }, { status: 401 })
    }

    // Limpar tentativas após login bem-sucedido
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
    loginAttempts.delete(clientIp)

    const token = await createAdminToken()
    await setAdminCookie(token)

    return NextResponse.json({ success: true, token })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro no login:', error)
    return NextResponse.json({ error: 'Erro ao fazer login' }, { status: 500 })
  }
}

// POST /api/auth/logout - Logout do admin
export async function DELETE() {
  try {
    const { clearAdminCookie } = await import('@/lib/auth')
    await clearAdminCookie()
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro no logout:', error)
    return NextResponse.json({ error: 'Erro ao fazer logout' }, { status: 500 })
  }
}

// GET /api/auth/me - Verificar sessão atual
export async function GET() {
  try {
    const { getAdminSession } = await import('@/lib/auth')
    const session = await getAdminSession()
    
    if (!session) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    return NextResponse.json({ authenticated: true, session })
  } catch (error) {
    console.error('Erro ao verificar sessão:', error)
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
}