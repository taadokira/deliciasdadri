'use client'

import { useState, useEffect } from 'react'
import { useApp } from '@/app/providers'
import { Plus, AlertCircle, Check, X, BowlRice, Meat, Salad } from 'lucide-react'

const marmitaSizes = [
  { size: 'P', price: 17.00, label: 'Pequena', maxItems: 3, description: 'Até 3 itens' },
  { size: 'M', price: 20.00, label: 'Média', maxItems: 4, description: 'Até 4 itens' },
  { size: 'G', price: 22.00, label: 'Grande', maxItems: 5, description: 'Até 5 itens' },
] as const

type MarmitaSize = 'P' | 'M' | 'G'

const sectionIcons = {
  bases: BowlRice,
  proteins: Meat,
  sides: Salad,
}

const sectionLabels = {
  bases: 'Bases (escolha 1)',
  proteins: 'Misturas/Carnes (escolha 1)',
  sides: 'Saladas/Guarnições',
}

const maxPerSection = {
  bases: 1,
  proteins: 1,
  sides: { P: 1, M: 2, G: 3 },
}

export function MarmitasSection() {
  const { 
    dailyMenu, 
    addToCart, 
    formatPrice,
    selectedMarmitaSize, 
    setSelectedMarmitaSize,
    marmitaSelections, 
    toggleMarmitaSelection,
    clearMarmitaSelections 
  } = useApp()

  const [marmitaNotes, setMarmitaNotes] = useState('')

  const currentSize = marmitaSizes.find(s => s.size === selectedMarmitaSize)!
  const availableItems = {
    bases: dailyMenu.bases.filter(i => i.available),
    proteins: dailyMenu.proteins.filter(i => i.available),
    sides: dailyMenu.sides.filter(i => i.available),
  }

  const totalSelected = marmitaSelections.bases.length + marmitaSelections.proteins.length + marmitaSelections.sides.length
  const minRequired = 2 // base + proteína
  const maxAllowed = currentSize.maxItems
  const canAdd = totalSelected >= minRequired && totalSelected <= maxAllowed

  // Reset selections when size changes
  useEffect(() => {
    clearMarmitaSelections()
    setMarmitaNotes('')
  }, [selectedMarmitaSize, clearMarmitaSelections])

  const renderSection = (section: 'bases' | 'proteins' | 'sides') => {
    const items = availableItems[section]
    const selected = marmitaSelections[section]
    const Icon = sectionIcons[section as keyof typeof sectionIcons] || X
    const max = maxPerSection[section as keyof typeof maxPerSection]
    const currentMax = typeof max === 'object' ? max[selectedMarmitaSize] : max
    const isMaxReached = selected.length >= currentMax

    if (items.length === 0) return null

    return (
      <div key={section} className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="label-field mb-0 flex items-center gap-2">
            <Icon className="w-4 h-4 text-brand-brown" />
            {sectionLabels[section]}
          </label>
          <span className="text-sm text-brand-brown/60">{selected.length}/{currentMax}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label={sectionLabels[section]}>
          {items.map(item => {
            const isSelected = selected.includes(item.id)
            const disabled = !isSelected && isMaxReached
            
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleMarmitaSelection(section, item.id)}
                disabled={disabled}
                aria-pressed={isSelected}
                className={`marmita-option flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                  isSelected 
                    ? 'border-brand-green bg-green-50' 
                    : 'border-card-border bg-white hover:border-brand-yellow/50'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  isSelected ? 'border-brand-green bg-brand-green' : 'border-card-border'
                }`}>
                  {isSelected && <Check className="w-4 h-4 text-white" />}
                </div>
                <span className="font-medium text-brand-brown">{item.name}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading font-bold text-brand-brown text-2xl md:text-3xl">Marmitas do Dia</h2>
        <span className="text-sm text-brand-brown/60">Monte a sua combinação perfeita</span>
      </div>

      {/* Seletor de Tamanho */}
      <div className="mb-6">
        <label className="label-field mb-3">Escolha o tamanho da marmita</label>
        <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Tamanho da marmita">
          {marmitaSizes.map(({ size, price, label, description }) => (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={selectedMarmitaSize === size}
              onClick={() => setSelectedMarmitaSize(size)}
              className={`marmita-size-btn p-4 rounded-xl border-2 transition-all text-left ${
                selectedMarmitaSize === size
                  ? 'border-brand-green bg-green-50 shadow-lg'
                  : 'border-card-border bg-white hover:border-brand-yellow/50'
              }`}
            >
              <div className="font-heading font-bold text-brand-brown text-lg">{label} ({size})</div>
              <div className="text-sm text-brand-brown/70 mt-1">{formatPrice(price)}</div>
              <div className="text-xs text-brand-brown/50 mt-1">{description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Builder da Marmita */}
      <div id="marmitaBuilder" className="space-y-6 mb-6">
        {renderSection('bases')}
        {renderSection('proteins')}
        {renderSection('sides')}
      </div>

      {/* Observações */}
      <div className="mb-6 p-4 bg-brand-cream rounded-xl border border-card-border">
        <label className="label-field mb-2">Observações (opcional)</label>
        <textarea
          value={marmitaNotes}
          onChange={(e) => setMarmitaNotes(e.target.value)}
          className="input-field min-h-[80px] resize-none"
          placeholder="Ex: sem cebola, pouco arroz, molho à parte..."
        />
      </div>

      {/* Botão Adicionar */}
      <button
        onClick={() => {
          const selections = { ...marmitaSelections }
          addToCart({
            id: `marmita-${selectedMarmitaSize}-${Date.now()}`,
            name: `Marmita ${currentSize.label} (${currentSize.size})`,
            price: currentSize.price,
            image: null,
            category: 'marmitas',
            isMarmita: true,
            marmitaData: {
              size: selectedMarmitaSize,
              selections,
              notes: marmitaNotes,
            },
          })
          clearMarmitaSelections()
          setMarmitaNotes('')
        }}
        disabled={!canAdd || availableItems.bases.length === 0 || availableItems.proteins.length === 0}
        className={`btn-primary w-full py-4 text-lg ${!canAdd ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {canAdd ? (
          <>
            <Plus className="w-5 h-5" />
            Adicionar Marmita {currentSize.size} - {formatPrice(currentSize.price)}
          </>
        ) : availableItems.bases.length === 0 || availableItems.proteins.length === 0 ? (
          <>
            <AlertCircle className="w-5 h-5" />
            Cardápio do dia indisponível - contate o admin
          </>
        ) : (
          <>
            <AlertCircle className="w-5 h-5" />
            Escolha base e proteína (mín.) - máx {maxAllowed} itens
          </>
        )}
      </button>
    </div>
  )
}