'use client'

import { useApp } from '@/app/providers'
import { DishCard } from './DishCard'

export function BebidasSection() {
  const { dishes } = useApp()
  
  const bebidas = dishes.filter(d => d.category === 'bebidas' && d.available)

  if (bebidas.length === 0) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading font-bold text-brand-brown text-2xl md:text-3xl">Bebidas</h2>
        <span className="text-sm text-brand-brown/60">Geladas e refrescantes</span>
      </div>
      <div id="bebidasGrid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6" role="list">
        {bebidas.map((dish, index) => (
          <DishCard key={dish.id} dish={dish} index={index} />
        ))}
      </div>
    </div>
  )
}