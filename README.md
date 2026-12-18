# 🍽️ Delicias da Dri - Sistema de Delivery

Sistema completo de delivery para restaurante de almoços caseiros e marmitas, construído com **Next.js 14**, **Prisma ORM** e **Neon (PostgreSQL)**.

## ✨ Funcionalidades

### 🛒 Para Clientes
- **Cardápio responsivo** com categorias (Executivos, Marmitas, Bebidas, Sobremesas)
- **Montagem de marmitas** personalizadas (tamanhos P/M/G com limites por categoria)
- **Carrinho lateral** com quantidade, subtotal, taxa de entrega
- **Checkout em 3 passos**:
  1. Dados do cliente + endereço (delivery/retirada)
  2. Pagamento: Pix (chave + QR + comprovante), Cartão (C/D), Dinheiro (troco)
  3. Revisão completa + confirmação
- **WhatsApp integration** para envio do pedido
- **Status da loja** automático (horários) + manual

### 🔐 Painel Admin
- **Autenticação JWT** (cookies httpOnly)
- **Dashboard** com métricas do dia
- **Gerenciamento de pratos** (CRUD completo + imagens)
- **Cardápio do dia** (bases, proteínas, acompanhamentos - ativar/desativar/editar/excluir)
- **Pedidos** com mudança de status (Novo → Preparando → Pronto → Entregue/Cancelado)
- **Configurações**: WhatsApp, Pix, taxa de entrega, senha admin, horários

## 🚀 Deploy no Vercel + Neon

### 1. Pré-requisitos
- Conta no [Vercel](https://vercel.com)
- Conta no [Neon](https://neon.tech) (PostgreSQL serverless)
- Node.js 18+ instalado localmente

### 2. Configurar Banco de Dados (Neon)

1. Acesse [console.neon.tech](https://console.neon.tech)
2. Crie um novo projeto
3. Copie a **Connection String** (formato: `postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname?sslmode=require`)
4. Guarde para o próximo passo

### 3. Configurar Projeto Local

```bash
# Clone/entre no diretório
cd delicias-da-dri

# Instale dependências
npm install

# Configure variáveis de ambiente
cp .env.example .env
```

Edite `.env` com suas credenciais:
```env
DATABASE_URL="postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname?sslmode=require"
JWT_SECRET="gere-uma-chave-forte-com-openssl-rand-base64-32"
WHATSAPP_NUMBER="5583921506983"
PIX_KEY="70886719488"
ADMIN_PASSWORD="sua-senha-segura-aqui"
```

### 4. Inicializar Banco de Dados

```bash
# Gerar cliente Prisma
npm run db:generate

# Criar tabelas no Neon
npm run db:push

# Popular dados iniciais
npx tsx prisma/seed.ts

# (Opcional) Visualizar banco
npm run db:studio
```

### 5. Testar Localmente

```bash
npm run dev
```
Acesse: http://localhost:3000

### 6. Deploy no Vercel

#### Opção A: Via GitHub (Recomendado)
1. Faça push para GitHub
2. No Vercel: "Add New Project" → Import from GitHub
3. Configure variáveis de ambiente (mesmas do `.env`)
4. Deploy automático!

#### Opção B: Vercel CLI
```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### 7. Configurar Variáveis no Vercel Dashboard
No projeto Vercel → Settings → Environment Variables, adicione:
- `DATABASE_URL`
- `JWT_SECRET`
- `WHATSAPP_NUMBER`
- `PIX_KEY`
- `DELIVERY_FEE`
- `FREE_DELIVERY_MIN`
- `ADMIN_PASSWORD`
- `NEXT_PUBLIC_APP_URL` (sua URL do Vercel)

### 8. Executar Seed no Produção
Após primeiro deploy, execute uma vez:
```bash
vercel env pull .env.production
npx tsx prisma/seed.ts
```

## 📁 Estrutura do Projeto

```
delicias-da-dri/
├── prisma/
│   ├── schema.prisma      # Schema do banco
│   └── seed.ts            # Dados iniciais
├── src/
│   ├── app/
│   │   ├── api/           # API Routes (Next.js 14)
│   │   │   ├── auth/login
│   │   │   ├── dishes/
│   │   │   ├── daily-menu/
│   │   │   ├── orders/
│   │   │   ├── settings/
│   │   │   └── checkout/confirm
│   │   ├── globals.css    # Estilos globais + Tailwind
│   │   ├── layout.tsx     # Layout raiz
│   │   ├── page.tsx       # Página principal
│   │   └── providers.tsx  # Context providers
│   ├── components/        # Componentes React
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── CategoryTabs.tsx
│   │   ├── MenuSections.tsx
│   │   ├── ExecutivosSection.tsx
│   │   ├── MarmitasSection.tsx
│   │   ├── BebidasSection.tsx
│   │   ├── SobremesasSection.tsx
│   │   ├── DishCard.tsx
│   │   ├── CartSidebar.tsx
│   │   ├── CheckoutModal.tsx
│   │   ├── AdminSidebar.tsx
│   │   ├── ToastContainer.tsx
│   │   ├── WhatsAppFloat.tsx
│   │   └── Footer.tsx
│   └── lib/
│       ├── db.ts          # Prisma client + helpers
│       ├── auth.ts        # JWT + bcrypt
│       └── icons.ts       # Lucide icons
├── public/
│   └── logo.png           # Sua logo aqui
├── .env.example
├── vercel.json
├── next.config.js
├── tailwind.config.ts
└── package.json
```

## 🔧 Personalização

### Alterar Senha do Admin
1. No painel admin → Configurações → "Senha do Admin"
2. Ou edite `ADMIN_PASSWORD` no `.env` e rode `npx tsx prisma/seed.ts`

### Alterar Chave Pix / WhatsApp
1. No painel admin → Configurações
2. Ou edite no `.env` e redeploy

### Adicionar Logo
Coloque seu arquivo `logo.png` na pasta `public/`

### Cores e Tema
Edite `tailwind.config.ts` e `src/app/globals.css`:
```css
:root {
  --brand-yellow: #FFF200;  /* Amarelo vibrante */
  --brand-dark: #2B1B0E;    /* Marrom escuro */
  --brand-cream: #FFFDF0;   /* Creme suave */
  --brand-green: #28A745;   /* Verde conversão */
}
```

## 📱 PWA (Opcional)
Para tornar instalável como app:
1. Adicione `next-pwa` ao projeto
2. Configure `manifest.json` em `public/`
3. Adicione service worker

## 🐛 Troubleshooting

### Erro de conexão com Neon
- Verifique se `DATABASE_URL` está correta
- Confirme se IP está liberado no Neon (0.0.0.0/0 para Vercel)
- SSL mode deve ser `require`

### Erro de build no Vercel
- Verifique se todas as env vars estão no dashboard
- `npm run build` localmente antes do deploy

### Prisma Client não gerado
```bash
npm run db:generate
```

### Seed falha
```bash
npx prisma db push --force-reset
npx tsx prisma/seed.ts
```

## 📄 Licença
MIT - Livre para uso comercial e modificação.

---

**Desenvolvido com ❤️ para Delicias da Dri**

*Stack: Next.js 14 • TypeScript • Prisma • Neon • Tailwind CSS • Lucide React*