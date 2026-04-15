'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/types/card'
import { CardImageGallery } from '@/components/admin/CardImageGallery'
import { showError } from '@/lib/toast'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { OrderStatus } from '@/types/order'
import { Pencil, Package, ArrowLeft, Calendar, Layers, CornerDownRight, Crosshair, SquareStack } from 'lucide-react'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ certificationNumber: string }>
}

function ScoreBar({ value, label }: { value: number | undefined | null; label: string }) {
  const score = value ?? 0
  const pct = (score / 10) * 100
  const color = score >= 9 ? 'var(--pdt-success)' : score >= 7 ? 'var(--pdt-warning)' : score > 0 ? 'var(--pdt-danger)' : '#CBD5E1'

  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between align-items-center mb-1">
        <span style={{fontSize: '0.8125rem', fontWeight: 500, color: 'var(--pdt-text)'}}>{label}</span>
        <span style={{fontSize: '0.875rem', fontWeight: 700, color, fontVariantNumeric: 'tabular-nums'}}>
          {score > 0 ? score.toFixed(1) : '--'}
        </span>
      </div>
      <div style={{height: '6px', borderRadius: '3px', background: '#E2E8F0', overflow: 'hidden'}}>
        <div style={{
          width: `${pct}%`,
          height: '100%',
          borderRadius: '3px',
          background: color,
          transition: 'width 0.4s ease'
        }} />
      </div>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="d-flex justify-content-between align-items-start py-2" style={{borderBottom: '1px solid #F1F5F9'}}>
      <span style={{fontSize: '0.8125rem', color: 'var(--pdt-text-secondary)', flexShrink: 0}}>{label}</span>
      <span style={{fontSize: '0.875rem', fontWeight: 500, color: 'var(--pdt-text)', textAlign: 'right'}}>{value}</span>
    </div>
  )
}

function GradingSection({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="card border-0 mb-3" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)'}}>
      <div className="card-body p-3">
        <div className="d-flex align-items-center gap-2 mb-3">
          <Icon size={16} style={{color: 'var(--pdt-text-secondary)'}} />
          <h6 className="mb-0 fw-semibold" style={{fontSize: '0.875rem'}}>{title}</h6>
        </div>
        {children}
      </div>
    </div>
  )
}

