'use client'

import { useState, useEffect } from 'react'
import { useApp } from '@/app/providers'
import { 
  X, ChevronRight, ChevronLeft, CheckCircle, Check, 
  Truck, Store, Smartphone, CreditCard, DollarSign, 
  Copy, AlertCircle, Clock, MapPin, MessageCircle,
  QrCode, Utensils, Send
} from 'lucide-react'

const deliveryFee = 5.00
const freeDeliveryMin = 50.00

export function CheckoutModal() {
  const { 
    checkoutOpen, 
    closeCheckout, 
    checkoutStep, 
    setCheckoutStep, 
    checkoutData, 
    updateCheckoutData,
    cart,
    settings,
    placeOrder,
    formatPrice
  } = useApp()

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPixWaiting, setShowPixWaiting] = useState(false)

  // Reset when modal opens
  useEffect(() => {
    if (checkoutOpen) {
      setCheckoutStep(1)
      setErrors({})
      setShowPixWaiting(false)
      updateCheckoutData({
        customerName: localStorage.getItem('dd_customerName') || '',
        customerPhone: localStorage.getItem('dd_customerPhone') || '',
        deliveryType: 'delivery',
        paymentMethod: 'pix',
        cardType: 'credit',
        cashChange: '',
        orderNotes: '',
      })
    }
  }, [checkoutOpen, setCheckoutStep, updateCheckoutData])

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const isPickup = checkoutData.deliveryType === 'pickup'
  const currentDeliveryFee = isPickup ? 0 : (subtotal >= settings.freeDeliveryMin ? 0 : settings.deliveryFee)
  const total = subtotal + currentDeliveryFee

  // Valida telefone brasileiro (10 ou 11 dígitos)
  const validatePhone = (phone: string): boolean => {
    const cleaned = phone.replace(/\D/g, '')
    return cleaned.length === 10 || cleaned.length === 11
  }

  // Step 1 Validation
  const validateStep1 = () => {
    const newErrors: Record<string, string> = {}
    
    if (!checkoutData.customerName.trim()) {
      newErrors.customerName = 'Nome completo é obrigatório'
    }
    if (!checkoutData.customerPhone.trim()) {
      newErrors.customerPhone = 'Telefone/WhatsApp é obrigatório'
    } else if (!validatePhone(checkoutData.customerPhone)) {
      newErrors.customerPhone = 'Telefone inválido. Use formato com DDD (ex: 83999999999)'
    }
    if (checkoutData.deliveryType === 'delivery') {
      if (!checkoutData.address.street.trim()) newErrors.addressStreet = 'Rua é obrigatória'
      if (!checkoutData.address.neighborhood.trim()) newErrors.addressNeighborhood = 'Bairro é obrigatório'
      if (!checkoutData.address.city.trim()) newErrors.addressCity = 'Cidade é obrigatório'
      if (!checkoutData.address.reference.trim()) newErrors.addressReference = 'Ponto de referência é obrigatório'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Step 2 Validation
  const validateStep2 = () => {
    if (checkoutData.paymentMethod === 'cash' && checkoutData.cashChange) {
      const value = parseFloat(checkoutData.cashChange.replace(',', '.'))
      if (isNaN(value) || value < total) {
        setErrors({ cashChange: 'Valor do troco deve ser maior ou igual ao total' })
        return false
      }
    }
    setErrors({})
    return true
  }

  const handleNext = (step: number) => {
    if (step === 1 && !validateStep1()) return
    if (step === 2 && !validateStep2()) return
    
    // Salvar dados do cliente no localStorage
    localStorage.setItem('dd_customerName', checkoutData.customerName)
    localStorage.setItem('dd_customerPhone', checkoutData.customerPhone)
    
    setCheckoutStep(step + 1)
  }

  const handleBack = (step: number) => {
    setCheckoutStep(step - 1)
  }

  const handleSubmit = async () => {
    if (checkoutStep === 3) {
      setIsSubmitting(true)
      const result = await placeOrder()
      setIsSubmitting(false)
      
      if (result.success) {
        if (checkoutData.paymentMethod === 'pix') {
          setShowPixWaiting(true)
        } else {
          // Sucesso - o placeOrder fecha o checkout
          return
        }
      } else {
        alert(result.error || 'Erro ao processar pedido')
      }
    }
  }

  const handleWhatsAppProof = () => {
    const message = `Olá! Acabei de fazer um pedido via Pix (Pedido: *${checkoutData.customerName}* - ${new Date().toLocaleDateString('pt-BR')}). Aqui está o comprovante de pagamento. O pedido só será preparado após o envio deste comprovante.`
    window.open(
      `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`,
      '_blank'
    )
  }

  if (!checkoutOpen) return null

  const paymentLabels = {
    pix: 'Pix Online',
    card: `Cartão na entrega (${checkoutData.cardType === 'credit' ? 'Crédito' : 'Débito'})`,
    cash: `Dinheiro na entrega${checkoutData.cashChange ? ` - Troco para ${formatPrice(parseFloat(checkoutData.cashChange.replace(',', '.')))}` : ''}`,
  }

  return (
    <>
      <div 
        className="modal-overlay open" 
        onClick={closeCheckout}
        aria-hidden="true"
      />
      <div 
        className="modal-overlay open"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkoutTitle"
      >
        <div className="modal-content max-w-2xl w-full max-h-[90vh]">
          {/* Step Indicator */}
          <div className="flex items-center justify-between px-6 py-6 border-b border-card-border">
            <div className="flex items-center gap-2 flex-1">
              <div className={`step-indicator ${checkoutStep >= 1 ? 'step-completed' : 'step-pending'} ${checkoutStep === 1 ? 'step-active' : ''}`}>
                {checkoutStep > 1 ? <Check className="w-5 h-5" /> : '1'}
              </div>
              <div className={`step-line ${checkoutStep > 1 ? 'line-completed' : 'line-pending'}`}></div>
              <div className={`step-indicator ${checkoutStep >= 2 ? 'step-completed' : 'step-pending'} ${checkoutStep === 2 ? 'step-active' : ''}`}>
                {checkoutStep > 2 ? <Check className="w-5 h-5" /> : '2'}
              </div>
              <div className={`step-line ${checkoutStep > 2 ? 'line-completed' : 'line-pending'}`}></div>
              <div className={`step-indicator ${checkoutStep === 3 ? 'step-active' : 'step-pending'}`}>
                {checkoutStep === 3 ? <Check className="w-5 h-5" /> : '3'}
              </div>
            </div>
            <button 
              onClick={closeCheckout}
              className="p-2 rounded-xl text-brand-dark hover:bg-brand-cream transition-colors"
              aria-label="Fechar checkout"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6" id="checkoutSteps">
            {/* STEP 1: DADOS DO CLIENTE */}
            <div className={`checkout-step ${checkoutStep !== 1 ? 'hidden' : ''}`}>
              <h3 id="checkoutTitle" className="font-display font-bold text-xl text-brand-dark mb-6">Finalizar Pedido</h3>
              
              <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleNext(1); }}>
                <div>
                  <label htmlFor="customerName" className="block text-sm font-medium text-brand-dark mb-2">Nome completo *</label>
                  <input
                    type="text"
                    id="customerName"
                    className={`input-field ${errors.customerName ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                    value={checkoutData.customerName}
                    onChange={(e) => updateCheckoutData({ customerName: e.target.value })}
                    placeholder="João da Silva"
                    autoComplete="name"
                    required
                  />
                  {errors.customerName && <p className="text-red-500 text-sm mt-1">{errors.customerName}</p>}
                </div>
                
                <div>
                  <label htmlFor="customerPhone" className="block text-sm font-medium text-brand-dark mb-2">WhatsApp / Telefone *</label>
                  <input
                    type="tel"
                    id="customerPhone"
                    className={`input-field ${errors.customerPhone ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                    value={checkoutData.customerPhone}
                    onChange={(e) => updateCheckoutData({ customerPhone: e.target.value })}
                    placeholder="(83) 99999-9999"
                    autoComplete="tel"
                    required
                  />
                  {errors.customerPhone && <p className="text-red-500 text-sm mt-1">{errors.customerPhone}</p>}
                </div>
                
                <fieldset className="space-y-4">
                  <legend className="block text-sm font-medium text-brand-dark mb-3">Tipo de entrega *</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="deliveryType"
                        value="delivery"
                        className="radio-custom peer"
                        checked={checkoutData.deliveryType === 'delivery'}
                        onChange={() => updateCheckoutData({ deliveryType: 'delivery' })}
                        required
                      />
                      <div className="p-4 rounded-xl border-2 border-card-border peer-checked:border-brand-dark peer-checked:bg-brand-yellow/10 transition-all text-center">
                        <Truck className="w-6 h-6 mx-auto mb-2 text-brand-dark" />
                        <p className="font-medium text-brand-dark">Delivery</p>
                        <p className="text-xs text-brand-dark/50">Entregamos na sua porta</p>
                      </div>
                    </label>
                    <label className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="deliveryType"
                        value="pickup"
                        className="radio-custom peer"
                        checked={checkoutData.deliveryType === 'pickup'}
                        onChange={() => updateCheckoutData({ deliveryType: 'pickup' })}
                      />
                      <div className="p-4 rounded-xl border-2 border-card-border peer-checked:border-brand-dark peer-checked:bg-brand-yellow/10 transition-all text-center">
                        <Store className="w-6 h-6 mx-auto mb-2 text-brand-dark" />
                        <p className="font-medium text-brand-dark">Retirar no local</p>
                        <p className="text-xs text-brand-dark/50">Sem taxa de entrega</p>
                      </div>
                    </label>
                  </div>
                </fieldset>

                {checkoutData.deliveryType === 'delivery' && (
                  <div id="deliveryFields" className="space-y-4 animate-fade-in-up">
                    <div>
                      <label htmlFor="addressStreet" className="block text-sm font-medium text-brand-dark mb-2">Rua, Número *</label>
                      <input
                        type="text"
                        id="addressStreet"
                        className={`input-field ${errors.addressStreet ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                        value={checkoutData.address.street}
                        onChange={(e) => updateCheckoutData({ address: { ...checkoutData.address, street: e.target.value } })}
                        placeholder="R. Des. João Santa Cruz de Oliveira, 424"
                        autoComplete="street-address"
                        required
                      />
                      {errors.addressStreet && <p className="text-red-500 text-sm mt-1">{errors.addressStreet}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="addressNeighborhood" className="block text-sm font-medium text-brand-dark mb-2">Bairro *</label>
                        <input
                          type="text"
                          id="addressNeighborhood"
                          className={`input-field ${errors.addressNeighborhood ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                          value={checkoutData.address.neighborhood}
                          onChange={(e) => updateCheckoutData({ address: { ...checkoutData.address, neighborhood: e.target.value } })}
                          placeholder="Cidade dos Funcionários II"
                          autoComplete="address-level2"
                          required
                        />
                        {errors.addressNeighborhood && <p className="text-red-500 text-sm mt-1">{errors.addressNeighborhood}</p>}
                      </div>
                      <div>
                        <label htmlFor="addressCity" className="block text-sm font-medium text-brand-dark mb-2">Cidade *</label>
                        <input
                          type="text"
                          id="addressCity"
                          className={`input-field ${errors.addressCity ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                          value={checkoutData.address.city}
                          onChange={(e) => updateCheckoutData({ address: { ...checkoutData.address, city: e.target.value } })}
                          placeholder="João Pessoa"
                          autoComplete="address-level1"
                          required
                        />
                        {errors.addressCity && <p className="text-red-500 text-sm mt-1">{errors.addressCity}</p>}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="addressReference" className="block text-sm font-medium text-brand-dark mb-2">Ponto de referência *</label>
                      <input
                        type="text"
                        id="addressReference"
                        className={`input-field ${errors.addressReference ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                        value={checkoutData.address.reference}
                        onChange={(e) => updateCheckoutData({ address: { ...checkoutData.address, reference: e.target.value } })}
                        placeholder="Próximo à padaria / Portão azul"
                        required
                      />
                      {errors.addressReference && <p className="text-red-500 text-sm mt-1">{errors.addressReference}</p>}
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="orderNotes" className="block text-sm font-medium text-brand-dark mb-2">Observações gerais do pedido</label>
                  <textarea
                    id="orderNotes"
                    className="input-field min-h-[100px] resize-none"
                    value={checkoutData.orderNotes}
                    onChange={(e) => updateCheckoutData({ orderNotes: e.target.value })}
                    placeholder="Ex: Sem cebola, pouco arroz, molho à parte..."
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button type="submit" className="btn-primary" disabled={isSubmitting}>
                    Continuar para Pagamento <ChevronRight className="w-4 h-4 ml-2" />
                  </button>
                </div>
              </form>
            </div>

            {/* STEP 2: PAGAMENTO */}
            <div className={`checkout-step ${checkoutStep !== 2 ? 'hidden' : ''} animate-fade-in-up`}>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-6">Forma de Pagamento</h3>
              
              <div className="space-y-4" id="paymentOptions">
                {/* Pix Online */}
                <label className="relative cursor-pointer group">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="pix"
                    className="radio-custom peer"
                    checked={checkoutData.paymentMethod === 'pix'}
                    onChange={() => {
                      updateCheckoutData({ paymentMethod: 'pix' })
                      setShowPixWaiting(false)
                    }}
                    required
                  />
                  <div className="p-4 rounded-xl border-2 border-card-border peer-checked:border-brand-green peer-checked:bg-green-50 transition-all">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Smartphone className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-brand-dark">Pix Online</h4>
                          <span className="badge badge-available text-xs">Recomendado</span>
                        </div>
                        <p className="text-sm text-brand-dark/60 mt-1">Pague agora e agilize seu pedido</p>
                      </div>
                    </div>
                  </div>
                </label>

                {/* Cartão na Entrega */}
                <label className="relative cursor-pointer group">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    className="radio-custom peer"
                    checked={checkoutData.paymentMethod === 'card'}
                    onChange={() => {
                      updateCheckoutData({ paymentMethod: 'card' })
                      setShowPixWaiting(false)
                    }}
                  />
                  <div className="p-4 rounded-xl border-2 border-card-border peer-checked:border-brand-dark peer-checked:bg-brand-yellow/10 transition-all">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <CreditCard className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-brand-dark">Cartão na entrega</h4>
                        <p className="text-sm text-brand-dark/60 mt-1">Crédito ou débito na maquininha</p>
                        <div className={`mt-3 grid grid-cols-2 gap-2 ${checkoutData.paymentMethod !== 'card' ? 'hidden' : ''}`} id="cardTypeSelector">
                          <label className="cursor-pointer">
                            <input
                              type="radio"
                              name="cardType"
                              value="credit"
                              className="radio-custom peer"
                              checked={checkoutData.cardType === 'credit'}
                              onChange={() => updateCheckoutData({ cardType: 'credit' })}
                            />
                            <div className="p-3 rounded-lg border-2 border-card-border peer-checked:border-brand-dark peer-checked:bg-white text-center text-sm font-medium peer-checked:text-brand-dark transition-all">Crédito</div>
                          </label>
                          <label className="cursor-pointer">
                            <input
                              type="radio"
                              name="cardType"
                              value="debit"
                              className="radio-custom peer"
                              checked={checkoutData.cardType === 'debit'}
                              onChange={() => updateCheckoutData({ cardType: 'debit' })}
                            />
                            <div className="p-3 rounded-lg border-2 border-card-border peer-checked:border-brand-dark peer-checked:bg-white text-center text-sm font-medium peer-checked:text-brand-dark transition-all">Débito</div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </label>

                {/* Dinheiro na Entrega */}
                <label className="relative cursor-pointer group">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    className="radio-custom peer"
                    checked={checkoutData.paymentMethod === 'cash'}
                    onChange={() => {
                      updateCheckoutData({ paymentMethod: 'cash' })
                      setShowPixWaiting(false)
                    }}
                  />
                  <div className="p-4 rounded-xl border-2 border-card-border peer-checked:border-brand-dark peer-checked:bg-brand-yellow/10 transition-all">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <DollarSign className="w-6 h-6 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-brand-dark">Dinheiro na entrega</h4>
                        <p className="text-sm text-brand-dark/60 mt-1">Pague em espécie ao receber</p>
                        <div className={`mt-3 ${checkoutData.paymentMethod !== 'cash' ? 'hidden' : ''}`} id="cashChangeField">
                          <label htmlFor="cashChange" className="block text-sm font-medium text-brand-dark mb-2">Precisa de troco para quanto? (opcional)</label>
                          <input
                            type="text"
                            id="cashChange"
                            className="input-field"
                            value={checkoutData.cashChange}
                            onChange={(e) => updateCheckoutData({ cashChange: e.target.value })}
                            placeholder="Ex: 50,00"
                          />
                          <p className="text-xs text-brand-brown/60 mt-1">Deixe em branco se não precisar de troco</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>

              {/* Pix Details */}
              {checkoutData.paymentMethod === 'pix' && (
                <div className="mt-6 p-4 rounded-xl bg-green-50 border border-green-200 animate-fade-in-up" id="pixDetails">
                  <div className="flex items-center gap-2 text-green-800 mb-3">
                    <QrCode className="w-5 h-5" />
                    <h4 className="font-semibold">Chave Pix / QR Code</h4>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-green-200 mb-3">
                    <div className="flex items-center gap-3 mb-2">
                      <code className="flex-1 font-mono text-sm text-brand-dark bg-green-50 px-3 py-2 rounded">{settings.pixKey}</code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(settings.pixKey)
                          alert('Chave Pix copiada!')
                        }}
                        className="btn-ghost px-3 py-2 text-sm"
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copiar
                      </button>
                    </div>
                    <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center" id="qrCodePlaceholder">
                      <div className="text-center text-brand-dark/50">
                        <QrCode className="w-12 h-12 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">QR Code Pix</p>
                        <p className="text-xs">(Integre com sua API de Pix)</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pixProof" className="block text-sm font-medium text-green-800 mb-2">Comprovante de pagamento (opcional)</label>
                    <input
                      type="file"
                      id="pixProof"
                      accept="image/*,application/pdf"
                      className="input-field"
                      onChange={(e) => updateCheckoutData({ pixProof: e.target.files?.[0] || null })}
                    />
                    <p className="text-xs text-green-700/70 mt-1">Envie o print do pagamento para confirmarmos mais rápido</p>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4 mt-4 border-t border-card-border">
                <button type="button" onClick={() => handleBack(2)} className="btn-secondary">Voltar</button>
                <button type="button" onClick={() => handleNext(2)} className="btn-primary" disabled={isSubmitting}>
                  Revisar Pedido <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>

            {/* STEP 3: REVISÃO E CONFIRMAÇÃO */}
            <div className={`checkout-step ${checkoutStep !== 3 ? 'hidden' : ''} animate-fade-in-up`}>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-6">Revisar e Confirmar</h3>
              
              {/* Mensagem para Pix: enviar comprovante pelo WhatsApp */}
              {checkoutData.paymentMethod === 'pix' && showPixWaiting && (
                <div className="mb-6 p-6 rounded-xl bg-amber-50 border border-amber-200 animate-fade-in-up">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-amber-800">Pague com Pix e envie o comprovante</h4>
                      <p className="text-sm text-amber-700 mt-1">
                        Após realizar o pagamento via Pix, envie o comprovante para o nosso WhatsApp.
                        <strong>O pedido só será preparado após o envio do comprovante.</strong>
                      </p>
                      <p className="text-xs text-amber-600/70 mt-2">Chave Pix: <code className="font-mono bg-amber-100 px-2 py-0.5 rounded">{settings.pixKey}</code></p>
                      
                      <div className="mt-4">
                        <button
                          onClick={handleWhatsAppProof}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          <Send className="w-5 h-5" />
                          Enviar comprovante pelo WhatsApp
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-5" id="reviewContent">
                {/* Itens */}
                <div className="border rounded-xl overflow-hidden bg-brand-cream">
                  <div className="p-4 bg-white border-b border-card-border font-semibold text-brand-dark flex items-center justify-between">
                    Itens do pedido
                    <span className="text-sm font-normal text-brand-dark/60">{cart.length} item{cart.length > 1 ? 's' : ''}</span>
                  </div>
                  <div className="max-h-48 overflow-y-auto divide-y divide-card-border">
                    {cart.map(item => (
                      <div key={item.id} className="p-3 flex items-center gap-3 border-b border-card-border last:border-0">
                        <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-white">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-brand-cream">
                              <Utensils className="w-6 h-6 text-brand-dark/30" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-brand-dark truncate">{item.name}</p>
                          {item.isMarmita && item.marmitaData && (
                            <p className="text-xs text-brand-brown/60">
                              {item.marmitaData.size} • {[
                                ...item.marmitaData.selections.bases,
                                ...item.marmitaData.selections.proteins,
                                ...item.marmitaData.selections.sides
                              ].join(', ')}
                            </p>
                          )}
                          <p className="text-xs text-brand-dark/60">Qtd: {item.quantity} × {formatPrice(item.price)}</p>
                        </div>
                        <p className="font-semibold text-brand-green">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dados do cliente */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-card-border">
                    <p className="text-xs font-medium text-brand-dark/50 uppercase tracking-wide">Nome</p>
                    <p className="font-medium text-brand-dark mt-1">{checkoutData.customerName}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-card-border">
                    <p className="text-xs font-medium text-brand-dark/50 uppercase tracking-wide">Telefone</p>
                    <p className="font-medium text-brand-dark mt-1">{checkoutData.customerPhone}</p>
                  </div>
                </div>

                {/* Endereço / Retirada */}
                {checkoutData.deliveryType === 'delivery' ? (
                  <div className="p-4 rounded-xl bg-white border border-card-border">
                    <p className="text-xs font-medium text-brand-dark/50 uppercase tracking-wide">Endereço de entrega</p>
                    <p className="font-medium text-brand-dark mt-1 whitespace-pre-line">
                      {checkoutData.address.street}, {checkoutData.address.neighborhood}, {checkoutData.address.city}
                      Ref: {checkoutData.address.reference}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-white border border-card-border">
                    <p className="text-xs font-medium text-brand-dark/50 uppercase tracking-wide">Retirada</p>
                    <p className="font-medium text-brand-green mt-1 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" /> Retirar no local (sem taxa)
                    </p>
                  </div>
                )}

                {/* Pagamento */}
                <div className="p-4 rounded-xl bg-white border border-card-border">
                  <p className="text-xs font-medium text-brand-dark/50 uppercase tracking-wide">Forma de pagamento</p>
                  <p className="font-medium text-brand-dark mt-1">{paymentLabels[checkoutData.paymentMethod]}</p>
                </div>

                {/* Observações */}
                {checkoutData.orderNotes && (
                  <div className="p-4 rounded-xl bg-white border border-card-border">
                    <p className="text-xs font-medium text-brand-dark/50 uppercase tracking-wide">Observações</p>
                    <p className="font-medium text-brand-dark mt-1 whitespace-pre-line">{checkoutData.orderNotes}</p>
                  </div>
                )}

                {/* Total */}
                <div className="p-4 rounded-xl bg-brand-yellow border border-brand-dark flex items-center justify-between">
                  <span className="font-semibold text-brand-dark">Total a pagar</span>
                  <span className="font-display font-bold text-2xl text-brand-green">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="flex justify-between pt-4 mt-6 border-t border-card-border">
                <button type="button" onClick={() => handleBack(3)} className="btn-secondary flex-1 sm:w-auto">
                  <ChevronLeft className="w-4 h-4 mr-2" /> Editar Pedido
                </button>
                <button 
                  type="button" 
                  onClick={handleSubmit}
                  className={`btn-primary flex-1 sm:w-auto ${isSubmitting ? 'btn-loading' : ''}`}
                  disabled={isSubmitting}
                >
                  {checkoutData.paymentMethod === 'pix' && !showPixWaiting ? (
                    <>
                      <CheckCircle className="w-5 h-5 inline-block mr-2" />
                      Confirmar e Pagar com Pix
                    </>
                  ) : checkoutData.paymentMethod === 'pix' && showPixWaiting ? (
                    <>
                      <CheckCircle className="w-5 h-5 inline-block mr-2" />
                      Pedido Enviado
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 inline-block mr-2" />
                      Confirmar e Enviar Pedido
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
