'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { CreditCard, Users, Package, Star, Plus, Upload, FileText } from 'lucide-react'

interface Stats {
  totalCards: number
  totalCustomers: number
  activeOrders: number
  avgGrade: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ totalCards: 0, totalCustomers: 0, activeOrders: 0, avgGrade: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const headers = { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '' }

        const [cardsRes, customersRes, ordersRes] = await Promise.all([
          fetch('/api/cards?limit=1000', { headers }),
          fetch('/api/customers?limit=1', { headers }),
          fetch('/api/orders?limit=1000', { headers }),
        ])

        let totalCards = 0, avgGrade = 0, totalCustomers = 0, activeOrders = 0

        if (cardsRes.ok) {
          const data = await cardsRes.json()
          const cards = data.data?.cards || []
          totalCards = data.meta?.pagination?.total || cards.length
          if (cards.length > 0) {
            avgGrade = cards.reduce((sum: number, c: any) => sum + (c.finalGrade || 0), 0) / cards.length
          }
        }

        if (customersRes.ok) {
          const data = await customersRes.json()
          totalCustomers = data.data?.pagination?.total || 0
        }

        if (ordersRes.ok) {
          const data = await ordersRes.json()
          const orders = data.data?.orders || []
          activeOrders = orders.filter((o: any) => !['completed', 'shipped', 'delivered'].includes(o.status)).length
        }

        setStats({ totalCards, totalCustomers, activeOrders, avgGrade: Math.round(avgGrade * 10) / 10 })
      } catch (err) {
        console.error('Error loading stats:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const kpis = [
    { label: 'Total Cartas', value: stats.totalCards, icon: CreditCard, color: '#2563EB', bg: '#EFF6FF' },
    { label: 'Total Clientes', value: stats.totalCustomers, icon: Users, color: '#7C3AED', bg: '#F5F3FF' },
    { label: 'Ordenes Activas', value: stats.activeOrders, icon: Package, color: '#D97706', bg: '#FFFBEB' },
    { label: 'Grado Promedio', value: stats.avgGrade, icon: Star, color: '#16A34A', bg: '#F0FDF4' },
  ]

  return (
    <div className="p-4">
      <div className="mb-4">
        <h1 className="h3 mb-1 fw-bold">Dashboard</h1>
        <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>Resumen general del sistema de gradeo</p>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="col-6 col-lg-3">
            <div className="kpi-card">
              <div className="d-flex align-items-center gap-3 mb-2">
                <div className="kpi-icon" style={{ background: kpi.bg, color: kpi.color }}>
                  <kpi.icon size={20} />
                </div>
                <span className="kpi-label">{kpi.label}</span>
              </div>
              <div className="kpi-value">
                {loading ? (
                  <div className="spinner-border spinner-border-sm text-muted" />
                ) : (
                  kpi.value
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-4">
        <h2 className="h6 fw-semibold text-muted text-uppercase mb-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>Acciones rapidas</h2>
        <div className="row g-3">
          <div className="col-sm-4">
            <Link href="/admin/cards/new" className="text-decoration-none">
              <div className="border rounded p-3 d-flex align-items-center gap-3 bg-white" style={{ transition: 'box-shadow 0.2s' }}>
                <div className="rounded p-2" style={{ background: '#EFF6FF', color: '#2563EB' }}>
                  <Plus size={20} />
                </div>
                <div>
                  <div className="fw-semibold" style={{ color: 'var(--pdt-text)', fontSize: '0.9rem' }}>Nueva Carta</div>
                  <div style={{ color: 'var(--pdt-text-secondary)', fontSize: '0.8rem' }}>Crear carta de gradeo</div>
                </div>
              </div>
            </Link>
          </div>
          <div className="col-sm-4">
            <Link href="/admin/import" className="text-decoration-none">
              <div className="border rounded p-3 d-flex align-items-center gap-3 bg-white">
                <div className="rounded p-2" style={{ background: '#F0FDF4', color: '#16A34A' }}>
                  <Upload size={20} />
                </div>
                <div>
                  <div className="fw-semibold" style={{ color: 'var(--pdt-text)', fontSize: '0.9rem' }}>Importar Excel</div>
                  <div style={{ color: 'var(--pdt-text-secondary)', fontSize: '0.8rem' }}>Carga masiva de cartas</div>
                </div>
              </div>
            </Link>
          </div>
          <div className="col-sm-4">
            <Link href="/admin/orders/new" className="text-decoration-none">
              <div className="border rounded p-3 d-flex align-items-center gap-3 bg-white">
                <div className="rounded p-2" style={{ background: '#FFFBEB', color: '#D97706' }}>
                  <FileText size={20} />
                </div>
                <div>
                  <div className="fw-semibold" style={{ color: 'var(--pdt-text)', fontSize: '0.9rem' }}>Nueva Orden</div>
                  <div style={{ color: 'var(--pdt-text-secondary)', fontSize: '0.8rem' }}>Registrar nueva orden</div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