function SubScoreGrid({ label, scores }: { label: string; scores: Record<string, number | undefined> }) {
  return (
    <div className="mb-3">
      <div className="fw-medium mb-2" style={{fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--pdt-text-secondary)'}}>
        {label}
      </div>
      <div className="row g-2">
        {Object.entries(scores).map(([key, val]) => (
          <div key={key} className="col-6 col-md-3">
            <div className="text-center p-2 rounded-2" style={{background: 'var(--pdt-surface)'}}>
              <div style={{fontSize: '0.6875rem', color: 'var(--pdt-text-secondary)', textTransform: 'capitalize'}}>{key}</div>
              <div style={{fontSize: '1rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: (val ?? 0) > 0 ? 'var(--pdt-text)' : '#CBD5E1'}}>
                {val ?? '--'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CardDetailPage({ params }: PageProps) {
  const router = useRouter()
  const [card, setCard] = useState<Card | null>(null)
  const [orderInfo, setOrderInfo] = useState<{ orderId: string; orderUuid: string; status: OrderStatus } | null>(null)
  const [loading, setLoading] = useState(true)
  const [certificationNumber, setCertificationNumber] = useState<string>('')

  useEffect(() => {
    params.then(p => setCertificationNumber(p.certificationNumber))
  }, [params])

  const fetchCard = useCallback(async () => {
    try {
      const response = await fetch(`/api/cards/${certificationNumber}`, {
        headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }
      })

      if (response.ok) {
        const cardData = await response.json()
        setCard(cardData)

        if (cardData.documentId) {
          try {
            const cardsListRes = await fetch(`/api/cards?limit=1&search=${certificationNumber}`, {
              headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }
            })
            if (cardsListRes.ok) {
              const listData = await cardsListRes.json()
              const cardWithOrder = listData.data?.cards?.find(
                (c: any) => c.certificationNumber === cardData.certificationNumber
              )
              if (cardWithOrder?.orderInfo) setOrderInfo(cardWithOrder.orderInfo)
            }
          } catch { /* optional */ }
        }
      } else {
        showError('Carta no encontrada')
        router.push('/admin/cards')
      }
    } catch {
      showError('Error al cargar la carta')
      router.push('/admin/cards')
    } finally {
      setLoading(false)
    }
  }, [certificationNumber, router])

  useEffect(() => {
    if (certificationNumber) fetchCard()
  }, [certificationNumber, fetchCard])

  if (loading) {
    return (
      <div className="p-4">
        <div className="placeholder-glow">
          <span className="placeholder" style={{height: '20px', width: '100px', display: 'block', borderRadius: '4px'}}></span>
          <span className="placeholder mt-3" style={{height: '32px', width: '250px', display: 'block', borderRadius: '6px'}}></span>
          <div className="row mt-4 g-4">
            <div className="col-lg-8"><span className="placeholder" style={{height: '300px', width: '100%', display: 'block', borderRadius: '12px'}}></span></div>
            <div className="col-lg-4"><span className="placeholder" style={{height: '300px', width: '100%', display: 'block', borderRadius: '12px'}}></span></div>
          </div>
        </div>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="text-center p-5">
        <h5 style={{color: 'var(--pdt-text-secondary)'}}>Carta no encontrada</h5>
      </div>
    )
  }

  const gradeColor = card.finalGrade >= 9 ? 'var(--pdt-success)' : card.finalGrade >= 7 ? 'var(--pdt-warning)' : 'var(--pdt-danger)'

  return (
    <div className="p-4">
      {/* Back + Header */}
      <Link href="/admin/cards" className="text-decoration-none d-inline-flex align-items-center gap-1 mb-3" style={{color: 'var(--pdt-text-secondary)', fontSize: '0.875rem'}}>
        <ArrowLeft size={16} />
        Volver a cartas
      </Link>

      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <div className="d-flex align-items-center gap-3 mb-1">
            <h1 className="h3 mb-0 fw-bold">{card.name}</h1>
            <span className="fw-bold rounded-2 px-2 py-1" style={{
              fontSize: '1.125rem',
              color: gradeColor,
              background: card.finalGrade >= 9 ? 'rgba(22,163,74,0.08)' :
                         card.finalGrade >= 7 ? 'rgba(217,119,6,0.08)' :
                         'rgba(220,38,38,0.08)'
            }}>
              {card.finalGrade}/10
            </span>
          </div>
          <div className="d-flex align-items-center gap-2 mt-1">
            <code style={{fontSize: '0.8125rem', fontWeight: 600, color: 'var(--pdt-primary)', background: 'rgba(37,99,235,0.06)', padding: '2px 8px', borderRadius: '4px'}}>
              #{card.certificationNumber}
            </code>
            <span style={{color: 'var(--pdt-border)'}}>|</span>
            <span style={{fontSize: '0.8125rem', color: 'var(--pdt-text-secondary)'}}>
              {card.set} &middot; {card.number}
            </span>
          </div>
        </div>

        <Link
          href={`/admin/cards/${card.certificationNumber}/edit`}
          className="btn btn-gradient d-inline-flex align-items-center gap-2"
          style={{minHeight: '44px'}}
        >
          <Pencil size={16} />
          <span className="d-none d-sm-inline">Editar</span>
        </Link>
      </div>

      {/* Status Bar */}
      <div className="d-flex align-items-center gap-3 p-3 rounded-3 mb-4" style={{background: 'var(--pdt-card-bg)', border: '1px solid var(--pdt-border)'}}>
        <Package size={18} style={{color: 'var(--pdt-text-secondary)', flexShrink: 0}} />
        <div className="d-flex align-items-center gap-2 flex-grow-1">
          <span style={{fontSize: '0.8125rem', color: 'var(--pdt-text-secondary)'}}>Orden:</span>
          {orderInfo ? (
            <>
              <StatusBadge status={orderInfo.status} size="sm" />
              <Link href={`/admin/orders/${orderInfo.orderId}`} style={{fontSize: '0.8125rem', color: 'var(--pdt-primary)', fontWeight: 500}}>
                {orderInfo.orderUuid}
              </Link>
            </>
          ) : (
            <span style={{fontSize: '0.8125rem', color: '#94A3B8'}}>Sin asignar a una orden</span>
          )}
        </div>
      </div>

      <div className="row g-4">
        {/* Left: Info */}
        <div className="col-lg-8">
          <div className="card border-0 mb-4" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)'}}>
            <div className="card-body p-4">
              <h5 className="fw-semibold mb-3">Informacion General</h5>
              <div className="row">
                <div className="col-md-6">
                  <InfoItem label="Nombre" value={card.name} />
                  <InfoItem label="Set" value={card.set} />
                  <InfoItem label="Numero" value={<code>{card.number}</code>} />
                  <InfoItem label="Ano" value={card.year} />
                  <InfoItem label="TCG" value={card.tcg || <span style={{color: '#CBD5E1'}}>--</span>} />
                </div>
                <div className="col-md-6">
                  <InfoItem label="Rareza" value={card.rarity} />
                  <InfoItem label="Texto de Grado" value={card.gradeText || <span style={{color: '#CBD5E1'}}>--</span>} />
                  <InfoItem label="Version" value={card.version} />
                  <InfoItem label="Scan 3D" value={card.has3DScan ? 'Si' : 'No'} />
                  <InfoItem label="Fecha de Gradeo" value={
                    card.gradeDate
                      ? new Date(card.gradeDate).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'})
                      : <span style={{color: '#CBD5E1'}}>--</span>
                  } />
                </div>
              </div>
            </div>
          </div>

          {card.notes && (
            <div className="card border-0 mb-4" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)'}}>
              <div className="card-body p-4">
                <h6 className="fw-semibold mb-2">Notas</h6>
                <p className="mb-0" style={{color: 'var(--pdt-text-secondary)', lineHeight: 1.6}}>{card.notes}</p>
              </div>
            </div>
          )}

          {/* Grading Details - Visible, not collapsed */}
          <h5 className="fw-semibold mb-3">Detalles de Gradeo</h5>

          {card.surface && (
            <GradingSection title="Superficie" icon={Layers}>
              <ScoreBar value={card.surface.finalScore} label="Score Final" />
              <SubScoreGrid label="Frente" scores={{color: card.surface.front?.color, rayones: card.surface.front?.scratches}} />
              <SubScoreGrid label="Reverso" scores={{color: card.surface.back?.color, rayones: card.surface.back?.scratches}} />
              {(card.surface.bent ?? 0) > 0 && (
                <div className="small" style={{color: 'var(--pdt-text-secondary)'}}>Curvatura: {card.surface.bent}</div>
              )}
            </GradingSection>
          )}

          {card.edges && (
            <GradingSection title="Bordes" icon={SquareStack}>
              <ScoreBar value={card.edges.finalScore} label="Score Final" />
              <SubScoreGrid label="Frente" scores={{izq: card.edges.front?.left, sup: card.edges.front?.top, der: card.edges.front?.right, inf: card.edges.front?.bottom}} />
              <SubScoreGrid label="Reverso" scores={{izq: card.edges.back?.left, sup: card.edges.back?.top, der: card.edges.back?.right, inf: card.edges.back?.bottom}} />
            </GradingSection>
          )}

          {card.corners && (
            <GradingSection title="Esquinas" icon={CornerDownRight}>
              <ScoreBar value={card.corners.finalScore} label="Score Final" />
              <SubScoreGrid label="Frente" scores={{supIzq: card.corners.front?.topLeft, supDer: card.corners.front?.topRight, infIzq: card.corners.front?.bottomLeft, infDer: card.corners.front?.bottomRight}} />
              <SubScoreGrid label="Reverso" scores={{supIzq: card.corners.back?.topLeft, supDer: card.corners.back?.topRight, infIzq: card.corners.back?.bottomLeft, infDer: card.corners.back?.bottomRight}} />
            </GradingSection>
          )}

          {card.centering && (
            <GradingSection title="Centrado" icon={Crosshair}>
              <ScoreBar value={card.centering.finalScore} label="Score Final" />
              <div className="row g-3">
                <div className="col-6">
                  <ScoreBar value={card.centering.frontScore} label="Frente" />
                </div>
                <div className="col-6">
                  <ScoreBar value={card.centering.backScore} label="Reverso" />
                </div>
              </div>
              <SubScoreGrid label="Frente" scores={{izq: card.centering.front?.left, sup: card.centering.front?.top, der: card.centering.front?.right, inf: card.centering.front?.bottom}} />
              <SubScoreGrid label="Reverso" scores={{izq: card.centering.back?.left, sup: card.centering.back?.top, der: card.centering.back?.right, inf: card.centering.back?.bottom}} />
            </GradingSection>
          )}
        </div>

        {/* Right: Scores Summary + Quick Actions */}
        <div className="col-lg-4">
          <div className="card border-0 mb-4" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)', position: 'sticky', top: '24px'}}>
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <div style={{
                  fontSize: '3rem',
                  fontWeight: 800,
                  color: gradeColor,
                  lineHeight: 1,
                  fontVariantNumeric: 'tabular-nums'
                }}>
                  {card.finalGrade}
                </div>
                <div style={{fontSize: '0.8125rem', color: 'var(--pdt-text-secondary)', marginTop: '4px'}}>Grado Final / 10</div>
              </div>

              <ScoreBar value={card.surface?.finalScore} label="Superficie" />
              <ScoreBar value={card.edges?.finalScore} label="Bordes" />
              <ScoreBar value={card.corners?.finalScore} label="Esquinas" />
              <ScoreBar value={card.centering?.finalScore} label="Centrado" />

              <hr style={{borderColor: 'var(--pdt-border)'}} />

              <div className="d-flex align-items-center gap-2 text-muted" style={{fontSize: '0.8125rem'}}>
                <Calendar size={14} />
                <span>Creado: {new Date(card.createdAt).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'})}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="mt-4">
        <CardImageGallery
          images={card.images}
          certificationNumber={card.certificationNumber}
          onImageDeleted={fetchCard}
        />
      </div>
    </div>
  )
}
