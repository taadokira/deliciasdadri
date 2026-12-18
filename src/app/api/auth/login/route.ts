import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyPassword, createAdminToken, setAdminCookie } from '@/lib/auth'
import { z } from 'zod'

const loginSchema = z.object({
  password: z.string().min(1, 'Senha é obrigatória'),
})

// POST /api/auth/login - Login do admin
export async function POST(request: NextRequest) {
  try {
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
      return NextResponse.json({ error: 'Senha incorreta' }, { status: 401 })
    }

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