'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import CardForm from '@/components/CardForm'
import { Card, CreateCardRequest } from '@/types/card'
import { CardImageGallery } from '@/components/admin/CardImageGallery'
import { BatchImageUploader } from '@/components/admin/BatchImageUploader'
import { showSuccess, showError } from '@/lib/toast'
import { Pencil, FileText, Image } from 'lucide-react'

interface PageProps {
  params: Promise<{ certificationNumber: string }>
}

export default function EditCardPage({ params }: PageProps) {
  const router = useRouter()
  const [card, setCard] = useState<Card | null>(null)
  const [loading, setLoading] = useState(true)
  const [certificationNumber, setCertificationNumber] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'info' | 'images'>('info')

  useEffect(() => {
    const fetchParams = async () => {
      const resolvedParams = await params
      setCertificationNumber(resolvedParams.certificationNumber)
    }
    fetchParams()
  }, [params])

  const fetchCard = useCallback(async () => {
    try {
      const response = await fetch(`/api/cards/${certificationNumber}`, {
        headers: {
          'x-api-key': process.env.NEXT_PUBLIC_API_KEY || ''
        }
      })

      if (response.ok) {
        const cardData = await response.json()
        setCard(cardData)
      } else {
        showError('Carta no encontrada')
        router.push('/admin')
      }
    } catch (error) {
      console.error('Error:', error)
      showError('Error al cargar la carta')
      router.push('/admin')
    } finally {
      setLoading(false)
    }
  }, [certificationNumber, router])

  useEffect(() => {
    if (certificationNumber) {
      fetchCard()
    }
  }, [certificationNumber, fetchCard])

  const handleSubmit = async (data: CreateCardRequest) => {
    try {
      const response = await fetch(`/api/cards/${certificationNumber}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.NEXT_PUBLIC_API_KEY || ''
        },
        body: JSON.stringify(data)
      })

      if (response.ok) {
        showSuccess('Carta actualizada exitosamente')
        router.push('/admin')
      } else {
        const error = await response.json()
        showError('Error al actualizar la carta: ' + error.error)
      }
    } catch (error) {
      console.error('Error:', error)
      showError('Error al actualizar la carta')
    }
  }

  if (loading) {
    return (
      <div className="p-5">
        <div className="d-flex flex-column align-items-center justify-content-center" style={{height: '300px'}}>
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5>Cargando carta...</h5>
        </div>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="text-center p-5">
        <div className="h5">Carta no encontrada</div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="mb-4">
        <div className="d-flex align-items-center mb-3">
          <div className="gradient-bg text-white rounded p-2 me-3">
            <Pencil size={20} />
          </div>
          <div>
            <h1 className="h3 mb-0 fw-bold">
              Editar Carta #{card.certificationNumber}
            </h1>
            <small className="text-muted">
              Modifica la información de la carta: {card.name}
            </small>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            type="button"
            className={`nav-link ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            <FileText size={16} className="me-1" />
            Información de la Carta
          </button>
        </li>
        <li className="nav-item">
          <button 
            type="button"
            className={`nav-link ${activeTab === 'images' ? 'active' : ''}`}
            onClick={() => setActiveTab('images')}
          >
            <Image size={16} className="me-1" />
            Gestión de Imágenes
          </button>
        </li>
      </ul>

      {/* Contenido de tabs */}
      {activeTab === 'info' ? (
        <CardForm
          initialData={card}
          onSubmit={handleSubmit}
          submitLabel="Actualizar Carta"
        />
      ) : (
        <div className="space-y-4">
          {/* Galería de imágenes existentes */}
          <CardImageGallery 
            images={card.images}
            certificationNumber={card.certificationNumber}
            onImageDeleted={fetchCard}
          />
          
          {/* Uploader por lotes */}
          <div className="mt-4">
            <BatchImageUploader 
              certificationNumber={card.certificationNumber}
              onUploadComplete={() => fetchCard()}
            />
          </div>
        </div>
      )}
    </div>
  )
}