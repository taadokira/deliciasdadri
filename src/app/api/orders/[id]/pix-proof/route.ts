import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// POST /api/orders/:id/pix-proof - Enviar comprovante de pagamento Pix (Cliente)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })
    }

    // Validar tipo de arquivo
    const validTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'application/pdf',
    ]
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipo de arquivo não permitido. Envie JPG, PNG, WEBP ou PDF.' },
        { status: 400 }
      )
    }

    // Limite de 5MB
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Arquivo muito grande. Máximo 5MB.' },
        { status: 400 }
      )
    }

    // Verificar se o pedido existe
    const order = await prisma.order.findUnique({
      where: { id: params.id },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    // Verificar se o pagamento é Pix
    if (order.paymentMethod !== 'pix') {
      return NextResponse.json(
        { error: 'Este pedido não foi pago via Pix' },
        { status: 400 }
      )
    }

    // Se já tem comprovante, não permite reenviar (exceto se admin rejeitou)
    if (order.pixProof && order.pixProof.length > 0) {
      return NextResponse.json(
        { error: 'Comprovante já enviado para este pedido' },
        { status: 400 }
      )
    }

    // Converter arquivo para base64 (data URL)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString('base64')
    const dataUrl = `data:${file.type};base64,${base64}`

    // Atualizar pedido com o comprovante
    await prisma.order.update({
      where: { id: params.id },
      data: { pixProof: dataUrl },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao enviar comprovante:', error)
    return NextResponse.json(
      { error: 'Erro ao enviar comprovante' },
      { status: 500 }
    )
  }
}

// GET /api/orders/:id/pix-proof - Verificar status do comprovante (Cliente/Admin)
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        orderNumber: true,
        paymentMethod: true,
        pixProof: true,
        status: true,
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      hasProof: !!order.pixProof,
      paymentMethod: order.paymentMethod,
      status: order.status,
    })
  } catch (error) {
    console.error('Erro ao verificar comprovante:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar comprovante' },
      { status: 500 }
    )
  }
}

// PATCH /api/orders/:id/pix-proof - Validar ou rejeitar comprovante (Admin)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { getAdminSession } = await import('@/lib/auth')
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { action } = body // 'approve' | 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: "Ação inválida. Use 'approve' ou 'reject'" },
        { status: 400 }
      )
    }

    const order = await prisma.order.findUnique({
      where: { id: params.id },
    })

    if (!order) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 })
    }

    if (!order.pixProof) {
      return NextResponse.json(
        { error: 'Nenhum comprovante enviado para este pedido' },
        { status: 400 }
      )
    }

    if (action === 'approve') {
      await prisma.order.update({
        where: { id: params.id },
        data: { status: 'PREPARING' },
      })
      return NextResponse.json({ success: true, status: 'PREPARING' })
    } else {
      // Rejeitar: limpar o comprovante para o cliente poder reenviar
      await prisma.order.update({
        where: { id: params.id },
        data: { pixProof: null },
      })
      return NextResponse.json({ success: true, status: order.status, message: 'Comprovante rejeitado. Cliente pode reenviar.' })
    }
  } catch (error) {
    console.error('Erro ao validar comprovante:', error)
    return NextResponse.json(
      { error: 'Erro ao validar comprovante' },
      { status: 500 }
    )
  }
}
