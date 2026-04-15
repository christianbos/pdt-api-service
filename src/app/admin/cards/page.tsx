'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Card } from '@/types/card'
import { OrderStatus } from '@/types/order'
import { Search, Plus, Eye, Pencil, Trash2, ChevronLeft, ChevronRight, X, Star, FileText, ArrowUpDown, Filter } from 'lucide-react'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { showSuccess, showError } from '@/lib/toast'

type StatusFilter = 'all' | OrderStatus | 'unassigned'

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'unassigned', label: 'Sin asignar' },
  { value: 'pending', label: 'Pendiente' },
  { value: 'received', label: 'Recibida' },
  { value: 'processing', label: 'En proceso' },
  { value: 'completed', label: 'Completada' },
  { value: 'shipped', label: 'Enviada' },
  { value: 'delivered', label: 'Entregada' },
]

export default function AdminDashboard() {
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCards, setTotalCards] = useState(0)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const cardsPerPage = 20

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true)
      const offset = (currentPage - 1) * cardsPerPage
      const url = `/api/cards?limit=${cardsPerPage}&offset=${offset}&sort=${sortOrder}`
      const response = await fetch(url, {
        headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }
      })

      if (response.ok) {
        const data = await response.json()
        const cardsArray = Array.isArray(data.data?.cards) ? data.data.cards :
                          Array.isArray(data.data) ? data.data : []
        setCards(cardsArray)
        setTotalCards(data.meta?.pagination?.total || data.total || 0)
      } else {
        setCards([])
      }
    } catch {
      setCards([])
      setTotalCards(0)
    } finally {
      setLoading(false)
    }
  }, [currentPage, sortOrder, cardsPerPage])

  useEffect(() => { fetchCards() }, [fetchCards])

  const handleDelete = async (e: React.MouseEvent, certificationNumber: number) => {
    e.stopPropagation()
    e.preventDefault()
    if (!confirm('Estas seguro de que quieres eliminar esta carta?')) return

    try {
      const response = await fetch(`/api/cards/${certificationNumber}`, {
        method: 'DELETE',
        headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }
      })
      if (response.ok) {
        showSuccess('Carta eliminada exitosamente')
        fetchCards()
      } else {
        showError('Error al eliminar la carta')
      }
    } catch {
      showError('Error al eliminar la carta')
    }
  }

  const filteredCards = (Array.isArray(cards) ? cards : []).filter(card => {
    const matchesSearch = !searchTerm ||
      card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.certificationNumber.toString().includes(searchTerm)

    const orderInfo = (card as any).orderInfo
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'unassigned' && !orderInfo) ||
      (orderInfo && orderInfo.status === statusFilter)

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.ceil(totalCards / cardsPerPage)

  // Skeleton loader
  if (loading) {
    return (
      <div className="p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <div className="placeholder-glow"><span className="placeholder col-4" style={{height: '28px', display: 'block', borderRadius: '6px', width: '120px'}}></span></div>
            <div className="placeholder-glow mt-2"><span className="placeholder col-6" style={{height: '14px', display: 'block', borderRadius: '4px', width: '200px'}}></span></div>
          </div>
          <div className="placeholder-glow"><span className="placeholder" style={{height: '36px', width: '120px', display: 'block', borderRadius: '6px'}}></span></div>
        </div>
        <div className="placeholder-glow mb-4"><span className="placeholder col-12" style={{height: '44px', display: 'block', borderRadius: '8px'}}></span></div>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="d-flex align-items-center gap-3 py-3 border-bottom">
            <div className="placeholder-glow"><span className="placeholder" style={{width: '40px', height: '40px', display: 'block', borderRadius: '8px'}}></span></div>
            <div className="flex-grow-1 placeholder-glow">
              <span className="placeholder" style={{height: '16px', display: 'block', borderRadius: '4px', width: `${60 + i * 5}%`}}></span>
              <span className="placeholder mt-1" style={{height: '12px', display: 'block', borderRadius: '4px', width: '30%'}}></span>
            </div>
            <div className="placeholder-glow"><span className="placeholder" style={{width: '60px', height: '24px', display: 'block', borderRadius: '12px'}}></span></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <h2 className="mb-1 fw-bold">Cartas</h2>
          <span className="text-muted" style={{fontSize: '0.875rem'}}>
            {totalCards} carta{totalCards !== 1 ? 's' : ''} registrada{totalCards !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/import" className="btn btn-outline-secondary btn-sm d-none d-md-inline-flex align-items-center" style={{minHeight: '40px'}}>
            <FileText size={15} className="me-1" />
            Importar
          </Link>
          <Link href="/admin/cards/new" className="btn btn-gradient d-inline-flex align-items-center" style={{minHeight: '40px'}}>
            <Plus size={16} className="me-1" />
            Nueva Carta
          </Link>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="d-flex gap-2 mb-3">
        <div className="position-relative flex-grow-1">
          <Search size={16} className="position-absolute top-50 translate-middle-y text-muted" style={{left: '14px'}} />
          <input
            type="search"
            placeholder="Buscar por nombre o # certificacion..."
            className="form-control"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{paddingLeft: '40px', minHeight: '44px'}}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="btn btn-link position-absolute top-50 end-0 translate-middle-y p-1 text-muted"
              aria-label="Limpiar busqueda"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button
          className="btn btn-outline-secondary d-flex align-items-center gap-1"
          onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
          title={`Ordenar ${sortOrder === 'asc' ? 'descendente' : 'ascendente'}`}
          style={{minHeight: '44px', minWidth: '44px'}}
        >
          <ArrowUpDown size={16} />
          <span className="d-none d-md-inline">
            {sortOrder === 'desc' ? 'Recientes' : 'Antiguas'}
          </span>
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="d-flex gap-2 mb-4 overflow-auto pb-1" style={{scrollbarWidth: 'none'}}>
        {STATUS_FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => { setStatusFilter(f.value); setCurrentPage(1) }}
            className={`btn btn-sm rounded-pill px-3 flex-shrink-0 ${
              statusFilter === f.value
                ? 'btn-primary'
                : 'btn-outline-secondary'
            }`}
            style={{minHeight: '34px', fontSize: '0.8125rem', fontWeight: 500, transition: 'all 0.15s ease'}}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Cards Table */}
      <div className="card border-0" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)'}}>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr style={{borderBottom: '2px solid var(--pdt-border)'}}>
                <th className="py-3 ps-4" style={{fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--pdt-text-secondary)'}}>Carta</th>
                <th className="py-3 d-none d-lg-table-cell" style={{fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--pdt-text-secondary)'}}>Set</th>
                <th className="py-3" style={{fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--pdt-text-secondary)'}}>Cert #</th>
                <th className="py-3" style={{fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--pdt-text-secondary)'}}>Grado</th>
                <th className="py-3" style={{fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--pdt-text-secondary)'}}>Estado</th>
                <th className="py-3 pe-4 text-end" style={{fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--pdt-text-secondary)'}}></th>
              </tr>
            </thead>
            <tbody>
              {filteredCards.map((card) => {
                const orderInfo = (card as any).orderInfo
                return (
                  <tr key={card.certificationNumber} style={{cursor: 'pointer', transition: 'background 0.1s ease'}}>
                    <td className="ps-4 py-3">
                      <Link href={`/admin/cards/${card.certificationNumber}`} className="text-decoration-none">
                        <div className="fw-semibold text-truncate" style={{maxWidth: '220px', color: 'var(--pdt-text)'}}>
                          {card.name}
                        </div>
                        <span style={{fontSize: '0.75rem', color: 'var(--pdt-text-secondary)'}}>
                          {card.rarity} {card.tcg ? `\u00B7 ${card.tcg}` : ''}
                        </span>
                      </Link>
                    </td>
                    <td className="d-none d-lg-table-cell">
                      <span style={{fontSize: '0.875rem', color: 'var(--pdt-text)'}}>{card.set}</span>
                      <div style={{fontSize: '0.75rem', color: 'var(--pdt-text-secondary)', fontFamily: 'monospace'}}>{card.number}</div>
                    </td>
                    <td>
                      <code style={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--pdt-primary)',
                        background: 'rgba(37,99,235,0.06)',
                        padding: '4px 8px',
                        borderRadius: '6px'
                      }}>
                        #{card.certificationNumber}
                      </code>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div style={{
                          width: '32px', height: '6px',
                          borderRadius: '3px',
                          background: '#E2E8F0',
                          overflow: 'hidden',
                          flexShrink: 0
                        }}>
                          <div style={{
                            width: `${(card.finalGrade / 10) * 100}%`,
                            height: '100%',
                            borderRadius: '3px',
                            background: card.finalGrade >= 9 ? 'var(--pdt-success)' :
                                       card.finalGrade >= 7 ? 'var(--pdt-warning)' :
                                       'var(--pdt-danger)',
                            transition: 'width 0.3s ease'
                          }} />
                        </div>
                        <span style={{
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                          color: card.finalGrade >= 9 ? 'var(--pdt-success)' :
                                 card.finalGrade >= 7 ? 'var(--pdt-warning)' :
                                 'var(--pdt-danger)'
                        }}>
                          {card.finalGrade}
                        </span>
                      </div>
                    </td>
                    <td>
                      {orderInfo ? (
                        <StatusBadge status={orderInfo.status} size="sm" />
                      ) : (
                        <span className="badge" style={{ background: '#F1F5F9', color: '#94A3B8', fontWeight: 500, fontSize: '0.75rem' }}>
                          Sin asignar
                        </span>
                      )}
                    </td>
                    <td className="pe-4 text-end">
                      <div className="d-flex gap-1 justify-content-end">
                        <Link
                          href={`/admin/cards/${card.certificationNumber}/edit`}
                          className="btn btn-sm d-inline-flex align-items-center justify-content-center"
                          style={{width: '36px', height: '36px', padding: 0, color: 'var(--pdt-text-secondary)', border: '1px solid var(--pdt-border)', borderRadius: '8px', transition: 'all 0.15s ease'}}
                          title="Editar"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          onClick={(e) => handleDelete(e, card.certificationNumber)}
                          className="btn btn-sm d-inline-flex align-items-center justify-content-center"
                          style={{width: '36px', height: '36px', padding: 0, color: 'var(--pdt-danger)', border: '1px solid #FECACA', borderRadius: '8px', transition: 'all 0.15s ease'}}
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredCards.length === 0 && (
          <div className="text-center py-5 px-4">
            <div style={{
              width: '64px', height: '64px',
              borderRadius: '16px',
              background: 'var(--pdt-surface)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}>
              <FileText size={28} style={{color: 'var(--pdt-text-secondary)'}} />
            </div>
            <h5 className="fw-semibold mb-2" style={{color: 'var(--pdt-text)'}}>
              {searchTerm || statusFilter !== 'all' ? 'Sin resultados' : 'Aun no hay cartas'}
            </h5>
            <p className="mb-0" style={{color: 'var(--pdt-text-secondary)', maxWidth: '360px', margin: '0 auto'}}>
              {searchTerm
                ? 'Intenta con otros terminos o cambia el filtro de estado.'
                : statusFilter !== 'all'
                ? 'No hay cartas con este estado. Prueba otro filtro.'
                : 'Registra tu primera carta para comenzar a administrar tu inventario.'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Link href="/admin/cards/new" className="btn btn-gradient mt-3">
                <Plus size={16} className="me-1" />
                Nueva Carta
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-4 pt-3">
          <span className="text-muted" style={{fontSize: '0.8125rem'}}>
            {((currentPage - 1) * cardsPerPage) + 1}–{Math.min(currentPage * cardsPerPage, totalCards)} de {totalCards}
          </span>
          <div className="d-flex gap-1">
            <button
              className="btn btn-sm btn-outline-secondary d-flex align-items-center"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{minWidth: '36px', minHeight: '36px', borderRadius: '8px'}}
            >
              <ChevronLeft size={16} />
            </button>
            {[...Array(Math.min(totalPages, 5))].map((_, index) => {
              let pageNumber: number
              if (totalPages <= 5) {
                pageNumber = index + 1
              } else if (currentPage <= 3) {
                pageNumber = index + 1
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + index
              } else {
                pageNumber = currentPage - 2 + index
              }
              if (pageNumber > totalPages || pageNumber < 1) return null

              return (
                <button
                  key={pageNumber}
                  className={`btn btn-sm ${currentPage === pageNumber ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setCurrentPage(pageNumber)}
                  style={{minWidth: '36px', minHeight: '36px', borderRadius: '8px', fontWeight: 500, fontVariantNumeric: 'tabular-nums'}}
                >
                  {pageNumber}
                </button>
              )
            })}
            <button
              className="btn btn-sm btn-outline-secondary d-flex align-items-center"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              style={{minWidth: '36px', minHeight: '36px', borderRadius: '8px'}}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
