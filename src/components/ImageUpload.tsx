'use client'

import { useState, useCallback } from 'react'
import Image from 'next/image'
import { Upload } from 'lucide-react'
import { showSuccess, showError } from '@/lib/toast'

interface ImageUploadProps {
  certificationNumber: number
}

export default function ImageUpload({ certificationNumber }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleFiles = useCallback(async (files: File[]) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'))
    
    if (imageFiles.length === 0) {
      showError('Por favor selecciona solo archivos de imagen')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      imageFiles.forEach(file => {
        formData.append('images', file)
      })

      const response = await fetch(`/api/cards/${certificationNumber}/images`, {
        method: 'POST',
        headers: {
          'x-api-key': process.env.NEXT_PUBLIC_API_KEY || ''
        },
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        setImages(prev => [...prev, ...data.images])
        showSuccess(`${data.images.length} imagen(es) subida(s) exitosamente`)
      } else {
        const error = await response.json()
        showError('Error al subir imágenes: ' + error.error)
      }
    } catch (error) {
      console.error('Error:', error)
      showError('Error al subir imágenes')
    } finally {
      setUploading(false)
    }
  }, [certificationNumber])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files))
    }
  }, [handleFiles])


  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files))
    }
  }

  return (
    <div>
      {/* Upload Area */}
      <div
        className={`position-relative border border-2 border-dashed rounded p-4 mb-4 ${
          dragActive
            ? 'border-primary bg-primary bg-opacity-10'
            : 'border-secondary'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="text-center">
          <Upload size={48} className="mx-auto text-muted mb-3" aria-hidden="true" />
          <div>
            <label htmlFor="file-upload" className="btn btn-outline-primary">
              {uploading ? 'Subiendo imágenes...' : 'Seleccionar imágenes'}
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                className="d-none"
                multiple
                accept="image/*"
                onChange={handleFileInput}
                disabled={uploading}
              />
            </label>
            <p className="mt-2 small text-muted">
              Arrastra imágenes aquí o usa el botón. PNG, JPG, JPEG hasta 100MB cada una
            </p>
          </div>
        </div>

        {uploading && (
          <div className="position-absolute top-0 start-0 w-100 h-100 bg-white bg-opacity-75 d-flex align-items-center justify-content-center rounded">
            <div className="d-flex align-items-center">
              <div className="spinner-border spinner-border-sm text-primary me-2" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <span className="small text-muted">Subiendo...</span>
            </div>
          </div>
        )}
      </div>

      {/* Images Grid */}
      {images.length > 0 && (
        <div className="mb-4">
          <h6 className="mb-3">
            Imágenes subidas ({images.length})
          </h6>
          <div className="row g-2">
            {images.map((image, index) => (
              <div key={index} className="col-6 col-md-4 col-lg-3">
                <div className="position-relative">
                  <Image
                    src={image}
                    alt={`Card image ${index + 1}`}
                    className="img-fluid rounded border"
                    style={{height: '100px', objectFit: 'cover', width: '100%'}}
                    width={100}
                    height={100}
                  />
                  <button
                    onClick={() => setImages(prev => prev.filter((_, i) => i !== index))}
                    className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1 rounded-circle p-1"
                    style={{width: '24px', height: '24px', fontSize: '12px', lineHeight: '1'}}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="small text-muted">
        <p className="fw-medium">Consejos para mejores resultados:</p>
        <ul className="mt-2 ps-3">
          <li>Usa imágenes de alta calidad (mínimo 1000px de ancho)</li>
          <li>Incluye fotos del frente y reverso de la carta</li>
          <li>Asegúrate de que la iluminación sea uniforme</li>
          <li>Evita reflejos y sombras</li>
        </ul>
      </div>
    </div>
  )
}