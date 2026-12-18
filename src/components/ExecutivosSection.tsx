'use client'

import { useApp } from '@/app/providers'
import { DishCard } from './DishCard'

export function ExecutivosSection() {
  const { dishes } = useApp()
  
  const executivos = dishes.filter(d => d.category === 'executivos' && d.available)

  if (executivos.length === 0) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading font-bold text-brand-brown text-2xl md:text-3xl">Pratos Executivos</h2>
        <span className="text-sm text-brand-brown/60">Acompanhamentos inclusos</span>
      </div>
      <div id="executivosGrid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6" role="list">
        {executivos.map((dish, index) => (
          <DishCard key={dish.id} dish={dish} index={index} />
        ))}
      </div>
    </div>
  )
}