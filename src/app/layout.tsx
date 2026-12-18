import type { Metadata } from 'next'
import './globals.css'
import { AppProvider } from './providers'

export const metadata: Metadata = {
  title: 'Delicias da Dri | Almoço Caseiro e Marmitas',
  description: 'Delicias da Dri - Almoço caseiro, marmitas e pratos executivos feitos na hora. Delivery e retirada no local.',
  themeColor: '#FFF200',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen flex flex-col">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}