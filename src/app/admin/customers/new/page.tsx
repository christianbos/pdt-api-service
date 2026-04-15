'use client'

import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { showSuccess, showError } from '@/lib/toast'
import CustomerForm from '@/components/CustomerForm'
import { CreateCustomerRequest, UpdateCustomerRequest } from '@/types/customer'

export default function NewCustomerPage() {
  const router = useRouter()

  const handleSubmit = async (data: CreateCustomerRequest | UpdateCustomerRequest) => {
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.NEXT_PUBLIC_API_KEY || ''
        },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        showSuccess('Cliente creado exitosamente')
        router.push('/admin/customers')
      } else {
        const error = await response.json()
        showError('Error al crear el cliente: ' + error.error)
      }
    } catch (error) {
      console.error('Error:', error)
      showError('Error al crear el cliente')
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
            <h1 className="h3 mb-0 fw-bold">Nuevo Cliente</h1>
            <small className="text-muted">Completa la información para crear un nuevo cliente en el sistema</small>
          </div>
        </div>
      </div>

      <CustomerForm
        onSubmit={handleSubmit}
        submitLabel="Crear Cliente"
      />
    </div>
  )
}
