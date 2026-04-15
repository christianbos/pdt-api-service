'use client'

import { useRouter } from 'next/navigation'
import QuickCardForm from '@/components/QuickCardForm'
import { CreateCardRequest } from '@/types/card'
import { Plus } from 'lucide-react'
import { showSuccess, showError } from '@/lib/toast'

export default function NewCardPage() {
  const router = useRouter()

  const handleSubmit = async (data: CreateCardRequest) => {
    const response = await fetch('/api/cards', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.NEXT_PUBLIC_API_KEY || ''
      },
      body: JSON.stringify(data)
    })

    if (response.ok) {
      showSuccess('Carta creada exitosamente')
      router.push(`/admin/cards/${data.certificationNumber}/edit`)
    } else {
      const errorData = await response.json().catch(() => null)
      throw new Error(errorData?.error || 'Error al crear la carta')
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
            <h1 className="h3 mb-0 fw-bold">Nueva Carta</h1>
            <small className="text-muted">Registra una nueva carta con los datos basicos. Puedes completar los detalles de gradeo despues.</small>
          </div>
        </div>
      </div>

      <QuickCardForm onSubmit={handleSubmit} />
    </div>
  )
}
