'use client'

import { useState } from 'react'
import { CreateCardRequest } from '@/types/card'
import { Save, Loader2, CreditCard, Tag, ArrowRight } from 'lucide-react'
import { showError } from '@/lib/toast'

interface QuickCardFormProps {
  onSubmit: (data: CreateCardRequest) => Promise<void>
}

const DEFAULT_GRADING = {
  surface: {
    finalScore: 0, bent: 0, bentWeight: 0.5,
    front: { color: 0, scratches: 0, colorWeight: 0.5, scratchesWeight: 0.5, totalWeight: 1.0 },
    back: { color: 0, scratches: 0, colorWeight: 0.5, scratchesWeight: 0.5, totalWeight: 1.0 },
  },
  edges: {
    finalScore: 0, frontWeight: 0.5, backWeight: 0.5,
    front: { left: 0, top: 0, right: 0, bottom: 0 },
    back: { left: 0, top: 0, right: 0, bottom: 0 },
  },
  corners: {
    finalScore: 0, frontWeight: 0.5, backWeight: 0.5,
    front: { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 },
    back: { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 },
  },
  centering: {
    frontScore: 0, backScore: 0, finalScore: 0,
    front: { left: 0, top: 0, right: 0, bottom: 0 },
    back: { left: 0, top: 0, right: 0, bottom: 0 },
  },
}

const TCG_OPTIONS = ['Pokemon', 'Yu-Gi-Oh!', 'Magic: The Gathering', 'Dragon Ball Super', 'One Piece', 'Digimon']

