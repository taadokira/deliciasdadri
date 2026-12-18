'use client'

import { useEffect } from 'react'
import { useApp } from './providers'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { CategoryTabs } from '@/components/CategoryTabs'
import { MenuSections } from '@/components/MenuSections'
import { CartSidebar } from '@/components/CartSidebar'
import { CheckoutModal } from '@/components/CheckoutModal'
import { AdminSidebar } from '@/components/AdminSidebar'
import { ToastContainer } from '@/components/ToastContainer'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { Footer } from '@/components/Footer'
export default function HomePage() {
  const { fetchAllData } = useApp()

  useEffect(() => {
    fetchAllData()
    // Lucide icons serão inicializados via useEffect nos componentes
  }, [fetchAllData])

  return (
    <>
      <Header />
      <Hero />
      <CategoryTabs />
      <main className="flex-1 px-4 py-6 md:py-10">
        <MenuSections />
      </main>
      <Footer />
      
      {/* Overlays & Modals */}
      <CartSidebar />
      <CheckoutModal />
      <AdminSidebar />
      <ToastContainer />
      <WhatsAppFloat />
    </>
  )
}