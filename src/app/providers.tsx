'use client'

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'

// Tipos
interface Dish {
  id: string
  name: string
  description: string
  price: number
  image: string | null
  category: 'executivos' | 'bebidas' | 'sobremesas'
  available: boolean
}

interface DailyMenuItem {
  id: string
  name: string
  section: 'bases' | 'proteins' | 'sides'
  available: boolean
}

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  image: string | null
  category: string
  isMarmita?: boolean
  marmitaData?: {
    size: 'P' | 'M' | 'G'
    selections: { bases: string[]; proteins: string[]; sides: string[] }
    notes: string
  }
}

interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  items: CartItem[]
  deliveryType: 'delivery' | 'pickup'
  address?: { street: string; neighborhood: string; city: string; reference: string }
  paymentMethod: 'pix' | 'card' | 'cash'
  cardType?: 'credit' | 'debit'
  cashChange?: string
  notes?: string
  subtotal: number
  deliveryFee: number
  total: number
  status: string
  createdAt: string
}

interface Settings {
  whatsappNumber: string
  pixKey: string
  deliveryFee: number
  freeDeliveryMin: number
  storeOpen: boolean
  openHour: number
  closeHourLunch: number
  openHourDinner: number
  closeHourDinner: number
  workingDays: number[]
}

interface AppState {
  // Data
  dishes: Dish[]
  dailyMenu: { bases: DailyMenuItem[]; proteins: DailyMenuItem[]; sides: DailyMenuItem[] }
  orders: Order[]
  settings: Settings
  
  // UI State
  isStoreOpen: boolean
  currentCategory: string
  cart: CartItem[]
  cartOpen: boolean
  checkoutOpen: boolean
  checkoutStep: number
  checkoutData: {
    customerName: string
    customerPhone: string
    deliveryType: 'delivery' | 'pickup'
    address: { street: string; neighborhood: string; city: string; reference: string }
    paymentMethod: 'pix' | 'card' | 'cash'
    cardType: 'credit' | 'debit'
    cashChange: string
    orderNotes: string
    pixProof: File | null
  }
  adminOpen: boolean
  adminAuthenticated: boolean
  selectedMarmitaSize: 'P' | 'M' | 'G'
  marmitaSelections: { bases: string[]; proteins: string[]; sides: string[] }
  
