import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getAdminSession } from '@/lib/auth'
import { hashPassword } from '@/lib/auth'
import { z } from 'zod'

const settingsSchema = z.object({
  whatsappNumber: z.string().min(10).optional(),
  pixKey: z.string().min(1).optional(),
  deliveryFee: z.number().min(0).optional(),
  freeDeliveryMin: z.number().min(0).optional(),
  storeOpen: z.boolean().optional(),
  openHour: z.number().int().min(0).max(23).optional(),
  closeHourLunch: z.number().int().min(0).max(23).optional(),
  openHourDinner: z.number().int().min(0).max(23).optional(),
  closeHourDinner: z.number().int().min(0).max(23).optional(),
  workingDays: z.array(z.number().int().min(0).max(6)).optional(),
})

// GET /api/settings - Obter configurações
export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({
      where: { id: 'singleton' },
    })

    if (!settings) {
      // Criar configurações padrão
      settings = await prisma.settings.create({
        data: {
          id: 'singleton',
          whatsappNumber: '5583921506983',
          pixKey: '70886719488',
          deliveryFee: 5.00,
          freeDeliveryMin: 50.00,
          adminPasswordHash: await hashPassword('admin123'),
          storeOpen: true,
          openHour: 11,
          closeHourLunch: 15,
          openHourDinner: 18,
          closeHourDinner: 22,
          workingDays: [0, 1, 2, 4, 5, 6],
        },
      })
    }

    // Não retornar o hash da senha
    const { adminPasswordHash, ...safeSettings } = settings

    return NextResponse.json(safeSettings)
  } catch (error) {
    console.error('Erro ao buscar configurações:', error)
    return NextResponse.json({ error: 'Erro ao buscar configurações' }, { status: 500 })
  }
}

// PUT /api/settings - Atualizar configurações (Admin)
export async function PUT(request: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validated = settingsSchema.parse(body)

    const settings = await prisma.settings.upsert({
      where: { id: 'singleton' },
      create: {
        id: 'singleton',
        whatsappNumber: validated.whatsappNumber ?? '5583921506983',
        pixKey: validated.pixKey ?? '70886719488',
        deliveryFee: validated.deliveryFee ?? 5.00,
        freeDeliveryMin: validated.freeDeliveryMin ?? 50.00,
        adminPasswordHash: await hashPassword('admin123'),
        storeOpen: validated.storeOpen ?? true,
        openHour: validated.openHour ?? 11,
        closeHourLunch: validated.closeHourLunch ?? 15,
        openHourDinner: validated.openHourDinner ?? 18,
        closeHourDinner: validated.closeHourDinner ?? 22,
        workingDays: validated.workingDays ?? [0, 1, 2, 4, 5, 6],
      },
      update: validated,
    })

    const { adminPasswordHash, ...safeSettings } = settings
    return NextResponse.json(safeSettings)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao atualizar configurações:', error)
    return NextResponse.json({ error: 'Erro ao atualizar configurações' }, { status: 500 })
  }
}

// PATCH /api/settings/password - Alterar senha do admin (Admin)
export async function PATCH(request: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { password } = body

    if (!password || password.length < 6) {
      return NextResponse.json({ error: 'Senha deve ter pelo menos 6 caracteres' }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    await prisma.settings.update({
      where: { id: 'singleton' },
      data: { adminPasswordHash: hashedPassword },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao alterar senha:', error)
    return NextResponse.json({ error: 'Erro ao alterar senha' }, { status: 500 })
  }
}