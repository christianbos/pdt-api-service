'use client'

import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { showSuccess, showError } from '@/lib/toast'
import StoreForm from '@/components/StoreForm'
import { CreateStoreRequest, UpdateStoreRequest } from '@/types/store'

export default function NewStorePage() {
  const router = useRouter()

  const handleSubmit = async (data: CreateStoreRequest | UpdateStoreRequest) => {
    try {
      const response = await fetch('/api/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.NEXT_PUBLIC_API_KEY || ''
        },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        showSuccess('Tienda creada exitosamente')
        router.push('/admin/stores')
      } else {
        const error = await response.json()
        showError('Error al crear la tienda: ' + error.error)
      }
    } catch (error) {
      console.error('Error:', error)
      showError('Error al crear la tienda')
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
            <h1 className="h3 mb-0 fw-bold">Nueva Tienda</h1>
            <small className="text-muted">Completa la información para crear una nueva tienda en el sistema</small>
          </div>
        </div>
      </div>

      <StoreForm
        onSubmit={handleSubmit}
        submitLabel="Crear Tienda"
      />
    </div>
  )
}
