import { NextRequest, NextResponse } from 'next/server'
import { prisma, formatPrice } from '@/lib/db'
import { getAdminSession } from '@/lib/auth'
import { z } from 'zod'

const orderUpdateSchema = z.object({
  status: z.enum(['NEW', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED']).optional(),
  // Outros campos podem ser adicionados conforme necessário
})

// PATCH /api/orders/[id] - Atualizar status do pedido (Admin)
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
    const validated = orderUpdateSchema.parse(body)

    const order = await prisma.order.update({
      where: { id },
      data: validated,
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

// GET /api/orders/[id] - Obter pedido específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const order = await prisma.order.findUnique({
      where: { id },
    })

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

// DELETE /api/orders/[id] - Excluir pedido (Admin)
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

    await prisma.order.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao excluir pedido:', error)
    return NextResponse.json({ error: 'Erro ao excluir pedido' }, { status: 500 })
  }
}