  // Actions
  setDishes: (dishes: Dish[]) => void
  setDailyMenu: (menu: { bases: DailyMenuItem[]; proteins: DailyMenuItem[]; sides: DailyMenuItem[] }) => void
  setOrders: (orders: Order[]) => void
  setSettings: (settings: Settings) => void
  setIsStoreOpen: (open: boolean) => void
  setCurrentCategory: (category: string) => void
  toggleCart: () => void
  openCart: () => void
  closeCart: () => void
  addToCart: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  updateCartQuantity: (id: string, quantity: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  openCheckout: () => void
  closeCheckout: () => void
  setCheckoutStep: (step: number) => void
  updateCheckoutData: (data: Partial<AppState['checkoutData']>) => void
  resetCheckoutData: () => void
  toggleAdmin: () => void
  setAdminAuthenticated: (auth: boolean) => void
  setSelectedMarmitaSize: (size: 'P' | 'M' | 'G') => void
  toggleMarmitaSelection: (section: 'bases' | 'proteins' | 'sides', itemId: string) => void
  clearMarmitaSelections: () => void
  fetchAllData: () => Promise<void>
  placeOrder: () => Promise<{ success: boolean; orderNumber?: string; error?: string }>
  formatPrice: (value: number | string) => string
}

const initialSettings: Settings = {
  whatsappNumber: '5583921506983',
  pixKey: '70886719488',
  deliveryFee: 5.00,
  freeDeliveryMin: 50.00,
  storeOpen: true,
  openHour: 11,
  closeHourLunch: 15,
  openHourDinner: 18,
  closeHourDinner: 22,
  workingDays: [0, 1, 2, 4, 5, 6], // Domingo a Sábado, exceto Quarta (3)
}

const initialCheckoutData = {
  customerName: '',
  customerPhone: '',
  deliveryType: 'delivery' as const,
  address: { street: '', neighborhood: '', city: '', reference: '' },
  paymentMethod: 'pix' as const,
  cardType: 'credit' as const,
  cashChange: '',
  orderNotes: '',
  pixProof: null,
}

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [dishes, setDishes] = useState<Dish[]>([])
  const [dailyMenu, setDailyMenu] = useState<AppState['dailyMenu']>({ bases: [], proteins: [], sides: [] })
  const [orders, setOrders] = useState<Order[]>([])
  const [settings, setSettings] = useState<Settings>(initialSettings)
  const [isStoreOpen, setIsStoreOpen] = useState(true)
  const [currentCategory, setCurrentCategory] = useState('all')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutStep, setCheckoutStep] = useState(1)
  const [checkoutData, setCheckoutData] = useState(initialCheckoutData)
  const [adminOpen, setAdminOpen] = useState(false)
  const [adminAuthenticated, setAdminAuthenticated] = useState(false)
  const [selectedMarmitaSize, setSelectedMarmitaSize] = useState<'P' | 'M' | 'G'>('G')
  const [marmitaSelections, setMarmitaSelections] = useState({ bases: [], proteins: [], sides: [] })

  // Carregar dados do localStorage na inicialização
  useEffect(() => {
    loadFromStorage()
    fetchAllData()
  }, [])

  // Verificar horário de funcionamento a cada minuto
  useEffect(() => {
    const interval = setInterval(checkStoreHours, 60000)
    checkStoreHours()
    return () => clearInterval(interval)
  }, [])

  const loadFromStorage = () => {
    try {
      const storedCart = localStorage.getItem('dd_cart')
      if (storedCart) setCart(JSON.parse(storedCart))
      
      const storedName = localStorage.getItem('dd_customerName')
      const storedPhone = localStorage.getItem('dd_customerPhone')
      if (storedName) setCheckoutData(prev => ({ ...prev, customerName: storedName }))
      if (storedPhone) setCheckoutData(prev => ({ ...prev, customerPhone: storedPhone }))
      
      const adminAuth = sessionStorage.getItem('dd_admin_auth')
      if (adminAuth === 'true') setAdminAuthenticated(true)
    } catch (e) {
      console.warn('Erro ao carregar localStorage:', e)
    }
  }

  const saveCart = useCallback((newCart: CartItem[]) => {
    localStorage.setItem('dd_cart', JSON.stringify(newCart))
    setCart(newCart)
  }, [])

  const checkStoreHours = () => {
    const now = new Date()
    const day = now.getDay()
    const hour = now.getHours()
    const minute = now.getMinutes()
    const currentTime = hour * 60 + minute

    const isWorkingDay = settings.workingDays.includes(day)
    const isLunchTime = currentTime >= settings.openHour * 60 && currentTime < settings.closeHourLunch * 60
    const isDinnerTime = currentTime >= settings.openHourDinner * 60 && currentTime < settings.closeHourDinner * 60

    const shouldBeOpen = isWorkingDay && (isLunchTime || isDinnerTime)
    setIsStoreOpen(shouldBeOpen)
  }

  const fetchAllData = async () => {
    try {
      const [dishesRes, menuRes, ordersRes, settingsRes] = await Promise.all([
        fetch('/api/dishes'),
        fetch('/api/daily-menu'),
        fetch('/api/orders'),
        fetch('/api/settings'),
      ])

      if (dishesRes.ok) {
        const data = await dishesRes.json()
        setDishes(data)
      }
      if (menuRes.ok) {
        const data = await menuRes.json()
        setDailyMenu(data)
      }
      if (ordersRes.ok) {
        const data = await ordersRes.json()
        setOrders(data.orders || [])
      }
      if (settingsRes.ok) {
        const data = await settingsRes.json()
        setSettings(data)
        checkStoreHours()
      }
    } catch (e) {
      console.error('Erro ao buscar dados:', e)
    }
  }

  // Actions
  const toggleCart = () => setCartOpen(prev => !prev)
  const openCart = () => setCartOpen(true)
  const closeCart = () => setCartOpen(false)

  const addToCart = (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(i => 
        i.id === item.id && 
        (!item.isMarmita || JSON.stringify(i.marmitaData) === JSON.stringify(item.marmitaData))
      )
      
      let newCart: CartItem[]
      if (existingIndex >= 0) {
        newCart = prev.map((i, idx) => 
          idx === existingIndex ? { ...i, quantity: i.quantity + (item.quantity || 1) } : i
        )
      } else {
        newCart = [...prev, { ...item, quantity: item.quantity || 1 }]
      }
      
      saveCart(newCart)
      return newCart
    })
    openCart()
  }

  const updateCartQuantity = (id: string, quantity: number) => {
    setCart(prev => {
      const newCart = quantity <= 0 
        ? prev.filter(i => i.id !== id)
        : prev.map(i => i.id === id ? { ...i, quantity } : i)
      saveCart(newCart)
      return newCart
    })
  }

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const newCart = prev.filter(i => i.id !== id)
      saveCart(newCart)
      return newCart
    })
  }

  const clearCart = () => saveCart([])

  const openCheckout = () => {
    if (cart.length === 0) return
    if (!isStoreOpen) {
      alert('A loja está fechada no momento!')
      return
    }
    closeCart()
    setCheckoutStep(1)
    setCheckoutData(prev => ({
      ...prev,
      customerName: localStorage.getItem('dd_customerName') || '',
      customerPhone: localStorage.getItem('dd_customerPhone') || '',
      deliveryType: 'delivery',
      paymentMethod: 'pix',
    }))
    setCheckoutOpen(true)
  }

  const closeCheckout = () => {
    setCheckoutOpen(false)
    setCheckoutData(initialCheckoutData)
    setCheckoutStep(1)
  }

  const updateCheckoutData = (data: Partial<AppState['checkoutData']>) => {
    setCheckoutData(prev => ({ ...prev, ...data }))
  }

  const resetCheckoutData = () => {
    setCheckoutData(initialCheckoutData)
    setCheckoutStep(1)
  }

  const toggleAdmin = async () => {
    if (adminAuthenticated) {
      setAdminOpen(prev => !prev)
    } else {
      const password = prompt('Digite a senha do administrador:')
      if (!password) return
      
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        })
        
        if (res.ok) {
          sessionStorage.setItem('dd_admin_auth', 'true')
          setAdminAuthenticated(true)
          setAdminOpen(true)
        } else {
          alert('Senha incorreta!')
        }
      } catch (e) {
        alert('Erro ao conectar com o servidor')
      }
    }
  }

  const toggleStoreStatus = () => {
    setIsStoreOpen(prev => !prev)
  }

  const toggleMarmitaSelection = (section: 'bases' | 'proteins' | 'sides', itemId: string) => {
    setMarmitaSelections(prev => {
      const selections = [...prev[section]]
      const index = selections.indexOf(itemId)
      const limits = { bases: 1, proteins: 1, sides: { P: 1, M: 2, G: 3 }[selectedMarmitaSize] }
      
      if (index >= 0) {
        selections.splice(index, 1)
      } else if (selections.length < limits[section]) {
        selections.push(itemId)
      } else {
        alert(`Máximo de ${limits[section]} item(ns) para esta categoria`)
        return prev
      }
      
      return { ...prev, [section]: selections }
    })
  }

  const clearMarmitaSelections = () => {
    setMarmitaSelections({ bases: [], proteins: [], sides: [] })
  }

  const placeOrder = async () => {
    // Validação
    if (!checkoutData.customerName.trim()) return { success: false, error: 'Nome é obrigatório' }
    if (!checkoutData.customerPhone.trim()) return { success: false, error: 'Telefone é obrigatório' }
    if (checkoutData.deliveryType === 'delivery') {
      if (!checkoutData.address.street || !checkoutData.address.neighborhood || 
          !checkoutData.address.city || !checkoutData.address.reference) {
        return { success: false, error: 'Preencha todos os campos de endereço' }
      }
    }

    // Calcular totais
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const deliveryFee = checkoutData.deliveryType === 'pickup' ? 0 : 
      (subtotal >= settings.freeDeliveryMin ? 0 : settings.deliveryFee)
    const total = subtotal + deliveryFee

    const orderNumber = `#${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`

    const newOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber,
      customerName: checkoutData.customerName,
      customerPhone: checkoutData.customerPhone,
      items: cart,
      deliveryType: checkoutData.deliveryType,
      address: checkoutData.deliveryType === 'delivery' ? checkoutData.address : undefined,
      paymentMethod: checkoutData.paymentMethod,
      cardType: checkoutData.paymentMethod === 'card' ? checkoutData.cardType : undefined,
      cashChange: checkoutData.paymentMethod === 'cash' ? checkoutData.cashChange : undefined,
      notes: checkoutData.orderNotes,
      subtotal,
      deliveryFee,
      total,
      status: 'NEW',
      createdAt: new Date().toISOString(),
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      })

      if (!res.ok) throw new Error('Erro ao salvar pedido')

      // Limpar carrinho
      clearCart()
      
      // Salvar dados do cliente
      localStorage.setItem('dd_customerName', checkoutData.customerName)
      localStorage.setItem('dd_customerPhone', checkoutData.customerPhone)

      closeCheckout()
      return { success: true, orderNumber }
    } catch (e) {
      console.error('Erro ao fazer pedido:', e)
      return { success: false, error: 'Erro ao processar pedido' }
    }
  }

  // Função formatPrice disponível globalmente
  const formatPrice = (value: number | string): string => {
    const num = typeof value === 'number' ? value : parseFloat(String(value || 0))
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(num)
  }

  const value: AppState = {
    // Data
    dishes,
    dailyMenu,
    orders,
    settings,
    // UI State
    isStoreOpen,
    currentCategory,
    cart,
    cartOpen,
    checkoutOpen,
    checkoutStep,
    checkoutData,
    adminOpen,
    adminAuthenticated,
    selectedMarmitaSize,
    marmitaSelections,
    // Actions
    setDishes,
    setDailyMenu,
    setOrders,
    setSettings,
    setIsStoreOpen,
    setCurrentCategory,
    toggleCart,
    openCart,
    closeCart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    openCheckout,
    closeCheckout,
    setCheckoutStep,
    updateCheckoutData,
    resetCheckoutData,
    toggleAdmin,
    setAdminAuthenticated,
    toggleStoreStatus,
    setSelectedMarmitaSize,
    toggleMarmitaSelection,
    clearMarmitaSelections,
    fetchAllData,
    placeOrder,
    formatPrice,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp deve ser usado dentro de AppProvider')
  }
  return context
}