// Utilitários compartilhados

export function formatPrice(value: number | string | null | undefined): string {
  const num = typeof value === 'number' ? value : parseFloat(String(value || 0))
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(num)
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
  }
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
  }
  return phone
}

export function generateOrderNumber(): string {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `#${dateStr}${random}`
}

export function scrollToMenu() {
  const menu = document.getElementById('menu')
  if (menu) {
    menu.scrollIntoView({ behavior: 'smooth' })
  }
}

export function formatTime(hour: number, minute: number = 0): string {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

export function isWorkingDay(day: number, workingDays: number[]): boolean {
  return workingDays.includes(day)
}

export function isStoreOpenNow(settings: {
  openHour: number
  closeHourLunch: number
  openHourDinner: number
  closeHourDinner: number
  workingDays: number[]
}): boolean {
  const now = new Date()
  const day = now.getDay()
  const hour = now.getHours()
  const minute = now.getMinutes()
  const currentTime = hour * 60 + minute

  const isWorkingDay = settings.workingDays.includes(day)
  const isLunchTime = currentTime >= settings.openHour * 60 && currentTime < settings.closeHourLunch * 60
  const isDinnerTime = currentTime >= settings.openHourDinner * 60 && currentTime < settings.closeHourDinner * 60

  return isWorkingDay && (isLunchTime || isDinnerTime)
}

export function getWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function generateWhatsAppMessage(order: {
  orderNumber: string
  customerName: string
  customerPhone: string
  deliveryType: 'delivery' | 'pickup'
  address?: { street: string; neighborhood: string; city: string; reference: string }
  items: Array<{
    name: string
    price: number
    quantity: number
    isMarmita?: boolean
    marmitaData?: {
      size: string
      selections: { bases: string[]; proteins: string[]; sides: string[] }
      notes: string
    }
  }>
  paymentMethod: 'pix' | 'card' | 'cash'
  cardType?: 'credit' | 'debit'
  cashChange?: string
  subtotal: number
  deliveryFee: number
  total: number
}): string {
  const lines = [
    '🍽️ *NOVO PEDIDO - Delicias da Dri*',
    '',
    `📋 *Pedido:* ${order.orderNumber}`,
    `📅 *Data:* ${new Date().toLocaleString('pt-BR')}`,
    '',
    `👤 *Cliente:* ${order.customerName}`,
    `📱 *Telefone:* ${formatPhone(order.customerPhone)}`,
    '',
  ]

  if (order.deliveryType === 'delivery' && order.address) {
    lines.push('🚚 *ENTREGA*')
    lines.push(`📍 ${order.address.street}, ${order.address.neighborhood}, ${order.address.city}`)
    lines.push(`   Ref: ${order.address.reference}`)
    lines.push(`   Taxa: ${formatPrice(order.deliveryFee)}`)
  } else {
    lines.push('🏪 *RETIRADA NO LOCAL*')
    lines.push('   Taxa: Grátis')
  }
  lines.push('')

  lines.push('🍽️ *ITENS:*')
  order.items.forEach(item => {
    lines.push(`• ${item.name} x${item.quantity} - ${formatPrice(item.price * item.quantity)}`)
    if (item.isMarmita && item.marmitaData) {
      const m = item.marmitaData
      lines.push(`   Tamanho: ${m.size}`)
      if (m.selections.bases.length) lines.push(`   Base: ${m.selections.bases.join(', ')}`)
      if (m.selections.proteins.length) lines.push(`   Proteína: ${m.selections.proteins.join(', ')}`)
      if (m.selections.sides.length) lines.push(`   Guarn.: ${m.selections.sides.join(', ')}`)
      if (m.notes) lines.push(`   Obs: ${m.notes}`)
    }
  })
  lines.push('')

  const paymentLabels = {
    pix: 'Pix Online',
    card: `Cartão na entrega (${order.cardType === 'credit' ? 'Crédito' : 'Débito'})`,
    cash: `Dinheiro na entrega${order.cashChange ? ` - Troco para ${formatPrice(parseFloat(order.cashChange))}` : ''}`,
  }
  lines.push(`💳 *Pagamento:* ${paymentLabels[order.paymentMethod]}`)
  lines.push('')
  lines.push(`💰 *Subtotal:* ${formatPrice(order.subtotal)}`)
  lines.push(`🚚 *Taxa:* ${formatPrice(order.deliveryFee)}`)
  lines.push(`💵 *TOTAL:* ${formatPrice(order.total)}`)
  lines.push('')
  lines.push('---')
  lines.push('Obrigado pela preferência! ❤️')
  lines.push('Delicias da Dri - Almoço caseiro feito com carinho')

  return lines.join('\n')
}

// Debounce helper
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

// Classnames helper
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}