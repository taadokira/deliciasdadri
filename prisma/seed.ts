import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/auth'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  // =============================================
  // CONFIGURAÇÕES INICIAIS
  // =============================================
  console.log('⚙️  Criando configurações...')
  
  const adminPasswordHash = await hashPassword('admin123') // ALTERE EM PRODUÇÃO!
  
  await prisma.settings.upsert({
    where: { id: 'singleton' },
    create: {
      id: 'singleton',
      whatsappNumber: '5583921506983',
      pixKey: '70886719488',
      deliveryFee: 5.00,
      freeDeliveryMin: 50.00,
      adminPasswordHash,
      storeOpen: true,
      openHour: 10,
      closeHourLunch: 16,
      openHourDinner: 0,
      closeHourDinner: 0,
      workingDays: [0, 1, 3, 4, 5, 6], // Todos os dias menos Terça-feira (dia 2)
    },
    update: {},
  })

  // =============================================
  // PRATOS INICIAIS
  // =============================================
  console.log('🍽️  Criando pratos...')

  const dishes = [
    // Pratos Executivos
    {
      name: 'Parmegiana de Carne',
      description: 'Acompanha arroz, feijão/fritas e salada',
      price: 28.90,
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
      category: 'executivos' as const,
      available: true,
    },
    {
      name: 'Parmegiana de Frango',
      description: 'Acompanha arroz, feijão/fritas e salada',
      price: 26.90,
      image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&h=300&fit=crop',
      category: 'executivos' as const,
      available: true,
    },
    {
      name: 'Strogonoff de Frango',
      description: 'Acompanha arroz e batata palha',
      price: 25.90,
      image: 'https://images.unsplash.com/photo-1597797817891-6a0f3b6e8e4f?w=400&h=300&fit=crop',
      category: 'executivos' as const,
      available: true,
    },
    // Bebidas
    {
      name: 'Refrigerante Lata (350ml)',
      description: 'Coca-Cola, Guaraná, Fanta ou Sprite',
      price: 6.00,
      image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop',
      category: 'bebidas' as const,
      available: true,
    },
    {
      name: 'Suco Natural (300ml)',
      description: 'Laranja, Maracujá, Manga ou Abacaxi',
      price: 8.00,
      image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&h=300&fit=crop',
      category: 'bebidas' as const,
      available: true,
    },
    {
      name: 'Água Mineral (500ml)',
      description: 'Com ou sem gás',
      price: 4.00,
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=300&fit=crop',
      category: 'bebidas' as const,
      available: true,
    },
    // Sobremesas
    {
      name: 'Pudim de Leite Condensado',
      description: 'Caseiro, cremoso com calda de caramelo',
      price: 8.00,
      image: 'https://images.unsplash.com/photo-1551024709-8f23a38e4e64?w=400&h=300&fit=crop',
      category: 'sobremesas' as const,
      available: true,
    },
    {
      name: 'Brigadeiro (3 unidades)',
      description: 'Tradicional, feito com chocolate de qualidade',
      price: 6.00,
      image: 'https://images.unsplash.com/photo-1541014741259-de529411b96a?w=400&h=300&fit=crop',
      category: 'sobremesas' as const,
      available: true,
    },
    {
      name: 'Mousse de Maracujá',
      description: 'Leve e refrescante, feito com fruta natural',
      price: 7.00,
      image: 'https://images.unsplash.com/photo-1586985289071-51d2e8a3a0d8?w=400&h=300&fit=crop',
      category: 'sobremesas' as const,
      available: true,
    },
  ]

  for (const dish of dishes) {
    await prisma.dish.upsert({
      where: { 
        // Usar name + category como identificador único para upsert
        id: `seed-${dish.name.toLowerCase().replace(/\s+/g, '-')}-${dish.category}`,
      },
      create: {
        ...dish,
        id: `seed-${dish.name.toLowerCase().replace(/\s+/g, '-')}-${dish.category}`,
      },
      update: dish,
    })
  }

  // =============================================
  // CARDÁPIO DO DIA (MARMITAS)
  // =============================================
  console.log('🥗 Criando cardápio do dia...')

  const dailyMenuItems = [
    // Bases
    { name: 'Arroz Branco', section: 'bases' as const, available: true, sortOrder: 0 },
    { name: 'Feijão', section: 'bases' as const, available: true, sortOrder: 1 },
    { name: 'Macarrão', section: 'bases' as const, available: true, sortOrder: 2 },
    
    // Proteínas
    { name: 'Carne de Panela', section: 'proteins' as const, available: true, sortOrder: 0 },
    { name: 'Frango Ensopado', section: 'proteins' as const, available: true, sortOrder: 1 },
    { name: 'Omelete', section: 'proteins' as const, available: true, sortOrder: 2 },
    
    // Acompanhamentos
    { name: 'Salada Mista', section: 'sides' as const, available: true, sortOrder: 0 },
    { name: 'Farofa', section: 'sides' as const, available: true, sortOrder: 1 },
    { name: 'Batata Frita', section: 'sides' as const, available: true, sortOrder: 2 },
    { name: 'Vinagrete', section: 'sides' as const, available: true, sortOrder: 3 },
  ]

  // Limpar e recriar
  await prisma.dailyMenuItem.deleteMany()
  
  for (const item of dailyMenuItems) {
    await prisma.dailyMenuItem.create({
      data: item,
    })
  }

  console.log('✅ Seed concluído com sucesso!')
  console.log(`
📋 Resumo:
- Configurações: ✅
- Pratos: ${dishes.length} itens
- Cardápio do dia: ${dailyMenuItems.length} itens
- Senha admin: admin123 (ALTERE EM PRODUÇÃO!)
  `)
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })