import type { Metadata } from 'next'
import './globals.css'
import { AppProvider } from './providers'
import { PWA } from '@/components/PWA'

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
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FFF200" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Delicias da Dri" />
      </head>
      <body className="min-h-screen flex flex-col">
        <PWA />
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
