'use client'

import { OrderStatus, ORDER_STATUS_METADATA } from '@/types/order'

interface StatusBadgeProps {
  status: OrderStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const metadata = ORDER_STATUS_METADATA[status]

  const getStatusStyle = (status: OrderStatus): { bg: string; color: string } => {
    switch (status) {
      case 'pending': return { bg: '#F1F5F9', color: '#64748B' }
      case 'received': return { bg: '#EFF6FF', color: '#2563EB' }
      case 'processing': return { bg: '#FFFBEB', color: '#D97706' }
      case 'completed': return { bg: '#F0FDF4', color: '#16A34A' }
      case 'shipped': return { bg: '#F5F3FF', color: '#7C3AED' }
      case 'delivered': return { bg: '#F0FDF4', color: '#166534' }
      default: return { bg: '#F1F5F9', color: '#64748B' }
    }
  }

  const style = getStatusStyle(status)
  const sizeClass = size === 'sm' ? 'badge' : 'badge fs-6'

  return (
    <span
      className={sizeClass}
      style={{ background: style.bg, color: style.color, fontWeight: 600 }}
      title={metadata.description}
    >
      {metadata.title}
    </span>
  )
}
