'use client'

import { useApp } from '@/app/providers'
import { CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'

export function ToastContainer() {
  const { settings } = useApp()
  // Toast notifications são gerenciadas via window.dispatchEvent
  // Este componente é um placeholder para compatibilidade
  return null
}

// Função global para mostrar toasts
if (typeof window !== 'undefined') {
  (window as any).showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const container = document.getElementById('toastContainer')
    if (!container) return

    const icons = {
      success: CheckCircle,
      error: AlertCircle,
      warning: AlertTriangle,
      info: Info,
    }

    const classes = {
      success: 'toast-success',
      error: 'toast-error',
      warning: 'toast-warning',
      info: 'toast-info',
    }

    const toast = document.createElement('div')
    toast.className = `toast ${classes[type] || 'toast-info'} flex items-center gap-3`
    toast.innerHTML = `
      <${icons[type]?.name || 'Info'} class="w-5 h-5 flex-shrink-0" />
      <span class="font-medium">${message}</span>
    `
    
    container.appendChild(toast)
    
    // Animar entrada
    requestAnimationFrame(() => toast.classList.add('show'))
    
    // Remover após 4 segundos
    setTimeout(() => {
      toast.classList.remove('show')
      setTimeout(() => toast.remove(), 300)
    }, 4000)
  }
}