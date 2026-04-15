'use client'

import { useRouter } from 'next/navigation'
import OrderForm from '@/components/OrderForm'
import { CreateOrderRequest, UpdateOrderRequest } from '@/types/order'
import { showSuccess, showError } from '@/lib/toast'
import { Plus } from 'lucide-react'

export default function NewOrderPage() {
  const router = useRouter()

  const handleSubmit = async (data: CreateOrderRequest | UpdateOrderRequest) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.NEXT_PUBLIC_API_KEY || ''
        },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        showSuccess('Orden creada exitosamente')
        router.push('/admin/orders')
      } else {
        const error = await response.json()
        showError('Error al crear la orden: ' + error.error)
      }
    } catch (error) {
      console.error('Error:', error)
      showError('Error al crear la orden')
    }
  }

  return (
    <div className="p-4">
      <div className="mb-4">
        <div className="d-flex align-items-center mb-3">
          <div className="gradient-bg text-white rounded p-2 me-3">
            <Plus size={20} />
          </div>
          <div>
            <h1 className="h3 mb-0 fw-bold">Nueva Orden</h1>
            <small className="text-muted">Completa la información para crear una nueva orden en el sistema</small>
          </div>
        </div>
      </div>

      <OrderForm
        onSubmit={handleSubmit}
        submitLabel="Crear Orden"
      />
    </div>
  )
}
