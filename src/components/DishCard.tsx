'use client'

import { useApp } from '@/app/providers'
import { Plus, Star } from 'lucide-react'
import Image from 'next/image'

interface DishCardProps {
  dish: {
    id: string
    name: string
    description: string
    price: number
    image: string | null
    category: string
    available: boolean
  }
  index: number
}

export function DishCard({ dish, index }: DishCardProps) {
  const { addToCart, formatPrice } = useApp()

  const getPlaceholderImage = (category: string) => {
    const placeholders: Record<string, string> = {
      executivos: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
      bebidas: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop',
      sobremesas: 'https://images.unsplash.com/photo-1551024709-8f23a38e4e64?w=400&h=300&fit=crop',
    }
    return placeholders[category] || placeholders.executivos
  }

  const imageUrl = dish.image || getPlaceholderImage(dish.category)

  return (
    <article className="dish-card group" role="listitem" style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-cream">
        <Image
          src={imageUrl}
          alt={dish.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = getPlaceholderImage(dish.category)
          }}
        />
        <div className="absolute top-3 right-3">
          <span className="badge badge-new px-2 py-1">
            <Star className="w-3 h-3 mr-1" />
            Especial
          </span>
        </div>
      </div>
      <div className="p-5 space-y-3">
        <h3 className="font-display font-semibold text-lg text-brand-dark">{dish.name}</h3>
        <p className="text-sm text-brand-dark/70 leading-relaxed">{dish.description}</p>
        <div className="flex items-center justify-between pt-2 border-t border-card-border">
          <span className="font-display font-bold text-xl text-brand-green">
            {formatPrice(dish.price)}
          </span>
          <button
            onClick={() => {
              const price = typeof dish.price === 'string' ? parseFloat(String(dish.price).replace(/[^0-9,.-]/g, '').replace(',', '.')) : dish.price
              addToCart({ ...dish, price })
            }}
            className="btn-primary px-5 py-2 text-sm"
            aria-label={`Adicionar ${dish.name} ao carrinho`}
            disabled={!dish.available}
          >
            <Plus className="w-4 h-4 mr-1" />
            Adicionar
          </button>
        </div>
      </div>
    </article>
  )
}