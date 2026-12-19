import { NextRequest, NextResponse } from 'next/server'
import { prisma, formatPrice } from '@/lib/db'
import { getAdminSession } from '@/lib/auth'
import { z } from 'zod'

const orderStatusSchema = z.object({
  status: z.enum(['NEW', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED']),
})

// GET /api/orders/:id - Obter um pedido
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const order = await prisma.order.findUnique({ where: { id: params.id } })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      ...order,
      subtotal: formatPrice(order.subtotal),
      deliveryFee: formatPrice(order.deliveryFee),
      total: formatPrice(order.total),
    })
  } catch (error) {
    console.error('Erro ao buscar pedido:', error)
    return NextResponse.json({ error: 'Erro ao buscar pedido' }, { status: 500 })
  }
}

// PATCH /api/orders/:id - Atualizar status do pedido (Admin)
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
    const validated = orderStatusSchema.parse(body)

    const order = await prisma.order.update({
      where: { id: params.id },
      data: { status: validated.status },
    })

    return NextResponse.json({
      ...order,
      subtotal: formatPrice(order.subtotal),
      deliveryFee: formatPrice(order.deliveryFee),
      total: formatPrice(order.total),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao atualizar pedido:', error)
    return NextResponse.json({ error: 'Erro ao atualizar pedido' }, { status: 500 })
  }
}

// DELETE /api/orders/:id - Excluir pedido (Admin)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    await prisma.order.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao excluir pedido:', error)
    return NextResponse.json({ error: 'Erro ao excluir pedido' }, { status: 500 })
  }
}
