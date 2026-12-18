'use client'

import { useApp } from '@/app/providers'
import { MapPin, Phone, Instagram, MessageCircle, Map } from 'lucide-react'
import { formatTime } from '@/lib/utils'

export function Footer() {
  const { settings } = useApp()

  return (
    <footer className="bg-brand-dark text-white py-12 px-4 mt-auto">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="header-logo mb-4">
              <div className="logo-emblem relative flex-shrink-0 overflow-hidden" style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.3)' }}>
                <img src="/logo.png" alt="Delicias da Dri" className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white">Delicias da Dri</h3>
                <p className="font-serif text-sm text-yellow-200">restaurante</p>
              </div>
            </div>
            <p className="text-yellow-200/80 text-sm leading-relaxed">Almoço caseiro feito com amor no fogão a lenha. Tempero de mãe, qualidade de chef.</p>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Horário de Funcionamento</h4>
            <dl className="space-y-2 text-sm text-yellow-200/80">
              <div className="flex justify-between">
                <dt>Segunda, Terça, Quinta, Sexta, Sábado e Domingo</dt>
                <dd>{formatTime(settings.openHour)}–{formatTime(settings.closeHourLunch)} / {formatTime(settings.openHourDinner)}–{formatTime(settings.closeHourDinner)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Quarta-feira</dt>
                <dd className="text-red-300">Fechado</dd>
              </div>
            </dl>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Contato & Localização</h4>
            <address className="not-italic text-sm text-yellow-200/80 space-y-2">
              <p><MapPin className="w-4 h-4 inline-block mr-2" /> R. Des. João Santa Cruz de Oliveira, 424 - Cidade dos Funcionários II, João Pessoa - PB, 58078-100</p>
              <p><Phone className="w-4 h-4 inline-block mr-2" /> (83) 9215-06983</p>
              <a href="https://instagram.com/deliciasdadri" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brand-yellow transition-colors">
                <Instagram className="w-5 h-5" />
                @deliciasdadri
              </a>
            </address>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-yellow-200/60">© 2025 Delicias da Dri. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4">
            <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-yellow-200/80 hover:text-brand-yellow transition-colors">
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
            <a href="#" className="flex items-center gap-2 text-sm text-yellow-200/80 hover:text-brand-yellow transition-colors">
              <Map className="w-4 h-4" />
              Como chegar
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}