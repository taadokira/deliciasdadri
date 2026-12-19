'use client'

import { useApp } from '@/app/providers'
import { Truck, Star, Clock, Menu, MessageCircle } from 'lucide-react'
import { scrollToMenu } from '@/lib/utils'

export function Hero() {
  const { settings, formatPrice } = useApp()

  return (
    <section className="hero-section relative px-4 py-12 md:py-20">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center md:text-left max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-brand-dark/10 mb-6 animate-fade-in-up">
            <Truck className="w-4 h-4 text-brand-dark" />
            <span className="font-medium text-sm text-brand-dark">
              Delivery grátis acima de {formatPrice(settings.freeDeliveryMin)}
            </span>
          </div>
          <h2 className="font-display font-bold text-3xl md:text-4xl lg:text-5xl text-brand-dark leading-tight mb-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Almoço caseiro, quentinho <br className="hidden md:block" />e feito na hora ❤️
          </h2>
          <p className="text-brand-dark/80 text-base md:text-lg mb-8 max-w-md animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Pratos executivos, marmitas personalizáveis e sobremesas caseiras. Tudo preparado com carinho no fogão a lenha.
          </p>
          <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <button 
              onClick={scrollToMenu}
              className="btn-primary w-full sm:w-auto text-lg py-4"
            >
              <Menu className="w-5 h-5 inline-block mr-2" />
              Ver Cardápio
            </button>
            <a 
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full sm:w-auto text-lg py-4 flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Pedir pelo WhatsApp
            </a>
          </div>
        </div>

        {/* Tempo de entrega + Avaliação */}
        <div className="mt-10 flex flex-wrap items-center justify-center md:justify-start gap-4 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <div className="delivery-time-badge">
            <Clock className="w-4 h-4" />
            <span>Tempo estimado: <strong>40–50 min</strong></span>
          </div>
          <div className="delivery-time-badge hidden sm:flex">
            <Star className="w-4 h-4 text-yellow-500" />
            <span>4.9 ⭐ 234 avaliações</span>
          </div>
        </div>
      </div>
    </section>
  )
}