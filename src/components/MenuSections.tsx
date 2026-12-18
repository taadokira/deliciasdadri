'use client'

import { useApp } from '@/app/providers'
import { ExecutivosSection } from './ExecutivosSection'
import { MarmitasSection } from './MarmitasSection'
import { BebidasSection } from './BebidasSection'
import { SobremesasSection } from './SobremesasSection'

export function MenuSections() {
  const { currentCategory } = useApp()

  return (
    <div className="max-w-7xl mx-auto" id="menu">
      <section id="panel-all" className="menu-panel" role="tabpanel" aria-labelledby="tab-all">
        <ExecutivosSection />
        <MarmitasSection />
        <BebidasSection />
        <SobremesasSection />
      </section>
      
      <section id="panel-executivos" className={`menu-panel ${currentCategory !== 'executivos' && currentCategory !== 'all' ? 'hidden' : ''}`} role="tabpanel" aria-labelledby="tab-executivos">
        <ExecutivosSection />
      </section>
      
      <section id="panel-marmitas" className={`menu-panel ${currentCategory !== 'marmitas' && currentCategory !== 'all' ? 'hidden' : ''}`} role="tabpanel" aria-labelledby="tab-marmitas">
        <MarmitasSection />
      </section>
      
      <section id="panel-bebidas" className={`menu-panel ${currentCategory !== 'bebidas' && currentCategory !== 'all' ? 'hidden' : ''}`} role="tabpanel" aria-labelledby="tab-bebidas">
        <BebidasSection />
      </section>
      
      <section id="panel-sobremesas" className={`menu-panel ${currentCategory !== 'sobremesas' && currentCategory !== 'all' ? 'hidden' : ''}`} role="tabpanel" aria-labelledby="tab-sobremesas">
        <SobremesasSection />
      </section>
    </div>
  )
}