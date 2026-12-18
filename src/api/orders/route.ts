import { NextRequest, NextResponse } from 'next/server'
import { prisma, formatPrice, generateOrderNumber } from '@/lib/db'
import { z } from 'zod'

const orderItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().positive(),
  image: z.string().nullable().optional(),
  category: z.string(),
  isMarmita: z.boolean().optional(),
  marmitaData: z.object({
    size: z.enum(['P', 'M', 'G']),
    selections: z.object({
      bases: z.array(z.string()),
      proteins: z.array(z.string()),
      sides: z.array(z.string()),
    }),
    notes: z.string().optional(),
  }).optional(),
})

const orderSchema = z.object({
  // orderNumber gerado automaticamente
  customerName: z.string().min(1, 'Nome é obrigatório'),
  customerPhone: z.string().min(1, 'Telefone é obrigatório'),
  items: z.array(orderItemSchema).min(1, 'Pelo menos um item é obrigatório'),
  deliveryType: z.enum(['delivery', 'pickup']),
  address: z.object({
    street: z.string().min(1),
    neighborhood: z.string().min(1),
    city: z.string().min(1),
    reference: z.string().min(1),
  }).optional(),
  paymentMethod: z.enum(['pix', 'card', 'cash']),
  cardType: z.enum(['credit', 'debit']).optional(),
  cashChange: z.string().optional(),
  notes: z.string().optional(),
  pixProof: z.string().optional(), // Base64 ou URL
  subtotal: z.number().positive(),
  deliveryFee: z.number().min(0),
  total: z.number().positive(),
})

// GET /api/orders - Listar pedidos (Admin)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where = status ? { status } : {}

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.order.count({ where }),
    })

    return NextResponse.json({
      orders: orders.map(o => ({
        ...o,
        subtotal: formatPrice(o.subtotal),
        deliveryFee: formatPrice(o.deliveryFee),
        total: formatPrice(o.total),
      })),
      total,
    })
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error)
    return NextResponse.json({ error: 'Erro ao buscar pedidos' }, { status: 500 })
  }
}

// POST /api/orders - Criar novo pedido (Cliente)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = orderSchema.parse(body)

    const orderNumber = generateOrderNumber()

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName: validated.customerName,
        customerPhone: validated.customerPhone,
        items: validated.items as any,
        deliveryType: validated.deliveryType,
        address: validated.address as any,
        paymentMethod: validated.paymentMethod,
        cardType: validated.cardType,
        cashChange: validated.cashChange,
        notes: validated.notes,
        pixProof: validated.pixProof,
        subtotal: validated.subtotal,
        deliveryFee: validated.deliveryFee,
        total: validated.total,
        status: 'NEW',
      },
    })

    // Aqui você poderia integrar com WhatsApp Business API
    // ou enviar notificação para o admin

    return NextResponse.json({
      ...order,
      subtotal: formatPrice(order.subtotal),
      deliveryFee: formatPrice(order.deliveryFee),
      total: formatPrice(order.total),
    }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Erro ao criar pedido:', error)
    return NextResponse.json({ error: 'Erro ao processar pedido' }, { status: 500 })
  }
}