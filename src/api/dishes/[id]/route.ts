import { NextRequest, NextResponse } from 'next/server'
import { prisma, formatPrice } from '@/lib/db'
import { getAdminSession } from '@/lib/auth'
import { z } from 'zod'

const dishUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  image: z.string().url().optional().or(z.literal('')).optional(),
  category: z.enum(['executivos', 'bebidas', 'sobremesas']).optional(),
  available: z.boolean().optional(),
})

// PUT /api/dishes/[id] - Atualizar prato (Admin)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const validated = dishUpdateSchema.parse(body)

    const dish = await prisma.dish.update({
      where: { id },
      data: {
        ...validated,
        image: validated.image === '' ? null : validated.image,
      },
    })

    return NextResponse.json({
      ...dish,
      price: formatPrice(dish.price),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao atualizar prato:', error)
    return NextResponse.json({ error: 'Erro ao atualizar prato' }, { status: 500 })
  }
}

// PATCH /api/dishes/[id] - Atualização parcial (ex: disponibilidade)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const validated = dishUpdateSchema.parse(body)

    const dish = await prisma.dish.update({
      where: { id },
      data: validated,
    })

    return NextResponse.json({
      ...dish,
      price: formatPrice(dish.price),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao atualizar prato:', error)
    return NextResponse.json({ error: 'Erro ao atualizar prato' }, { status: 500 })
  }
}

// DELETE /api/dishes/[id] - Excluir prato (Admin)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params

    await prisma.dish.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao excluir prato:', error)
    return NextResponse.json({ error: 'Erro ao excluir prato' }, { status: 500 })
  }
}