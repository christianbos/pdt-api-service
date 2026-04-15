'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, Home } from 'lucide-react'

const labelMap: Record<string, string> = {
  admin: 'Admin',
  cards: 'Cartas',
  customers: 'Clientes',
  orders: 'Ordenes',
  stores: 'Tiendas',
  import: 'Importar',
  new: 'Nuevo',
  edit: 'Editar',
}

export function Breadcrumb() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length <= 1) return null

  const crumbs = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/')
    const label = labelMap[segment] || (segment.match(/^\d+$/) ? `#${segment}` : segment)
    const isLast = index === segments.length - 1

    return { href, label, isLast }
  })

  return (
    <nav className="pdt-breadcrumb">
      <Link href="/admin"><Home size={14} /></Link>
      {crumbs.map((crumb, i) => (
        <span key={crumb.href} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <ChevronRight size={12} className="separator" />
          {crumb.isLast ? (
            <span className="current">{crumb.label}</span>
          ) : (
            <Link href={crumb.href}>{crumb.label}</Link>
          )}
        </span>
      ))}
    </nav>
  )
}
