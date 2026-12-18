import { NextRequest, NextResponse } from 'next/server'
import { prisma, formatPrice } from '@/lib/db'
import { getAdminSession } from '@/lib/auth'
import { z } from 'zod'

const dishSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  price: z.number().positive('Preço deve ser positivo'),
  image: z.string().url().optional().or(z.literal('')),
  category: z.enum(['executivos', 'bebidas', 'sobremesas']),
  available: z.boolean().default(true),
})

// GET /api/dishes - Listar todos os pratos
export async function GET() {
  try {
    const dishes = await prisma.dish.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    })

    return NextResponse.json(dishes.map(d => ({
      ...d,
      price: formatPrice(d.price),
    })))
  } catch (error) {
    console.error('Erro ao buscar pratos:', error)
    return NextResponse.json({ error: 'Erro ao buscar pratos' }, { status: 500 })
  }
}

// POST /api/dishes - Criar novo prato (Admin)
export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validated = dishSchema.parse(body)

    const dish = await prisma.dish.create({
      data: {
        ...validated,
        image: validated.image || null,
      },
    })

    return NextResponse.json({
      ...dish,
      price: formatPrice(dish.price),
    }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao criar prato:', error)
    return NextResponse.json({ error: 'Erro ao criar prato' }, { status: 500 })
  }
}