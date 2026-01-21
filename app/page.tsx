'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  FileText, 
  PlusCircle, 
  Zap,
  Calendar,
  RefreshCw
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Oferta } from '@/lib/types'
import { formatDate } from '@/lib/utils'

export default function DashboardPage() {
  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('ofertas')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching ofertas:', error)
        return
      }

      setOfertas(data || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Calcular estadísticas
  const totalOfertas = ofertas.length
  const potenciaTotal = ofertas.reduce((acc, o) => acc + (o.base_oferta_potencia_pico || 0), 0)
  const ultimasOfertas = ofertas.slice(0, 5)

  // Ofertas este mes
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const ofertasMes = ofertas.filter(o => new Date(o.created_at || '') >= startOfMonth).length

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ylio-gray-900">Dashboard</h1>
          <p className="text-ylio-gray-500 mt-1">Resumen de actividad y ofertas recientes</p>
        </div>
        <button 
          onClick={loadData}
          className="btn-ghost flex items-center gap-2"
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ylio-gray-500">Total Ofertas</p>
              <p className="text-3xl font-bold text-ylio-gray-900 mt-1">
                {isLoading ? '-' : totalOfertas}
              </p>
            </div>
            <div className="w-12 h-12 bg-ylio-orange/10 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-ylio-orange" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ylio-gray-500">Potencia Total</p>
              <p className="text-3xl font-bold text-ylio-gray-900 mt-1">
                {isLoading ? '-' : potenciaTotal.toLocaleString('es-ES', { maximumFractionDigits: 1 })}
                <span className="text-lg font-normal text-ylio-gray-500 ml-1">kWp</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ylio-gray-500">Este mes</p>
              <p className="text-3xl font-bold text-ylio-gray-900 mt-1">
                {isLoading ? '-' : ofertasMes}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link href="/ofertas/nueva" className="card card-hover group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-ylio-orange rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
              <PlusCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-ylio-gray-900">Nueva Oferta</h3>
              <p className="text-sm text-ylio-gray-500">Crear una nueva oferta FV</p>
            </div>
          </div>
        </Link>

        <Link href="/ofertas" className="card card-hover group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-ylio-gray-700 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-ylio-gray-900">Ver Ofertas</h3>
              <p className="text-sm text-ylio-gray-500">Listado de todas las ofertas</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Offers */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-ylio-gray-900">Últimas Ofertas</h2>
          <Link href="/ofertas" className="text-sm text-ylio-orange hover:underline">
            Ver todas
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="spinner mx-auto mb-4" />
            <p className="text-ylio-gray-500">Cargando...</p>
          </div>
        ) : ultimasOfertas.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-ylio-gray-300 mx-auto mb-4" />
            <p className="text-ylio-gray-500">No hay ofertas todavía</p>
            <Link href="/ofertas/nueva" className="btn-primary inline-block mt-4">
              Crear primera oferta
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="table-base">
              <thead className="table-header">
                <tr>
                  <th className="table-header-cell">ID</th>
                  <th className="table-header-cell">Denominación</th>
                  <th className="table-header-cell">Cliente</th>
                  <th className="table-header-cell">Potencia</th>
                  <th className="table-header-cell">Fecha</th>
                </tr>
              </thead>
              <tbody className="table-body">
                {ultimasOfertas.map((oferta) => (
                  <tr key={oferta.id_oferta} className="table-row-hover">
                    <td className="table-cell font-medium text-ylio-orange">
                      <Link href={`/ofertas/${oferta.id_oferta}`}>
                        {oferta.id_oferta}
                      </Link>
                    </td>
                    <td className="table-cell">{oferta.oferta_denominacion || '-'}</td>
                    <td className="table-cell">{oferta.cliente_denominacion || '-'}</td>
                    <td className="table-cell">
                      {oferta.base_oferta_potencia_pico 
                        ? `${oferta.base_oferta_potencia_pico.toLocaleString('es-ES')} kWp`
                        : '-'}
                    </td>
                    <td className="table-cell text-ylio-gray-500">
                      {formatDate(oferta.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
