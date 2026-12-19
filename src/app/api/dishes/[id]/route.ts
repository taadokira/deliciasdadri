import { NextRequest, NextResponse } from 'next/server'
import { prisma, formatPrice } from '@/lib/db'
import { getAdminSession } from '@/lib/auth'
import { z } from 'zod'

const dishSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  description: z.string().min(1, 'Descrição é obrigatória').optional(),
  price: z.number().positive('Preço deve ser positivo').optional(),
  image: z.string().url().optional().or(z.literal('')).optional(),
  category: z.enum(['executivos', 'bebidas', 'sobremesas']).optional(),
  available: z.boolean().optional(),
})

// GET /api/dishes/:id - Obter um prato
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const dish = await prisma.dish.findUnique({ where: { id: params.id } })

    if (!dish) {
      return NextResponse.json({ error: 'Prato não encontrado' }, { status: 404 })
    }

    return NextResponse.json({ ...dish, price: formatPrice(dish.price) })
  } catch (error) {
    console.error('Erro ao buscar prato:', error)
    return NextResponse.json({ error: 'Erro ao buscar prato' }, { status: 500 })
  }
}

// PUT /api/dishes/:id - Atualizar prato completo (Admin)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validated = dishSchema.parse(body)

    const dish = await prisma.dish.update({
      where: { id: params.id },
      data: {
        ...(validated.name !== undefined && { name: validated.name }),
        ...(validated.description !== undefined && { description: validated.description }),
        ...(validated.price !== undefined && { price: validated.price }),
        ...(validated.image !== undefined && { image: validated.image || null }),
        ...(validated.category !== undefined && { category: validated.category }),
        ...(validated.available !== undefined && { available: validated.available }),
      },
    })

    return NextResponse.json({ ...dish, price: formatPrice(dish.price) })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao atualizar prato:', error)
    return NextResponse.json({ error: 'Erro ao atualizar prato' }, { status: 500 })
  }
}

// PATCH /api/dishes/:id - Atualização parcial (ex: disponibilidade) (Admin)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validated = dishSchema.partial().parse(body)

    const dish = await prisma.dish.update({
      where: { id: params.id },
      data: {
        ...(validated.name !== undefined && { name: validated.name }),
        ...(validated.description !== undefined && { description: validated.description }),
        ...(validated.price !== undefined && { price: validated.price }),
        ...(validated.image !== undefined && { image: validated.image || null }),
        ...(validated.category !== undefined && { category: validated.category }),
        ...(validated.available !== undefined && { available: validated.available }),
      },
    })

    return NextResponse.json({ ...dish, price: formatPrice(dish.price) })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao atualizar prato:', error)
    return NextResponse.json({ error: 'Erro ao atualizar prato' }, { status: 500 })
  }
}

// DELETE /api/dishes/:id - Excluir prato (Admin)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    await prisma.dish.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao excluir prato:', error)
    return NextResponse.json({ error: 'Erro ao excluir prato' }, { status: 500 })
  }
}
