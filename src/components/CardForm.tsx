'use client'

import { useState, useRef } from 'react'
import { CreateCardRequest } from '@/types/card'
import { FileText, Layers, Crosshair, Search, Loader2 } from 'lucide-react'
import { showError } from '@/lib/toast'

interface CardFormProps {
  initialData?: Partial<CreateCardRequest>
  onSubmit: (data: CreateCardRequest) => Promise<void>
  submitLabel: string
}

const SUPPORTED_SEARCH_TCGS = ['pokemon', 'onepiece', 'magic', 'dragonball', 'digimon']
const TCG_OPTIONS = [
  { value: 'Pokemon', label: 'Pokemon' },
  { value: 'Magic: The Gathering', label: 'Magic: The Gathering' },
  { value: 'Yu-Gi-Oh!', label: 'Yu-Gi-Oh!' },
  { value: 'One Piece', label: 'One Piece' },
  { value: 'Dragon Ball Super', label: 'Dragon Ball Super' },
  { value: 'Digimon', label: 'Digimon' },
]

// Map display TCG names to API search keys
function tcgToSearchKey(tcg: string): string {
  const map: Record<string, string> = {
    'Pokemon': 'pokemon', 'Magic: The Gathering': 'magic', 'Yu-Gi-Oh!': 'yugioh',
    'One Piece': 'onepiece', 'Dragon Ball Super': 'dragonball', 'Digimon': 'digimon',
  }
  return map[tcg] || ''
}

interface TcgSearchResult {
  id: string; code?: string; name: string; rarity?: string;
  images?: { small?: string; large?: string }; set?: string; number?: string; year?: string; artist?: string
}

function gradeColor(v: number): string {
  if (v >= 9) return 'var(--pdt-success)'
  if (v >= 7) return 'var(--pdt-warning)'
  if (v > 0) return 'var(--pdt-danger)'
  return 'var(--pdt-text-secondary)'
}

function avg(...vals: number[]): number {
  const valid = vals.filter(v => v > 0)
  if (!valid.length) return 0
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 10) / 10
}

function gradeToText(grade: number): string {
  if (grade >= 10) return 'PRISTINE+'
  if (grade >= 9.5) return 'PRISTINE'
  if (grade >= 9) return 'GEM MINT'
  if (grade >= 8.5) return 'MINT+'
  if (grade >= 8) return 'MINT'
  if (grade >= 7.5) return 'NEAR MINT+'
  if (grade >= 7) return 'NEAR MINT'
  if (grade >= 6.5) return 'EXCELLENT+'
  if (grade >= 6) return 'EXCELLENT'
  if (grade >= 5.5) return 'VERY GOOD+'
  if (grade >= 5) return 'VERY GOOD'
  if (grade >= 4) return 'GOOD'
  if (grade >= 3) return 'FAIR'
  if (grade > 0) return 'POOR'
  return ''
}

type Side = 'front' | 'back'

