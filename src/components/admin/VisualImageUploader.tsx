'use client'

import { useState, useRef } from 'react'
import { ImageType, CardImages } from '@/types/card'
import { Camera, Trash2, Upload, Check } from 'lucide-react'
import { generateFirebaseStorageUrl } from '@/lib/imageUtils'
import { showSuccess, showError } from '@/lib/toast'

interface VisualImageUploaderProps {
  certificationNumber: number
  images?: CardImages
  onUploadComplete: () => void
}

type Side = 'front' | 'back'

const CORNER_LABELS: Record<string, string> = {
  topLeft: 'Superior Izquierda',
  topRight: 'Superior Derecha',
  bottomLeft: 'Inferior Izquierda',
  bottomRight: 'Inferior Derecha',
}

function getImageUrl(metadata: any): string {
  if (!metadata) return ''
  if (metadata.token) return generateFirebaseStorageUrl(metadata.publicId, metadata.token)
  return metadata.url || generateFirebaseStorageUrl(metadata.publicId)
}

function getExistingUrl(images: CardImages | undefined, imageType: string): string {
  if (!images) return ''
  if (imageType === 'front') return getImageUrl(images.main?.front)
  if (imageType === 'back') return getImageUrl(images.main?.back)
  if (images.specialized) {
    const meta = (images.specialized as any)[imageType]
    return getImageUrl(meta)
  }
  return ''
}

export function VisualImageUploader({ certificationNumber, images, onUploadComplete }: VisualImageUploaderProps) {
  const [activeSide, setActiveSide] = useState<Side>('front')
  const [uploading, setUploading] = useState<string | null>(null)
  const [uploadedTypes, setUploadedTypes] = useState<Set<string>>(new Set())

  const uploadImage = async (imageType: ImageType, file: File) => {
    setUploading(imageType)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('imageType', imageType)

      const res = await fetch(`/api/admin/cards/${certificationNumber}/images`, {
        method: 'POST',
        headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' },
        body: formData,
      })

      if (res.ok) {
        setUploadedTypes(prev => new Set(prev).add(imageType))
        showSuccess(`Imagen subida: ${imageType}`)
        onUploadComplete()
      } else {
        const err = await res.json().catch(() => null)
        showError(err?.error || 'Error al subir imagen')
      }
    } catch {
      showError('Error de conexion al subir imagen')
    } finally {
      setUploading(null)
    }
  }

  // Image slot component
  const ImageSlot = ({ imageType, label, large }: { imageType: ImageType; label: string; large?: boolean }) => {
    const inputRef = useRef<HTMLInputElement>(null)
    const existingUrl = getExistingUrl(images, imageType)
    const hasImage = !!existingUrl
    const isUploading = uploading === imageType
    const justUploaded = uploadedTypes.has(imageType)

    return (
      <div className="d-flex flex-column align-items-center gap-1">
        <div
          className={`position-relative overflow-hidden rounded border ${hasImage ? 'border-success' : 'border-secondary'}`}
          style={{
            width: large ? '100%' : '80px',
            height: large ? '100%' : '80px',
            minHeight: large ? '280px' : '80px',
            cursor: 'pointer',
            background: hasImage ? '#000' : '#f8f9fa',
            borderStyle: hasImage ? 'solid' : 'dashed',
            borderWidth: '2px',
          }}
          onClick={() => inputRef.current?.click()}
          title={`Subir: ${label}`}
        >
          <input
            ref={inputRef}
            type="file" accept="image/*" className="d-none"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) uploadImage(imageType, file)
              e.target.value = ''
            }}
          />

          {hasImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={existingUrl} alt={label} style={{ width: '100%', height: '100%', objectFit: large ? 'contain' : 'cover' }} />
          ) : (
            <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted">
              <Camera size={large ? 32 : 20} className="mb-1" />
              {large && <small className="text-center px-2">{label}</small>}
            </div>
          )}

          {/* Upload overlay */}
          {isUploading && (
            <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center">
              <div className="spinner-border text-white" />
            </div>
          )}

          {/* Success badge */}
          {(hasImage || justUploaded) && !isUploading && (
            <div className="position-absolute top-0 end-0 m-1">
              <span className="badge bg-success rounded-circle p-1">
                <Check size={10} />
              </span>
            </div>
          )}
        </div>
        <small className="text-muted text-center" style={{ fontSize: '0.65rem', maxWidth: large ? '200px' : '80px' }}>
          {label}
        </small>
      </div>
    )
  }

  const corners = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const

  // Count images
  const totalSlots = 10 // front + back + 4 corners per side = 2 + 8
  const filledSlots = [
    getExistingUrl(images, 'front'),
    getExistingUrl(images, 'back'),
    ...corners.flatMap(c => [
      getExistingUrl(images, `front_corner_${c}`),
      getExistingUrl(images, `back_corner_${c}`),
    ]),
  ].filter(Boolean).length

  return (
    <div>
      {/* Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h5 className="mb-1 fw-semibold">
            <Camera size={20} className="me-2" />
            Imagenes de la Carta
          </h5>
          <small className="text-muted">{filledSlots} de {totalSlots} imagenes subidas</small>
        </div>
        <div className="btn-group btn-group-sm">
          <button type="button" className={`btn ${activeSide === 'front' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setActiveSide('front')}>Frente</button>
          <button type="button" className={`btn ${activeSide === 'back' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setActiveSide('back')}>Reverso</button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress mb-4" style={{ height: '6px' }}>
        <div className="progress-bar bg-success" style={{ width: `${(filledSlots / totalSlots) * 100}%` }} />
      </div>

      {/* Visual layout */}
      <div className="d-flex justify-content-center mb-4">
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gridTemplateRows: 'auto 1fr auto', gap: '16px', alignItems: 'center', justifyItems: 'center', maxWidth: '550px', width: '100%' }}>
          {/* Row 1: top corners */}
          <ImageSlot imageType={`${activeSide}_corner_topLeft` as ImageType} label={`Esquina ${CORNER_LABELS.topLeft}`} />
          <div />
          <ImageSlot imageType={`${activeSide}_corner_topRight` as ImageType} label={`Esquina ${CORNER_LABELS.topRight}`} />

          {/* Row 2: main card image */}
          <div />
          <ImageSlot imageType={activeSide as ImageType} label={activeSide === 'front' ? 'Foto Principal Frente' : 'Foto Principal Reverso'} large />
          <div />

          {/* Row 3: bottom corners */}
          <ImageSlot imageType={`${activeSide}_corner_bottomLeft` as ImageType} label={`Esquina ${CORNER_LABELS.bottomLeft}`} />
          <div />
          <ImageSlot imageType={`${activeSide}_corner_bottomRight` as ImageType} label={`Esquina ${CORNER_LABELS.bottomRight}`} />
        </div>
      </div>

      {/* Tips */}
      <div className="alert alert-light border small">
        <strong>Tips:</strong> Haz click en cada zona para subir la imagen correspondiente. Las esquinas deben ser close-ups detallados. La imagen principal debe mostrar la carta completa.
      </div>
    </div>
  )
}
