'use client'

import { useState, useEffect } from 'react'
import { useApp } from '@/app/providers'
import { 
  X, Store, Power, Settings, Calendar, Utensils, Plus, Star, 
  Edit2, Trash2, Eye, EyeOff, History, Download, AlertCircle,
  Save, Loader2, Salad, Coffee, IceCream, Key, Lock, MessageCircle, Truck
} from 'lucide-react'

export function AdminSidebar() {
  const { 
    adminOpen, 
    toggleAdmin,
    adminAuthenticated,
    dishes,
    dailyMenu = { bases: [], proteins: [], sides: [] },
    orders,
    settings,
    setDishes,
    setDailyMenu,
    setOrders,
    setSettings,
    setIsStoreOpen,
    fetchAllData,
    formatPrice,
    toggleStoreStatus,
    isStoreOpen,
  } = useApp()

  const [activeTab, setActiveTab] = useState<'dashboard' | 'menu' | 'marmitas' | 'settings' | 'orders'>('dashboard')
  const [saving, setSaving] = useState(false)
  const [showDishModal, setShowDishModal] = useState(false)
  const [editingDish, setEditingDish] = useState<typeof dishes[0] | null>(null)
  const [dishForm, setDishForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: 'executivos' as 'executivos' | 'bebidas' | 'sobremesas',
    available: true,
  })

  const closeAdmin = () => {
    toggleAdmin()
    setShowDishModal(false)
    setEditingDish(null)
    resetDishForm()
  }

  const resetDishForm = () => {
    setDishForm({
      name: '',
      description: '',
      price: '',
      image: '',
      category: 'executivos',
      available: true,
    })
  }

  const handleSaveDish = async () => {
    if (!dishForm.name || !dishForm.description || !dishForm.price) {
      alert('Preencha todos os campos obrigatórios')
      return
    }

    setSaving(true)
    try {
      const data = {
        ...dishForm,
        price: parseFloat(dishForm.price),
      }

      const url = editingDish ? `/api/dishes/${editingDish.id}` : '/api/dishes'
      const method = editingDish ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) throw new Error('Erro ao salvar prato')

      await fetchAllData()
      setShowDishModal(false)
      setEditingDish(null)
      resetDishForm()
      alert(editingDish ? 'Prato atualizado!' : 'Prato adicionado!')
    } catch (e) {
      console.error('Erro:', e)
      alert('Erro ao salvar prato')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteDish = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este prato?')) return

    try {
      const res = await fetch(`/api/dishes/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao excluir')
      await fetchAllData()
      alert('Prato excluído!')
    } catch (e) {
      alert('Erro ao excluir prato')
    }
  }

  const handleToggleAvailability = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/dishes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: !current }),
      })
      if (!res.ok) throw new Error('Erro ao atualizar')
      await fetchAllData()
    } catch (e) {
      alert('Erro ao atualizar disponibilidade')
    }
  }

  const handleEditDish = (dish: typeof dishes[0]) => {
    setEditingDish(dish)
    setDishForm({
      name: dish.name,
      description: dish.description,
      price: dish.price.toString(),
      image: dish.image || '',
      category: dish.category,
      available: dish.available,
    })
    setShowDishModal(true)
  }

  const handleSaveDailyMenu = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/daily-menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dailyMenu),
      })
      if (!res.ok) throw new Error('Erro ao salvar')
      await fetchAllData()
      alert('Cardápio do dia salvo!')
    } catch (e) {
      alert('Erro ao salvar cardápio do dia')
    } finally {
      setSaving(false)
    }
  }

  const handleAddDailyMenuItem = (section: 'bases' | 'proteins' | 'sides') => {
    const name = prompt(`Nome do novo item para ${section === 'bases' ? 'Bases' : section === 'proteins' ? 'Proteínas' : 'Acompanhamentos'}:`)
    if (!name) return

    const id = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')
    const newItem = { id, name, available: true, sortOrder: dailyMenu[section].length }

    if (dailyMenu[section].some(i => i.id === id)) {
      alert('Já existe um item com esse nome!')
      return
    }

    setDailyMenu({
      ...dailyMenu,
      [section]: [...dailyMenu[section], newItem],
    })
  }

  const handleToggleDailyItem = (section: 'bases' | 'proteins' | 'sides', itemId: string) => {
    setDailyMenu({
      ...dailyMenu,
      [section]: dailyMenu[section].map(i => 
        i.id === itemId ? { ...i, available: !i.available } : i
      ),
    })
  }

  const handleEditDailyItem = (section: 'bases' | 'proteins' | 'sides', itemId: string) => {
    const item = dailyMenu[section].find(i => i.id === itemId)
    if (!item) return

    const newName = prompt(`Editar ${section === 'bases' ? 'Base' : section === 'proteins' ? 'Proteína' : 'Acompanhamento'}:`, item.name)
    if (!newName || !newName.trim()) return

    const trimmedName = newName.trim()
    const newId = trimmedName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')

    if (dailyMenu[section].some(i => i.id === newId && i.id !== itemId)) {
      alert('Já existe um item com esse nome!')
      return
    }

    setDailyMenu({
      ...dailyMenu,
      [section]: dailyMenu[section].map(i => 
        i.id === itemId ? { ...i, name: trimmedName, id: newId } : i
      ),
    })
  }

  const handleDeleteDailyItem = (section: 'bases' | 'proteins' | 'sides', itemId: string) => {
    if (!confirm('Tem certeza que deseja excluir este item?')) return
    setDailyMenu({
      ...dailyMenu,
      [section]: dailyMenu[section].filter(i => i.id !== itemId),
    })
  }

  const handleSaveSettings = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (!res.ok) throw new Error('Erro ao salvar')
      await fetchAllData()
      alert('Configurações salvas!')
    } catch (e) {
      alert('Erro ao salvar configurações')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    const newPass = prompt('Nova senha (mín. 6 caracteres):')
    if (!newPass || newPass.length < 6) {
      alert('Senha deve ter pelo menos 6 caracteres')
      return
    }
    
    try {
      const res = await fetch('/api/settings/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPass }),
      })
      if (!res.ok) throw new Error('Erro ao alterar senha')
      alert('Senha alterada! Use a nova senha no próximo login.')
    } catch (e) {
      alert('Erro ao alterar senha')
    }
  }

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error('Erro ao atualizar')
      await fetchAllData()
    } catch (e) {
      alert('Erro ao atualizar status')
    }
  }

  const handleValidatePixProof = async (orderId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/orders/${orderId}/pix-proof`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) throw new Error('Erro ao validar comprovante')
      await fetchAllData()
      alert(action === 'approve' ? 'Comprovante aprovado! Pedido enviado para preparação.' : 'Comprovante rejeitado.')
    } catch (e) {
      alert('Erro ao validar comprovante')
    }
  }

  if (!adminOpen) return null

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Store },
    { id: 'menu', label: 'Cardápio', icon: Utensils },
    { id: 'marmitas', label: 'Marmitas do Dia', icon: Calendar },
    { id: 'settings', label: 'Configurações', icon: Settings },
    { id: 'orders', label: 'Pedidos', icon: History },
  ]

  return (
    <>
      <div 
        className="cart-overlay open" 
        onClick={closeAdmin}
        aria-hidden="true"
      />
      <aside className="admin-sidebar open flex flex-col" aria-label="Painel administrativo">
        <div className="flex items-center justify-between p-4 border-b border-card-border sticky top-0 bg-white z-10">
          <h3 className="font-display font-bold text-xl text-brand-dark">Painel Admin</h3>
          <button onClick={closeAdmin} className="p-2 rounded-xl text-brand-dark hover:bg-brand-cream transition-colors" aria-label="Fechar painel">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-card-border px-4">
          <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide" role="tablist">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id as typeof activeTab)}
                className={`admin-tab px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === id
                    ? 'text-brand-green border-brand-green'
                    : 'text-brand-brown/60 border-transparent hover:text-brand-brown hover:border-card-border'
                }`}
              >
                <Icon className="w-4 h-4 inline mr-1" /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Dashboard */}
          {activeTab === 'dashboard' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-brand-cream rounded-xl border border-card-border">
                  <p className="text-sm text-brand-brown/60">Status da Loja</p>
                  <p className={`font-heading font-bold text-2xl ${isStoreOpen ? 'text-brand-green' : 'text-red-500'} flex items-center gap-2`}>
                    <span className={`w-3 h-3 rounded-full ${isStoreOpen ? 'bg-brand-green' : 'bg-red-500'}`}></span>
                    {isStoreOpen ? 'Aberta' : 'Fechada'}
                  </p>
                </div>
                <div className="p-4 bg-brand-cream rounded-xl border border-card-border">
                  <p className="text-sm text-brand-brown/60">Pedidos Hoje</p>
                  <p className="font-heading font-bold text-2xl text-brand-brown">
                    {orders.filter(o => new Date(o.createdAt).toDateString() === new Date().toDateString()).length}
                  </p>
                </div>
                <div className="p-4 bg-brand-cream rounded-xl border border-card-border">
                  <p className="text-sm text-brand-brown/60">Faturamento Hoje</p>
                  <p className="font-heading font-bold text-2xl text-brand-green">
                    {formatPrice(
                      orders
                        .filter(o => new Date(o.createdAt).toDateString() === new Date().toDateString())
                        .reduce((sum, o) => sum + o.total, 0)
                    )}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-white rounded-xl border border-card-border">
                <h4 className="font-semibold text-brand-brown mb-4 flex items-center gap-2">
                  <Power className="w-5 h-5" /> Controle da Loja
                </h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-brand-brown">Loja aberta para pedidos</p>
                    <p className="text-sm text-brand-brown/60">Clientes podem fazer pedidos quando ativado</p>
                  </div>
                  <button
                    onClick={toggleStoreStatus}
                    className={`btn-primary px-6 py-2 ${!isStoreOpen ? 'bg-brand-dark' : ''}`}
                  >
                    <Power className="w-4 h-4 mr-2" />
                    {isStoreOpen ? 'Fechar Loja' : 'Abrir Loja'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Cardápio */}
          {activeTab === 'menu' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h4 className="font-semibold text-brand-brown flex items-center gap-2">
                  <Utensils className="w-5 h-5" /> Gerenciar Pratos
                </h4>
                <button onClick={() => { setEditingDish(null); resetDishForm(); setShowDishModal(true); }} className="btn-primary">
                  <Plus className="w-4 h-4 mr-2" /> Novo Prato
                </button>
              </div>
              <div className="space-y-3 max-h-80 overflow-y-auto" id="adminDishesList">
                {dishes.length === 0 ? (
                  <p className="text-center text-brand-brown/60 py-8">Nenhum prato cadastrado</p>
                ) : (
                  dishes.map(dish => (
                    <div key={dish.id} className="flex items-center gap-4 p-3 bg-brand-cream rounded-xl border border-card-border">
                      <img 
                        src={dish.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop'} 
                        alt={dish.name} 
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h5 className="font-semibold text-brand-dark truncate">{dish.name}</h5>
                          <span className={`badge ${dish.available ? 'badge-available' : 'badge-unavailable'}`}>
                            {dish.available ? 'Disponível' : 'Indisponível'}
                          </span>
                          <span className="badge bg-blue-100 text-blue-800 text-xs">
                            {dish.category === 'executivos' ? 'Executivos' : dish.category === 'bebidas' ? 'Bebidas' : 'Sobremesas'}
                          </span>
                        </div>
                        <p className="text-sm text-brand-brown/60 truncate">{dish.description}</p>
                        <p className="font-bold text-brand-green">R$ {formatPrice(dish.price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleEditDish(dish)} className="btn-ghost p-2" aria-label={`Editar ${dish.name}`}>
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleToggleAvailability(dish.id, dish.available)} className="btn-ghost p-2" aria-label={dish.available ? 'Desativar' : 'Ativar'}>
                          {dish.available ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button onClick={() => handleDeleteDish(dish.id)} className="btn-ghost p-2 text-red-500 hover:bg-red-50" aria-label={`Excluir ${dish.name}`}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Marmitas do Dia */}
          {activeTab === 'marmitas' && (
            <div>
              <h4 className="font-semibold text-brand-brown mb-2 flex items-center gap-2">
                <Calendar className="w-5 h-5" /> Cardápio do Dia (Marmitas)
              </h4>
              <p className="text-sm text-brand-brown/60 mb-6">Marque os itens disponíveis para hoje. Itens desmarcados ficam ocultos para o cliente.</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6" id="adminDailyMenu">
                {(['bases', 'proteins', 'sides'] as const).map(section => {
                  const Icon = section === 'bases' ? Utensils : section === 'proteins' ? Star : Salad
                  const label = section === 'bases' ? 'Bases' : section === 'proteins' ? 'Proteínas' : 'Acompanhamentos'
                  return (
                    <div key={section} className="bg-brand-cream rounded-xl p-4">
                      <h5 className="font-semibold text-brand-brown mb-3 flex items-center gap-2">
                        <Icon className="w-5 h-5" /> {label}
                      </h5>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {dailyMenu[section].map(item => (
                          <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg bg-white border border-card-border hover:border-brand-yellow/50 transition-colors">
                            <input
                              type="checkbox"
                              className="checkbox-custom w-5 h-5 flex-shrink-0"
                              checked={item.available}
                              onChange={() => handleToggleDailyItem(section, item.id)}
                            />
                            <span className="font-medium text-brand-brown flex-1 min-w-0 truncate">{item.name}</span>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button onClick={() => handleEditDailyItem(section, item.id)} className="btn-ghost p-1.5 text-sm" aria-label={`Editar ${item.name}`} title="Editar">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleDeleteDailyItem(section, item.id)} className="btn-ghost p-1.5 text-sm text-red-500 hover:bg-red-50" aria-label={`Excluir ${item.name}`} title="Excluir">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button onClick={() => handleAddDailyMenuItem(section)} className="btn-ghost w-full mt-3 text-sm">
                        <Plus className="w-4 h-4 mr-1" /> Adicionar {label.slice(0, -1)}
                      </button>
                    </div>
                  )
                })}
              </div>
              <button onClick={handleSaveDailyMenu} className="btn-primary w-full sm:w-auto" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Salvar Cardápio do Dia
              </button>
            </div>
          )}

          {/* Configurações */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="p-4 bg-white rounded-xl border border-card-border">
                <h4 className="font-semibold text-brand-brown mb-4 flex items-center gap-2">
                  <Truck className="w-5 h-5" /> Taxa de Entrega
                </h4>
                <div className="flex items-center gap-4">
                  <label className="label-field mb-0 mr-2">Valor:</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="input-field w-32 text-center"
                    value={settings.deliveryFee}
                    onChange={(e) => setSettings({ ...settings, deliveryFee: parseFloat(e.target.value) || 0 })}
                  />
                  <span className="text-sm text-brand-brown/60">Deixe 0 para entrega grátis</span>
                </div>
              </div>

              <div className="p-4 bg-white rounded-xl border border-card-border">
                <h4 className="font-semibold text-brand-brown mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" /> WhatsApp da Loja
                </h4>
                <input
                  type="tel"
                  className="input-field max-w-xs"
                  value={settings.whatsappNumber}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  placeholder="5583921506983"
                />
                <p className="text-xs text-brand-brown/60 mt-1">Apenas números com DDD e código do país (55)</p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-card-border">
                <h4 className="font-semibold text-brand-brown mb-4 flex items-center gap-2">
                  <Key className="w-5 h-5" /> Chave Pix
                </h4>
                <div className="flex gap-3">
                  <input
                    type="text"
                    className="input-field flex-1"
                    value={settings.pixKey}
                    onChange={(e) => setSettings({ ...settings, pixKey: e.target.value })}
                    placeholder="70886719488"
                  />
                  <button onClick={handleSaveSettings} className="btn-primary flex-shrink-0" disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="p-4 bg-white rounded-xl border border-card-border">
                <h4 className="font-semibold text-brand-brown mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5" /> Senha do Admin
                </h4>
                <div className="flex gap-3">
                  <input
                    type="password"
                    className="input-field flex-1"
                    placeholder="Nova senha (mín. 6 caracteres)"
                    onKeyDown={(e) => e.key === 'Enter' && handleChangePassword()}
                  />
                  <button onClick={handleChangePassword} className="btn-primary flex-shrink-0">
                    Alterar
                  </button>
                </div>
                <p className="text-xs text-brand-brown/60 mt-1">Senha atual: <code className="bg-brand-cream px-2 py-1 rounded">admin123</code> (ALTERE EM PRODUÇÃO!)</p>
              </div>

              <button onClick={handleSaveSettings} className="btn-primary w-full sm:w-auto" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Salvar Configurações
              </button>
            </div>
          )}

          {/* Pedidos */}
          {activeTab === 'orders' && (
            <div>
              <h4 className="font-semibold text-brand-brown text-lg mb-4 flex items-center gap-2">
                <History className="w-5 h-5" /> Histórico de Pedidos
              </h4>
              <div className="space-y-3 max-h-[500px] overflow-y-auto" id="adminOrdersList">
                {orders.length === 0 ? (
                  <p className="text-center text-brand-brown/60 py-8">Nenhum pedido ainda</p>
                ) : (
                  orders.map(order => (
                    <div key={order.id} className="p-4 bg-white rounded-xl border border-card-border">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <p className="font-heading font-bold text-brand-brown">{order.orderNumber}</p>
                          <p className="text-sm text-brand-brown/60">{new Date(order.createdAt).toLocaleString('pt-BR')}</p>
                        </div>
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          order.status === 'NEW' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'PREPARING' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'READY' ? 'bg-purple-100 text-purple-800' :
                          order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {order.status === 'NEW' ? 'Novo' :
                           order.status === 'PREPARING' ? 'Preparando' :
                           order.status === 'READY' ? 'Pronto' :
                           order.status === 'DELIVERED' ? 'Entregue' : 'Cancelado'}
                        </span>
                      </div>
                      <p className="text-sm text-brand-brown/70 mb-2">{order.customerName} - {order.customerPhone}</p>
                      <p className="text-sm text-brand-brown/60 mb-3">{order.items.length} item(s) - {formatPrice(order.total)}</p>
                      {order.paymentMethod === 'pix' && order.status === 'NEW' && (
                        <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                          <div className="flex items-start gap-2 mb-2">
                            <span className="text-amber-600 text-xs font-medium">⏳ Aguardando comprovante Pix</span>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleValidatePixProof(order.id, 'approve')} className="flex-1 btn-ghost text-xs text-green-600 border-green-200 hover:bg-green-50 border">Aprovar</button>
                            <button onClick={() => handleValidatePixProof(order.id, 'reject')} className="flex-1 btn-ghost text-xs text-red-600 border-red-200 hover:bg-red-50 border">Rejeitar</button>
                          </div>
                        </div>
                      )}
                      <div className="flex gap-2">
                        {['NEW', 'PREPARING', 'READY'].includes(order.status) && (
                          <>
                            <button onClick={() => handleUpdateOrderStatus(order.id, 'PREPARING')} className="btn-ghost text-sm flex-1">Preparando</button>
                            <button onClick={() => handleUpdateOrderStatus(order.id, 'READY')} className="btn-ghost text-sm flex-1">Pronto</button>
                            <button onClick={() => handleUpdateOrderStatus(order.id, 'DELIVERED')} className="btn-ghost text-sm flex-1">Entregue</button>
                          </>
                        )}
                        <button onClick={() => handleUpdateOrderStatus(order.id, 'CANCELLED')} className="btn-ghost text-sm flex-1 text-red-500 hover:bg-red-50 border-red-300">Cancelar</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Modal Prato */}
      {showDishModal && (
        <>
          <div className="modal-overlay open" onClick={() => { setShowDishModal(false); resetDishForm(); }} aria-hidden="true" />
          <div className="modal-overlay open" role="dialog" aria-modal="true" aria-labelledby="dishModalTitle">
            <div className="modal-content max-w-2xl">
              <div className="p-6 border-b border-card-border flex items-center justify-between">
                <h3 id="dishModalTitle" className="font-display font-bold text-xl text-brand-dark">{editingDish ? 'Editar Prato' : 'Novo Prato'}</h3>
                <button onClick={() => { setShowDishModal(false); resetDishForm(); }} className="p-2 rounded-xl text-brand-dark hover:bg-brand-cream transition-colors" aria-label="Fechar">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleSaveDish(); }} className="p-6 space-y-4">
                <input type="hidden" value={editingDish?.id || ''} />
                
                <div>
                  <label htmlFor="dishName" className="label-field">Nome do Prato *</label>
                  <input
                    type="text"
                    id="dishName"
                    className="input-field"
                    value={dishForm.name}
                    onChange={(e) => setDishForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                    placeholder="Ex: Parmegiana de Carne"
                  />
                </div>
                
                <div>
                  <label htmlFor="dishDescription" className="label-field">Descrição *</label>
                  <textarea
                    id="dishDescription"
                    className="input-field min-h-[80px] resize-none"
                    value={dishForm.description}
                    onChange={(e) => setDishForm(prev => ({ ...prev, description: e.target.value }))}
                    required
                    placeholder="Acompanha arroz, feijão, fritas e salada"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="dishPrice" className="label-field">Preço (R$) *</label>
                    <input
                      type="number"
                      id="dishPrice"
                      step="0.01"
                      min="0"
                      className="input-field"
                      value={dishForm.price}
                      onChange={(e) => setDishForm(prev => ({ ...prev, price: e.target.value }))}
                      required
                      placeholder="29.90"
                    />
                  </div>
                  <div>
                    <label htmlFor="dishImage" className="label-field">URL da Imagem</label>
                    <input
                      type="url"
                      id="dishImage"
                      className="input-field"
                      value={dishForm.image}
                      onChange={(e) => setDishForm(prev => ({ ...prev, image: e.target.value }))}
                      placeholder="https://exemplo.com/foto.jpg"
                    />
                    <p className="text-xs text-brand-brown/60 mt-1">Deixe vazio para usar placeholder</p>
                  </div>
                </div>
                
                <div>
                  <label className="label-field">Categoria</label>
                  <div className="flex gap-2" role="radiogroup" aria-label="Categoria do prato">
                    {(['executivos', 'bebidas', 'sobremesas'] as const).map(cat => (
                      <label key={cat} className={`payment-option flex-1 text-center ${dishForm.category === cat ? 'selected' : ''}`}>
                        <input
                          type="radio"
                          name="dishCat"
                          value={cat}
                          checked={dishForm.category === cat}
                          onChange={() => setDishForm(prev => ({ ...prev, category: cat }))}
                        />
                        <div className="py-2">
                          {cat === 'executivos' && <Utensils className="w-5 h-5 mx-auto mb-1" />}
                          {cat === 'bebidas' && <Coffee className="w-5 h-5 mx-auto mb-1" />}
                          {cat === 'sobremesas' && <IceCream className="w-5 h-5 mx-auto mb-1" />}
                          <div className="text-sm">{cat.charAt(0).toUpperCase() + cat.slice(1)}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="dishAvailable"
                    className="checkbox-custom w-5 h-5"
                    checked={dishForm.available}
                    onChange={(e) => setDishForm(prev => ({ ...prev, available: e.target.checked }))}
                  />
                  <label htmlFor="dishAvailable" className="text-sm text-brand-brown">Disponível para venda</label>
                </div>
                
                <div className="flex justify-end gap-3 pt-4 border-t border-card-border">
                  <button type="button" onClick={() => { setShowDishModal(false); resetDishForm(); }} className="btn-secondary">Cancelar</button>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Salvar Prato
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  )
}