export default function CardForm({ initialData, onSubmit, submitLabel }: CardFormProps) {
  const isEditMode = !!initialData?.certificationNumber
  const [loading, setLoading] = useState(false)
  const [activeSide, setActiveSide] = useState<Side>('front')

  // Basic info
  const [name, setName] = useState(initialData?.name || '')
  const [set, setSet] = useState(initialData?.set || '')
  const [number, setNumber] = useState(initialData?.number || '')
  const [year, setYear] = useState(initialData?.year || '')
  const [rarity, setRarity] = useState(initialData?.rarity || '')
  const [tcg, setTcg] = useState(initialData?.tcg || '')
  const [version, setVersion] = useState(initialData?.version ?? 1)
  const [has3DScan, setHas3DScan] = useState(initialData?.has3DScan || false)
  const [notes, setNotes] = useState(initialData?.notes || '')
  const [language, setLanguage] = useState((initialData as any)?.language || '')
  const [illustrator, setIllustrator] = useState((initialData as any)?.illustrator || '')

  // Corners
  const [cornersFrontTL, setCornersFrontTL] = useState(initialData?.corners?.front?.topLeft ?? 0)
  const [cornersFrontTR, setCornersFrontTR] = useState(initialData?.corners?.front?.topRight ?? 0)
  const [cornersFrontBL, setCornersFrontBL] = useState(initialData?.corners?.front?.bottomLeft ?? 0)
  const [cornersFrontBR, setCornersFrontBR] = useState(initialData?.corners?.front?.bottomRight ?? 0)
  const [cornersBackTL, setCornersBackTL] = useState(initialData?.corners?.back?.topLeft ?? 0)
  const [cornersBackTR, setCornersBackTR] = useState(initialData?.corners?.back?.topRight ?? 0)
  const [cornersBackBL, setCornersBackBL] = useState(initialData?.corners?.back?.bottomLeft ?? 0)
  const [cornersBackBR, setCornersBackBR] = useState(initialData?.corners?.back?.bottomRight ?? 0)

  // Edges
  const [edgesFrontL, setEdgesFrontL] = useState(initialData?.edges?.front?.left ?? 0)
  const [edgesFrontT, setEdgesFrontT] = useState(initialData?.edges?.front?.top ?? 0)
  const [edgesFrontR, setEdgesFrontR] = useState(initialData?.edges?.front?.right ?? 0)
  const [edgesFrontB, setEdgesFrontB] = useState(initialData?.edges?.front?.bottom ?? 0)
  const [edgesBackL, setEdgesBackL] = useState(initialData?.edges?.back?.left ?? 0)
  const [edgesBackT, setEdgesBackT] = useState(initialData?.edges?.back?.top ?? 0)
  const [edgesBackR, setEdgesBackR] = useState(initialData?.edges?.back?.right ?? 0)
  const [edgesBackB, setEdgesBackB] = useState(initialData?.edges?.back?.bottom ?? 0)

  // Surface
  const [surfFrontColor, setSurfFrontColor] = useState(initialData?.surface?.front?.color ?? 0)
  const [surfFrontScratches, setSurfFrontScratches] = useState(initialData?.surface?.front?.scratches ?? 0)
  const [surfBackColor, setSurfBackColor] = useState(initialData?.surface?.back?.color ?? 0)
  const [surfBackScratches, setSurfBackScratches] = useState(initialData?.surface?.back?.scratches ?? 0)
  const [surfBent, setSurfBent] = useState(initialData?.surface?.bent ?? 0)

  // Centering
  const [centFrontLeft, setCentFrontLeft] = useState(initialData?.centering?.front?.left ?? 0)
  const [centFrontTop, setCentFrontTop] = useState(initialData?.centering?.front?.top ?? 0)
  const [centBackLeft, setCentBackLeft] = useState(initialData?.centering?.back?.left ?? 0)
  const [centBackTop, setCentBackTop] = useState(initialData?.centering?.back?.top ?? 0)
  const [centFrontScore, setCentFrontScore] = useState(initialData?.centering?.frontScore ?? 0)
  const [centBackScore, setCentBackScore] = useState(initialData?.centering?.backScore ?? 0)

  // Search
  const [searchResults, setSearchResults] = useState<TcgSearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Calculated scores
  const cornersScore = avg(cornersFrontTL, cornersFrontTR, cornersFrontBL, cornersFrontBR, cornersBackTL, cornersBackTR, cornersBackBL, cornersBackBR)
  const edgesScore = avg(edgesFrontL, edgesFrontT, edgesFrontR, edgesFrontB, edgesBackL, edgesBackT, edgesBackR, edgesBackB)
  const surfaceScore = avg(surfFrontColor, surfFrontScratches, surfBackColor, surfBackScratches, surfBent)
  const centeringScore = avg(centFrontScore, centBackScore)
  const finalGrade = avg(cornersScore, edgesScore, surfaceScore, centeringScore)
  const gradeText = gradeToText(finalGrade)

  // Corner/edge values for active side
  const corners = activeSide === 'front'
    ? { tl: cornersFrontTL, tr: cornersFrontTR, bl: cornersFrontBL, br: cornersFrontBR, setTL: setCornersFrontTL, setTR: setCornersFrontTR, setBL: setCornersFrontBL, setBR: setCornersFrontBR }
    : { tl: cornersBackTL, tr: cornersBackTR, bl: cornersBackBL, br: cornersBackBR, setTL: setCornersBackTL, setTR: setCornersBackTR, setBL: setCornersBackBL, setBR: setCornersBackBR }

  const edges = activeSide === 'front'
    ? { l: edgesFrontL, t: edgesFrontT, r: edgesFrontR, b: edgesFrontB, setL: setEdgesFrontL, setT: setEdgesFrontT, setR: setEdgesFrontR, setB: setEdgesFrontB }
    : { l: edgesBackL, t: edgesBackT, r: edgesBackR, b: edgesBackB, setL: setEdgesBackL, setT: setEdgesBackT, setR: setEdgesBackR, setB: setEdgesBackB }

  // TCG search
  const searchCardApi = async (searchTcg: string, query: string) => {
    const key = tcgToSearchKey(searchTcg)
    if (query.length < 2 || !SUPPORTED_SEARCH_TCGS.includes(key)) {
      setSearchResults([])
      return
    }
    setSearching(true)
    try {
      const res = await fetch(`/api/tcg/search?tcg=${key}&name=${encodeURIComponent(query)}&limit=8`, {
        headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }
      })
      const data = await res.json()
      if (data.success && data.data?.cards) {
        setSearchResults(data.data.cards)
        setShowResults(true)
      } else {
        setSearchResults([])
      }
    } catch {
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }

  const handleNameChange = (value: string) => {
    setName(value)
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    if (value.length >= 2) {
      const currentTcg = tcg
      searchTimeout.current = setTimeout(() => searchCardApi(currentTcg, value), 400)
    } else {
      setSearchResults([])
      setShowResults(false)
    }
  }

  const selectResult = (result: TcgSearchResult) => {
    setName(result.name)
    if (result.set) setSet(result.set)
    if (result.code || result.number) setNumber(result.code || result.number || '')
    if (result.rarity) setRarity(result.rarity)
    if (result.year) setYear(result.year)
    if (result.artist) setIllustrator(result.artist)
    setSearchResults([])
    setShowResults(false)
  }

  const generateNextCertificationNumber = async (): Promise<number> => {
    try {
      const response = await fetch('/api/cards?limit=1000', {
        headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }
      })
      if (response.ok) {
        const data = await response.json()
        const cards = data.data?.cards || []
        return cards.reduce((max: number, card: any) => card.certificationNumber > max ? card.certificationNumber : max, 0) + 1
      }
      return Date.now() % 1000000
    } catch {
      return Date.now() % 1000000
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const finalCertNumber = isEditMode ? initialData.certificationNumber! : await generateNextCertificationNumber()
      const data: CreateCardRequest = {
        name, set, number, year, rarity, tcg, notes, language, illustrator,
        certificationNumber: finalCertNumber,
        finalGrade, gradeText, version, has3DScan,
        gradeDate: new Date().toISOString(),
        surface: {
          finalScore: surfaceScore, bent: surfBent, bentWeight: 0.5,
          front: { color: surfFrontColor, scratches: surfFrontScratches, colorWeight: 0.5, scratchesWeight: 0.5, totalWeight: 1.0 },
          back: { color: surfBackColor, scratches: surfBackScratches, colorWeight: 0.5, scratchesWeight: 0.5, totalWeight: 1.0 },
        },
        edges: {
          finalScore: edgesScore, frontWeight: 0.5, backWeight: 0.5,
          front: { left: edgesFrontL, top: edgesFrontT, right: edgesFrontR, bottom: edgesFrontB },
          back: { left: edgesBackL, top: edgesBackT, right: edgesBackR, bottom: edgesBackB },
        },
        corners: {
          finalScore: cornersScore, frontWeight: 0.5, backWeight: 0.5,
          front: { topLeft: cornersFrontTL, topRight: cornersFrontTR, bottomLeft: cornersFrontBL, bottomRight: cornersFrontBR },
          back: { topLeft: cornersBackTL, topRight: cornersBackTR, bottomLeft: cornersBackBL, bottomRight: cornersBackBR },
        },
        centering: {
          frontScore: centFrontScore, backScore: centBackScore, finalScore: centeringScore,
          front: { left: centFrontLeft, top: centFrontTop, right: centFrontLeft, bottom: centFrontTop },
          back: { left: centBackLeft, top: centBackTop, right: centBackLeft, bottom: centBackTop },
        },
      }
      await onSubmit(data)
    } catch (error: any) {
      showError(error.message || 'Error al guardar la carta')
    } finally {
      setLoading(false)
    }
  }

  // Grade input helper
  const GradeInput = ({ value, onChange, label, small }: { value: number; onChange: (v: number) => void; label?: string; small?: boolean }) => (
    <div className="text-center">
      {label && <small className="text-muted d-block mb-1" style={{ fontSize: '0.7rem' }}>{label}</small>}
      <input
        type="number" min={0} max={10} step={0.1} value={value || ''}
        onChange={(e) => { const v = parseFloat(e.target.value); onChange(isNaN(v) ? 0 : Math.min(10, Math.max(0, v))) }}
        className="form-control text-center fw-bold"
        style={{ width: small ? '60px' : '70px', color: gradeColor(value), fontSize: small ? '0.85rem' : '1rem' }}
        placeholder="0"
      />
    </div>
  )

  return (
    <div>
      {/* ===== SECTION 1: Basic Info with TCG Search ===== */}
      <div className="card border-0 mb-4 shadow-sm">
        <div className="card-body p-4">
          <h6 className="fw-semibold mb-3">
            <FileText size={16} className="me-2" style={{ color: 'var(--pdt-primary)' }} />
            Informacion de la Carta
          </h6>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label fw-medium">TCG</label>
              <select className="form-select" value={tcg} onChange={(e) => { setTcg(e.target.value); setSearchResults([]); setShowResults(false) }}>
                <option value="">Seleccionar...</option>
                {TCG_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="col-md-8 position-relative">
              <label className="form-label fw-medium">Nombre de la carta</label>
              <div className="position-relative">
                <input
                  type="text" className="form-control" value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  onFocus={() => { if (searchResults.length > 0) setShowResults(true) }}
                  onBlur={() => setTimeout(() => setShowResults(false), 300)}
                  placeholder={tcgToSearchKey(tcg) ? 'Escribe para buscar...' : 'Nombre de la carta'}
                />
                <div className="position-absolute top-50 translate-middle-y" style={{ right: '12px' }}>
                  {searching ? <Loader2 size={16} className="text-muted spinner-border spinner-border-sm" /> : tcgToSearchKey(tcg) ? <Search size={16} className="text-muted" /> : null}
                </div>
              </div>
              {showResults && searchResults.length > 0 && (
                <div className="position-absolute w-100 mt-1 bg-white border rounded shadow-lg" style={{ zIndex: 1050, maxHeight: '300px', overflowY: 'auto' }}>
                  {searchResults.map((r) => (
                    <button key={r.id} type="button" className="btn btn-light w-100 text-start d-flex align-items-center gap-2 px-3 py-2 border-0 border-bottom" onMouseDown={(e) => e.preventDefault()} onClick={() => selectResult(r)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {r.images?.small && <img src={r.images.small} alt={r.name} style={{ width: '32px', height: '44px', objectFit: 'contain' }} />}
                      <div className="text-truncate">
                        <div className="fw-medium text-truncate" style={{ fontSize: '0.875rem' }}>{r.name}</div>
                        <small className="text-muted">{r.set}{r.code ? ` · ${r.code}` : ''}{r.rarity ? ` · ${r.rarity}` : ''}</small>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="col-md-3"><label className="form-label">Set</label><input className="form-control" value={set} onChange={(e) => setSet(e.target.value)} /></div>
            <div className="col-md-2"><label className="form-label">Numero</label><input className="form-control" value={number} onChange={(e) => setNumber(e.target.value)} /></div>
            <div className="col-md-2"><label className="form-label">Ano</label><input type="number" className="form-control" value={year} onChange={(e) => setYear(e.target.value)} /></div>
            <div className="col-md-3"><label className="form-label">Rareza</label><input className="form-control" value={rarity} onChange={(e) => setRarity(e.target.value)} /></div>
            <div className="col-md-3"><label className="form-label">Ilustrador</label><input className="form-control" value={illustrator} onChange={(e) => setIllustrator(e.target.value)} placeholder="Nombre del ilustrador" /></div>
            <div className="col-md-3"><label className="form-label">Idioma</label><input className="form-control" value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="Japones, Ingles, etc." /></div>
            <div className="col-md-2"><label className="form-label">Version</label><input type="number" className="form-control" value={version} onChange={(e) => setVersion(parseInt(e.target.value) || 1)} min={1} /></div>
          </div>
        </div>
      </div>

      {/* ===== SECTION 2: Visual Card Grading ===== */}
      <div className="card border-0 mb-4 shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <h6 className="fw-semibold mb-0">
              <Layers size={16} className="me-2" style={{ color: 'var(--pdt-accent)' }} />
              Grading Visual
            </h6>
            <div className="btn-group btn-group-sm">
              <button type="button" className={`btn ${activeSide === 'front' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setActiveSide('front')}>Frente</button>
              <button type="button" className={`btn ${activeSide === 'back' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setActiveSide('back')}>Reverso</button>
            </div>
          </div>

          {/* Visual card layout */}
          <div className="d-flex justify-content-center">
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gridTemplateRows: 'auto 1fr auto', gap: '12px', alignItems: 'center', justifyItems: 'center', maxWidth: '500px', width: '100%' }}>
              {/* Row 1: top-left corner, top edge, top-right corner */}
              <GradeInput value={corners.tl} onChange={corners.setTL} label="Esquina Superior Izquierda" small />
              <GradeInput value={edges.t} onChange={edges.setT} label="Borde Superior" small />
              <GradeInput value={corners.tr} onChange={corners.setTR} label="Esquina Superior Derecha" small />

              {/* Row 2: left edge, CARD, right edge */}
              <GradeInput value={edges.l} onChange={edges.setL} label="Borde Izquierdo" small />
              <div className="w-100 d-flex align-items-center justify-content-center rounded-3 border border-2" style={{ aspectRatio: '3/4', background: '#f8f9fa', borderStyle: 'dashed', borderColor: 'var(--pdt-border)', minHeight: '200px' }}>
                <div className="text-center text-muted">
                  <div style={{ fontSize: '2rem', fontWeight: 200, color: 'var(--pdt-border)' }}>
                    {activeSide === 'front' ? 'Frente' : 'Reverso'}
                  </div>
                </div>
              </div>
              <GradeInput value={edges.r} onChange={edges.setR} label="Borde Derecho" small />

              {/* Row 3: bottom-left corner, bottom edge, bottom-right corner */}
              <GradeInput value={corners.bl} onChange={corners.setBL} label="Esquina Inferior Izquierda" small />
              <GradeInput value={edges.b} onChange={edges.setB} label="Borde Inferior" small />
              <GradeInput value={corners.br} onChange={corners.setBR} label="Esquina Inferior Derecha" small />
            </div>
          </div>

          {/* Sub-score badges */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2">Esquinas: {cornersScore || '—'}</span>
            <span className="badge bg-success bg-opacity-10 text-success px-3 py-2">Bordes: {edgesScore || '—'}</span>
          </div>
        </div>
      </div>

      {/* ===== SECTION 3: Surface ===== */}
      <div className="card border-0 mb-4 shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 className="fw-semibold mb-0">
              <Layers size={16} className="me-2" style={{ color: 'var(--pdt-primary)' }} />
              Superficie ({activeSide === 'front' ? 'Frente' : 'Reverso'})
            </h6>
            <span className="badge bg-info bg-opacity-10 text-info px-3 py-2">Final: {surfaceScore || '—'}</span>
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Color</label>
              <GradeInput value={activeSide === 'front' ? surfFrontColor : surfBackColor} onChange={activeSide === 'front' ? setSurfFrontColor : setSurfBackColor} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Rayaduras</label>
              <GradeInput value={activeSide === 'front' ? surfFrontScratches : surfBackScratches} onChange={activeSide === 'front' ? setSurfFrontScratches : setSurfBackScratches} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Dobleces (general)</label>
              <GradeInput value={surfBent} onChange={setSurfBent} />
            </div>
          </div>
        </div>
      </div>

      {/* ===== SECTION 4: Centering ===== */}
      <div className="card border-0 mb-4 shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h6 className="fw-semibold mb-0">
              <Crosshair size={16} className="me-2" style={{ color: 'var(--pdt-warning)' }} />
              Centrado ({activeSide === 'front' ? 'Frente' : 'Reverso'})
            </h6>
            <span className="badge bg-warning bg-opacity-10 text-warning px-3 py-2">Final: {centeringScore || '—'}</span>
          </div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Izquierda (px)</label>
              <input type="number" step={0.1} className="form-control text-center fw-bold" style={{ width: '70px', color: 'var(--pdt-warning)' }} value={activeSide === 'front' ? centFrontLeft || '' : centBackLeft || ''} onChange={(e) => (activeSide === 'front' ? setCentFrontLeft : setCentBackLeft)(parseFloat(e.target.value) || 0)} placeholder="0" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Arriba (px)</label>
              <input type="number" step={0.1} className="form-control text-center fw-bold" style={{ width: '70px', color: 'var(--pdt-warning)' }} value={activeSide === 'front' ? centFrontTop || '' : centBackTop || ''} onChange={(e) => (activeSide === 'front' ? setCentFrontTop : setCentBackTop)(parseFloat(e.target.value) || 0)} placeholder="0" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Score</label>
              <GradeInput value={activeSide === 'front' ? centFrontScore : centBackScore} onChange={activeSide === 'front' ? setCentFrontScore : setCentBackScore} />
            </div>
          </div>
        </div>
      </div>

      {/* ===== SECTION 5: Final Grade (calculated) ===== */}
      <div className="card border-0 mb-4 shadow-sm">
        <div className="card-body p-4">
          <h6 className="fw-semibold mb-3">Calificacion Final</h6>
          <div className="row g-3 align-items-end">
            <div className="col-auto">
              <div className="d-flex gap-3">
                <div className="text-center">
                  <small className="text-muted d-block mb-1">Esquinas</small>
                  <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 fs-6">{cornersScore || '—'}</span>
                </div>
                <div className="text-center">
                  <small className="text-muted d-block mb-1">Bordes</small>
                  <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 fs-6">{edgesScore || '—'}</span>
                </div>
                <div className="text-center">
                  <small className="text-muted d-block mb-1">Superficie</small>
                  <span className="badge bg-info bg-opacity-10 text-info px-3 py-2 fs-6">{surfaceScore || '—'}</span>
                </div>
                <div className="text-center">
                  <small className="text-muted d-block mb-1">Centrado</small>
                  <span className="badge bg-warning bg-opacity-10 text-warning px-3 py-2 fs-6">{centeringScore || '—'}</span>
                </div>
              </div>
            </div>
            <div className="col-auto ms-auto">
              <div className="d-flex align-items-center gap-3">
                <div className="text-center">
                  <div className="rounded-3 d-flex align-items-center justify-content-center fw-bold text-white" style={{ width: '72px', height: '72px', fontSize: '1.75rem', background: `linear-gradient(135deg, ${gradeColor(finalGrade)}, ${gradeColor(finalGrade)})` }}>
                    {finalGrade || '—'}
                  </div>
                </div>
                <div>
                  <small className="text-muted d-block">Grado</small>
                  <span className="fw-bold fs-5">{gradeText || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="d-flex justify-content-end">
        <button type="button" disabled={loading || !name} onClick={handleSubmit} className="btn btn-gradient d-inline-flex align-items-center gap-2" style={{ minHeight: '48px', paddingLeft: '24px', paddingRight: '24px', fontSize: '0.9375rem', fontWeight: 600 }}>
          {loading ? (
            <><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Procesando...</>
          ) : submitLabel}
        </button>
      </div>
    </div>
  )
}
