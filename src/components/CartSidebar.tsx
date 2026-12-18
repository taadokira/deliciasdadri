'use client'

import { useApp } from '@/app/providers'
import { 
  X, Plus, Minus, Trash2, Truck, Store, CreditCard, ArrowRight,
  ShoppingCart, Utensils, Lock
} from 'lucide-react'

export function CartSidebar() {
  const { 
    cart, 
    cartOpen, 
    closeCart, 
    updateCartQuantity, 
    removeFromCart, 
    formatPrice,
    settings,
    checkoutData,
    updateCheckoutData,
    openCheckout,
    isStoreOpen 
  } = useApp()

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const isPickup = checkoutData.deliveryType === 'pickup'
  const deliveryFee = isPickup ? 0 : (subtotal >= settings.freeDeliveryMin ? 0 : settings.deliveryFee)
  const total = subtotal + deliveryFee

  if (!cartOpen) return null

  return (
    <>
      <div 
        className="cart-overlay open" 
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside 
        className="cart-sidebar open flex flex-col" 
        aria-label="Carrinho de compras"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-card-border sticky top-0 bg-white z-10">
          <h3 className="font-heading font-bold text-brand-dark text-lg">Seu Pedido</h3>
          <button 
            onClick={closeCart}
            className="p-2 rounded-xl text-brand-dark hover:bg-brand-cream transition-colors"
            aria-label="Fechar carrinho"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-brand-dark/50">
              <ShoppingCart className="w-16 h-16 mb-4 opacity-30" />
              <p className="font-medium">Seu carrinho está vazio</p>
              <p className="text-sm mt-1">Adicione pratos deliciosos do cardápio</p>
            </div>
          ) : (
            <div className="space-y-3" id="cartItems">
              {cart.map(item => (
                <div 
                  key={item.id}
                  className="flex gap-3 p-3 bg-brand-cream rounded-xl border border-card-border"
                >
                  <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-white">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-brand-cream">
                        <Utensils className="w-8 h-8 text-brand-dark/30" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-brand-dark truncate">{item.name}</h4>
                    {item.isMarmita && item.marmitaData && (
                      <div className="text-xs text-brand-brown/60 mt-1 space-y-1">
                        <span>Tamanho: {item.marmitaData.size}</span>
                        {item.marmitaData.selections.bases.length && (
                          <span>Base: {item.marmitaData.selections.bases.join(', ')}</span>
                        )}
                        {item.marmitaData.selections.proteins.length && (
                          <span>Proteína: {item.marmitaData.selections.proteins.join(', ')}</span>
                        )}
                        {item.marmitaData.selections.sides.length && (
                          <span>Guarn.: {item.marmitaData.selections.sides.join(', ')}</span>
                        )}
                        {item.marmitaData.notes && (
                          <span className="italic">Obs: {item.marmitaData.notes}</span>
                        )}
                      </div>
                    )}
                    <p className="text-sm font-semibold text-brand-green mt-1">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="quantity-selector">
                      <button
                        className="quantity-btn"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        aria-label="Diminuir quantidade"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        className="quantity-input"
                        value={item.quantity}
                        min="1"
                        max="99"
                        readOnly
                      />
                      <button
                        className="quantity-btn"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        aria-label="Aumentar quantidade"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      aria-label={`Remover ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        {cart.length > 0 && (
          <div className="border-t border-card-border p-4 bg-white sticky bottom-0 z-10">
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-brand-brown/70">Subtotal</span>
                <span className="font-semibold text-brand-brown">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-brand-brown/70">Taxa de entrega</span>
                <span className="font-semibold text-brand-brown">
                  {isPickup || deliveryFee === 0 ? (
                    <span className="text-brand-green">Grátis!</span>
                  ) : (
                    formatPrice(deliveryFee)
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2 border-t border-card-border">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPickup}
                    onChange={() => {
                      updateCheckoutData({ deliveryType: isPickup ? 'delivery' : 'pickup' })
                    }}
                    className="w-4 h-4 text-brand-green rounded border-card-border focus:ring-brand-green"
                  />
                  <span className="text-brand-brown/70">Retirar no local (grátis)</span>
                </label>
              </div>
            </div>
            <div className="flex justify-between text-lg font-bold text-brand-brown mb-4 pt-3 border-t border-card-border">
              <span>Total</span>
              <span className="text-brand-green">{formatPrice(total)}</span>
            </div>
            <button
              onClick={openCheckout}
              disabled={!isStoreOpen}
              className={`btn-primary w-full py-4 text-lg ${!isStoreOpen ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {!isStoreOpen ? (
                <>
                  <Lock className="w-5 h-5" />
                  Loja Fechada
                </>
              ) : (
                <>
                  <ArrowRight className="w-5 h-5" />
                  Finalizar Pedido
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </>
  )
}