export default function QuickCardForm({ onSubmit }: QuickCardFormProps) {
  const [loading, setLoading] = useState(false)
  const [grade, setGrade] = useState(10)

  const generateNextCertificationNumber = async (): Promise<number> => {
    try {
      const response = await fetch('/api/cards?limit=1000', {
        headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }
      })
      if (response.ok) {
        const data = await response.json()
        const cards = data.data?.cards || []
        const maxCertNumber = cards.reduce((max: number, card: any) => {
          return card.certificationNumber > max ? card.certificationNumber : max
        }, 0)
        return maxCertNumber + 1
      }
      return Date.now() % 1000000
    } catch {
      return Date.now() % 1000000
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const form = e.target as HTMLFormElement
      const formData = new FormData(form)

      const name = (formData.get('name') as string)?.trim()
      const set = (formData.get('set') as string)?.trim()
      const number = (formData.get('number') as string)?.trim()
      const year = (formData.get('year') as string)?.trim()
      const rarity = (formData.get('rarity') as string)?.trim()

      if (!name || !set || !number || !year || !rarity) {
        showError('Completa todos los campos requeridos')
        setLoading(false)
        return
      }

      const certNumber = await generateNextCertificationNumber()

      const cardData: CreateCardRequest = {
        name,
        set,
        number,
        year,
        rarity,
        certificationNumber: certNumber,
        finalGrade: Number(formData.get('finalGrade')) || 10,
        version: 1,
        has3DScan: false,
        tcg: (formData.get('tcg') as string)?.trim() || '',
        gradeText: '',
        notes: '',
        gradeDate: new Date().toISOString(),
        ...DEFAULT_GRADING,
      }

      await onSubmit(cardData)
    } catch (error: any) {
      showError(error.message || 'Error al crear la carta')
    } finally {
      setLoading(false)
    }
  }

  const gradeColor = grade >= 9 ? 'var(--pdt-success)' : grade >= 7 ? 'var(--pdt-warning)' : 'var(--pdt-danger)'

  return (
    <form onSubmit={handleSubmit}>
      {/* Section 1: Identification */}
      <div className="card border-0 mb-4" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)'}}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="d-flex align-items-center justify-content-center rounded-3" style={{width: '40px', height: '40px', background: 'rgba(37,99,235,0.08)', flexShrink: 0}}>
              <CreditCard size={20} style={{color: 'var(--pdt-primary)'}} />
            </div>
            <div>
              <h6 className="mb-0 fw-semibold">Identificacion de la Carta</h6>
              <small style={{color: 'var(--pdt-text-secondary)'}}>Nombre, set y numero que identifica la carta</small>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <label htmlFor="name" className="form-label fw-medium">Nombre de la carta <span style={{color: 'var(--pdt-danger)'}}>*</span></label>
              <input type="text" id="name" name="name" className="form-control form-control-lg" placeholder="Ej: Charizard VMAX" required autoFocus />
            </div>
            <div className="col-md-6">
              <label htmlFor="set" className="form-label fw-medium">Set <span style={{color: 'var(--pdt-danger)'}}>*</span></label>
              <input type="text" id="set" name="set" className="form-control" placeholder="Ej: Darkness Ablaze" required />
            </div>
            <div className="col-md-3">
              <label htmlFor="number" className="form-label fw-medium">Numero <span style={{color: 'var(--pdt-danger)'}}>*</span></label>
              <input type="text" id="number" name="number" className="form-control" placeholder="020/189" required />
            </div>
            <div className="col-md-3">
              <label htmlFor="year" className="form-label fw-medium">Ano <span style={{color: 'var(--pdt-danger)'}}>*</span></label>
              <input type="number" id="year" name="year" className="form-control" min="1900" max="2030" placeholder="2020" required />
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Classification */}
      <div className="card border-0 mb-4" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)'}}>
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="d-flex align-items-center justify-content-center rounded-3" style={{width: '40px', height: '40px', background: 'rgba(124,58,237,0.08)', flexShrink: 0}}>
              <Tag size={20} style={{color: 'var(--pdt-accent)'}} />
            </div>
            <div>
              <h6 className="mb-0 fw-semibold">Clasificacion y Grado</h6>
              <small style={{color: 'var(--pdt-text-secondary)'}}>TCG, rareza y grado inicial de la carta</small>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-4">
              <label htmlFor="tcg" className="form-label fw-medium">TCG</label>
              <select id="tcg" name="tcg" className="form-select" defaultValue="">
                <option value="">Seleccionar...</option>
                {TCG_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label htmlFor="rarity" className="form-label fw-medium">Rareza <span style={{color: 'var(--pdt-danger)'}}>*</span></label>
              <input type="text" id="rarity" name="rarity" className="form-control" placeholder="Ultra Rare" required />
            </div>
            <div className="col-md-4">
              <label htmlFor="finalGrade" className="form-label fw-medium">Grado Final</label>
              <div className="d-flex align-items-center gap-3">
                <input
                  type="range"
                  id="finalGrade"
                  name="finalGrade"
                  className="form-range flex-grow-1"
                  min="0" max="10" step="0.5"
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value))}
                />
                <span className="fw-bold" style={{
                  fontSize: '1.25rem',
                  color: gradeColor,
                  minWidth: '40px',
                  textAlign: 'center',
                  fontVariantNumeric: 'tabular-nums'
                }}>
                  {grade}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Next Step Indicator */}
      <div className="d-flex align-items-center gap-3 mb-4 px-1" style={{color: 'var(--pdt-text-secondary)', fontSize: '0.875rem'}}>
        <div style={{width: '24px', height: '24px', borderRadius: '50%', border: '2px dashed var(--pdt-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
          <ArrowRight size={12} />
        </div>
        <span>Paso siguiente: subir imagenes y completar detalles de gradeo en la pagina de edicion.</span>
      </div>

      {/* Submit */}
      <div className="d-flex justify-content-end">
        <button
          type="submit"
          disabled={loading}
          className="btn btn-gradient d-inline-flex align-items-center gap-2"
          style={{minHeight: '48px', paddingLeft: '24px', paddingRight: '24px', fontSize: '0.9375rem', fontWeight: 600}}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              Creando carta...
            </>
          ) : (
            <>
              <Save size={18} />
              Crear Carta
            </>
          )}
        </button>
      </div>
    </form>
  )
}
