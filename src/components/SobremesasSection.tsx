'use client'

import { useApp } from '@/app/providers'
import { DishCard } from './DishCard'

export function SobremesasSection() {
  const { dishes } = useApp()
  
  const sobremesas = dishes.filter(d => d.category === 'sobremesas' && d.available)

  if (sobremesas.length === 0) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading font-bold text-brand-brown text-2xl md:text-3xl">Sobremesas</h2>
        <span className="text-sm text-brand-brown/60">Finalize com doçura</span>
      </div>
      <div id="sobremesasGrid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6" role="list">
        {sobremesas.map((dish, index) => (
          <DishCard key={dish.id} dish={dish} index={index} />
        ))}
      </div>
    </div>
  )
}