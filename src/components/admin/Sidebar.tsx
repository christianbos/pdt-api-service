'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, CreditCard, Users, Package, Store, Upload, ChevronLeft, ChevronRight } from 'lucide-react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/cards', label: 'Cartas', icon: CreditCard },
  { href: '/admin/customers', label: 'Clientes', icon: Users },
  { href: '/admin/orders', label: 'Ordenes', icon: Package },
  { href: '/admin/stores', label: 'Tiendas', icon: Store },
  { href: '/admin/import', label: 'Importar', icon: Upload },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()

  const isActive = (item: typeof navItems[0]) => {
    if (item.exact) return pathname === item.href
    return pathname.startsWith(item.href)
  }

  return (
    <aside className={`pdt-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-logo">
        <div className="gradient-bg text-white rounded p-2 d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}>
          <CreditCard size={20} />
        </div>
        <span className="logo-text">PDT Grading</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <div key={item.href} className="nav-item">
            <Link
              href={item.href}
              className={`nav-link ${isActive(item) ? 'active' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={20} className="nav-icon" />
              <span className="nav-label">{item.label}</span>
            </Link>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer d-none d-xl-block">
        <button
          onClick={onToggle}
          className="nav-link w-100 border-0 bg-transparent"
          style={{ cursor: 'pointer' }}
        >
          {collapsed ? <ChevronRight size={20} className="nav-icon" /> : <ChevronLeft size={20} className="nav-icon" />}
          <span className="nav-label">Colapsar</span>
        </button>
      </div>
    </aside>
  )
}

interface MobileSidebarProps {
  open: boolean
  onClose: () => void
}

export function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const pathname = usePathname()

  const isActive = (item: typeof navItems[0]) => {
    if (item.exact) return pathname === item.href
    return pathname.startsWith(item.href)
  }

  if (!open) return null

  return (
    <>
      <div className="pdt-offcanvas-backdrop" onClick={onClose} />
      <div className="pdt-offcanvas-sidebar">
        <div className="sidebar-logo" style={{ padding: '1.25rem', borderBottom: '1px solid var(--pdt-border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="gradient-bg text-white rounded p-2 d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}>
            <CreditCard size={20} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>PDT Grading</span>
        </div>
        <nav style={{ padding: '0.75rem' }}>
          {navItems.map((item) => (
            <div key={item.href} style={{ marginBottom: 2 }}>
              <Link
                href={item.href}
                className={`nav-link ${isActive(item) ? 'active' : ''}`}
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.625rem 0.875rem',
                  borderRadius: '0.5rem',
                  color: isActive(item) ? 'var(--pdt-primary)' : 'var(--pdt-text-secondary)',
                  fontWeight: isActive(item) ? 600 : 500,
                  fontSize: '0.875rem',
                  textDecoration: 'none',
                  background: isActive(item) ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Link>
            </div>
          ))}
        </nav>
      </div>
    </>
  )
}
