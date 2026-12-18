'use client'

import { useApp } from '@/app/providers'
import { Settings, ShoppingCart, Truck, Store, X, Menu } from 'lucide-react'
import Link from 'next/link'
import { formatTime } from '@/lib/utils'

export function Header() {
  const { 
    isStoreOpen, 
    settings, 
    toggleAdmin, 
    adminAuthenticated,
    cart,
    openCart,
    scrollToMenu 
  } = useApp()

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-card-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Nome */}
          <div className="header-logo flex-shrink-0 cursor-pointer" onClick={scrollToMenu}>
            <div className="logo-emblem relative flex-shrink-0 overflow-hidden">
              <img 
                src="/logo.png" 
                alt="Delicias da Dri" 
                className="w-full h-full object-cover" 
                loading="eager"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100&h=100&fit=crop'
                }}
              />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl md:text-2xl text-brand-dark tracking-tight leading-none">Delicias da Dri</h1>
              <p className="font-serif text-xs md:text-sm text-brand-dark/70 -mt-0.5">restaurante</p>
            </div>
          </div>

          {/* Status + Horário */}
          <div className="hidden md:flex flex-col items-center gap-1">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-cream border border-card-border ${isStoreOpen ? 'status-open' : 'status-closed'}`}>
              <span className="status-dot"></span>
              <span id="statusText" className="font-semibold text-sm text-brand-dark">
                {isStoreOpen ? 'Aberto agora' : 'Fechado no momento'}
              </span>
            </div>
            <p className="font-serif text-xs text-brand-dark/60 whitespace-nowrap">
              Fecha apenas Quarta: {formatTime(settings.openHour)}–{formatTime(settings.closeHourLunch)} / {formatTime(settings.openHourDinner)}–{formatTime(settings.closeHourDinner)}
            </p>
          </div>

          {/* Ações: Admin + Carrinho */}
          <div className="flex items-center gap-2">
            {/* Botão Admin */}
            <button 
              onClick={toggleAdmin}
              className="btn-ghost hidden md:block"
              aria-label="Painel administrativo"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button 
              onClick={toggleAdmin}
              className="btn-ghost md:hidden p-2"
              aria-label="Painel administrativo"
            >
              <Settings className="w-5 h-5" />
            </button>

            {/* Carrinho */}
            <button 
              onClick={openCart}
              className="relative p-2 rounded-xl hover:bg-brand-cream transition-colors"
              aria-label="Carrinho de compras"
            >
              <ShoppingCart className="w-6 h-6 text-brand-dark" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-green text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Status Bar */}
      <div className="md:hidden px-4 py-2 bg-brand-cream border-t border-card-border">
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-card-border ${isStoreOpen ? 'status-open' : 'status-closed'}`}>
            <span className="status-dot"></span>
            <span id="mobileStatusText" className="font-semibold text-sm text-brand-dark">
              {isStoreOpen ? 'Aberto agora' : 'Fechado no momento'}
            </span>
          </div>
          <span className="font-serif text-xs text-brand-dark/60">
            Fecha apenas Quarta: {formatTime(settings.openHour)}–{formatTime(settings.closeHourLunch)} / {formatTime(settings.openHourDinner)}–{formatTime(settings.closeHourDinner)}
          </span>
        </div>
      </div>
    </header>
  )
}