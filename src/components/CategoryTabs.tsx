'use client'

import { useApp } from '@/app/providers'
import { Grid, Utensils, Box, Coffee, IceCream } from 'lucide-react'

export function CategoryTabs() {
  const { currentCategory, setCurrentCategory } = useApp()

  const categories = [
    { id: 'all', label: 'Todos', icon: Grid },
    { id: 'executivos', label: 'Pratos Executivos', icon: Utensils },
    { id: 'marmitas', label: 'Marmitas do Dia', icon: Box },
    { id: 'bebidas', label: 'Bebidas', icon: Coffee },
    { id: 'sobremesas', label: 'Sobremesas', icon: IceCream },
  ]

  return (
    <nav className="sticky top-[74px] md:top-[90px] z-40 bg-white border-b border-card-border px-4 pb-4" aria-label="Categorias do cardápio">
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide" role="tablist">
          {categories.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={currentCategory === id}
              aria-controls={`panel-${id}`}
              onClick={() => setCurrentCategory(id)}
              className={`category-chip category-tab ${currentCategory === id ? 'active' : ''} flex items-center gap-1.5`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}