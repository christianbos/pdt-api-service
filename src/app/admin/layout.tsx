'use client'

import { useState } from 'react'
import { Sidebar, MobileSidebar } from '@/components/admin/Sidebar'
import { Breadcrumb } from '@/components/admin/Breadcrumb'
import { Menu, CreditCard } from 'lucide-react'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-vh-100" style={{ background: 'var(--pdt-surface)' }}>
      {/* Desktop sidebar */}
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      {/* Mobile sidebar */}
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Mobile header */}
      <div className="pdt-mobile-header">
        <button
          onClick={() => setMobileOpen(true)}
          className="btn btn-link p-0 text-dark"
          aria-label="Abrir menu"
        >
          <Menu size={24} />
        </button>
        <div className="d-flex align-items-center gap-2">
          <div className="gradient-bg text-white rounded p-1 d-flex align-items-center justify-content-center" style={{ width: 28, height: 28 }}>
            <CreditCard size={16} />
          </div>
          <span className="fw-bold" style={{ fontSize: '0.9rem' }}>PDT Grading</span>
        </div>
        <div style={{ width: 24 }} />
      </div>

      {/* Content area */}
      <main className={`pdt-content ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="p-3 p-lg-4">
          <Breadcrumb />
          <div className="bg-white rounded shadow-sm border">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
