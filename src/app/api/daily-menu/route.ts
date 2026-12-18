import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getAdminSession } from '@/lib/auth'
import { z } from 'zod'

const dailyMenuItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  section: z.enum(['bases', 'proteins', 'sides']),
  available: z.boolean(),
  sortOrder: z.number().default(0),
})

const dailyMenuSchema = z.object({
  bases: z.array(dailyMenuItemSchema),
  proteins: z.array(dailyMenuItemSchema),
  sides: z.array(dailyMenuItemSchema),
})

// GET /api/daily-menu - Obter cardápio do dia
export async function GET() {
  try {
    const items = await prisma.dailyMenuItem.findMany({
      orderBy: [{ section: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    })

    const grouped = {
      bases: items.filter(i => i.section === 'bases'),
      proteins: items.filter(i => i.section === 'proteins'),
      sides: items.filter(i => i.section === 'sides'),
    }

    return NextResponse.json(grouped)
  } catch (error) {
    console.error('Erro ao buscar cardápio do dia:', error)
    return NextResponse.json({ error: 'Erro ao buscar cardápio' }, { status: 500 })
  }
}

// PUT /api/daily-menu - Atualizar cardápio do dia completo (Admin)
export async function PUT(request: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validated = dailyMenuSchema.parse(body)

    // Usar transação para garantir consistência
    await prisma.$transaction(async (tx) => {
      // Deletar todos os itens existentes
      await tx.dailyMenuItem.deleteMany()

      // Criar novos itens
      const allItems = [
        ...validated.bases.map((item, index) => ({ ...item, sortOrder: index })),
        ...validated.proteins.map((item, index) => ({ ...item, sortOrder: index })),
        ...validated.sides.map((item, index) => ({ ...item, sortOrder: index })),
      ]

      await tx.dailyMenuItem.createMany({
        data: allItems,
      })
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao salvar cardápio do dia:', error)
    return NextResponse.json({ error: 'Erro ao salvar cardápio' }, { status: 500 })
  }
}

// POST /api/daily-menu - Adicionar item individual (Admin)
export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validated = dailyMenuItemSchema.parse(body)

    // Verificar se já existe item com mesmo nome na mesma seção
    const existing = await prisma.dailyMenuItem.findFirst({
      where: {
        name: validated.name,
        section: validated.section,
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'Já existe um item com esse nome nesta seção' }, { status: 400 })
    }

    // Obter próximo sortOrder
    const maxOrder = await prisma.dailyMenuItem.aggregate({
      where: { section: validated.section },
      _max: { sortOrder: true },
    })

    const item = await prisma.dailyMenuItem.create({
      data: {
        ...validated,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao adicionar item:', error)
    return NextResponse.json({ error: 'Erro ao adicionar item' }, { status: 500 })
  }
}

// DELETE /api/daily-menu - Limpar todo o cardápio (Admin)
export async function DELETE() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    await prisma.dailyMenuItem.deleteMany()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao limpar cardápio:', error)
    return NextResponse.json({ error: 'Erro ao limpar cardápio' }, { status: 500 })
  }
}