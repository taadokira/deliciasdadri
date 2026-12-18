import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const confirmSchema = z.object({
  orderNumber: z.string(),
  whatsappMessage: z.string(),
})

// POST /api/checkout/confirm - Confirmar e enviar WhatsApp
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderNumber, whatsappMessage } = confirmSchema.parse(body)

    const order = await prisma.order.findUnique({
      where: { orderNumber },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    // Atualizar status para confirmado
    await prisma.order.update({
      where: { orderNumber },
      data: { status: 'NEW' }, // Já é NEW por padrão
    })

    // Aqui você integraria com WhatsApp Business API
    // Por enquanto, retornamos a mensagem para o frontend abrir
    
    return NextResponse.json({ 
      success: true, 
      whatsappUrl: `https://wa.me/${process.env.WHATSAPP_NUMBER || '5583921506983'}?text=${encodeURIComponent(whatsappMessage)}`
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao confirmar pedido:', error)
    return NextResponse.json({ error: 'Erro ao confirmar pedido' }, { status: 500 })
  }
}