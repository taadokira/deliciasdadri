import { PrismaClient } from '@prisma/client'

// Singleton Prisma Client para evitar múltiplas conexões em desenvolvimento
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Helper para converter Decimal para number
export function decimalToNumber(d: unknown): number {
  if (d === null || d === undefined) return 0
  if (typeof d === 'number') return d
  if (typeof d === 'string') return parseFloat(d)
  if (typeof d === 'object' && 'toString' in d) return parseFloat(d.toString())
  return 0
}

// Helper para formatar preço
export function formatPrice(value: unknown): string {
  const num = decimalToNumber(value)
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(num)
}

// Gerar número do pedido
export function generateOrderNumber(): string {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `#${dateStr}${random}`
}