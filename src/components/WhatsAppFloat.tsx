'use client'

import { useApp } from '@/app/providers'
import { MessageCircle } from 'lucide-react'

export function WhatsAppFloat() {
  const { settings, placeOrder, checkoutOpen } = useApp()

  return (
    <a
      href={`https://wa.me/${settings.whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Falar no WhatsApp"
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  )
}