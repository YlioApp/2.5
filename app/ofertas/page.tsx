'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { PlusCircle, Search, FileText, ChevronRight, RefreshCw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Oferta } from '@/lib/types'
import { formatDate } from '@/lib/utils'

export default function OfertasPage() {
  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [filteredOfertas, setFilteredOfertas] = useState<Oferta[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [tarifaFilter, setTarifaFilter] = useState('')

  // Cargar ofertas
  const loadOfertas = async () => {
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
      setFilteredOfertas(data || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadOfertas()
  }, [])

  // Filtrar ofertas
  useEffect(() => {
    let filtered = [...ofertas]

    // Filtro por búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(o => 
        o.id_oferta?.toLowerCase().includes(term) ||
        o.oferta_denominacion?.toLowerCase().includes(term) ||
        o.cliente_denominacion?.toLowerCase().includes(term) ||
        o.cups?.toLowerCase().includes(term)
      )
    }

    // Filtro por tarifa
    if (tarifaFilter) {
      filtered = filtered.filter(o => o.tarifa_acceso === tarifaFilter)
    }

    setFilteredOfertas(filtered)
  }, [searchTerm, tarifaFilter, ofertas])

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ylio-gray-900">Ofertas</h1>
          <p className="text-ylio-gray-500 mt-1">
            {ofertas.length} oferta{ofertas.length !== 1 ? 's' : ''} en total
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={loadOfertas}
            className="btn-ghost flex items-center gap-2"
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <Link href="/ofertas/nueva" className="btn-primary flex items-center gap-2">
            <PlusCircle className="w-5 h-5" />
            Nueva Oferta
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ylio-gray-400" />
            <input
              type="text"
              placeholder="Buscar por ID, cliente, denominación o CUPS..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-base pl-10"
            />
          </div>
          <select 
            className="input-base w-48"
            value={tarifaFilter}
            onChange={(e) => setTarifaFilter(e.target.value)}
          >
            <option value="">Todas las tarifas</option>
            <option value="3.0TD">3.0TD</option>
            <option value="6.1TD">6.1TD</option>
            <option value="6.2TD">6.2TD</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="card text-center py-16">
          <div className="spinner mx-auto mb-4" />
          <p className="text-ylio-gray-500">Cargando ofertas...</p>
        </div>
      ) : filteredOfertas.length === 0 ? (
        <div className="card text-center py-16">
          <FileText className="w-16 h-16 text-ylio-gray-300 mx-auto mb-4" />
          {ofertas.length === 0 ? (
            <>
              <h3 className="text-lg font-medium text-ylio-gray-900 mb-2">No hay ofertas</h3>
              <p className="text-ylio-gray-500 mb-6">Crea tu primera oferta para empezar</p>
              <Link href="/ofertas/nueva" className="btn-primary inline-flex items-center gap-2">
                <PlusCircle className="w-5 h-5" />
                Crear Oferta
              </Link>
            </>
          ) : (
            <>
              <h3 className="text-lg font-medium text-ylio-gray-900 mb-2">Sin resultados</h3>
              <p className="text-ylio-gray-500">No hay ofertas que coincidan con tu búsqueda</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOfertas.map((oferta) => (
            <Link 
              key={oferta.id_oferta} 
              href={`/ofertas/${oferta.id_oferta}`}
              className="card card-hover block group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  {/* ID Badge */}
                  <div className="w-16 h-16 bg-ylio-orange/10 rounded-xl flex items-center justify-center">
                    <span className="text-lg font-bold text-ylio-orange">{oferta.id_oferta}</span>
                  </div>

                  {/* Main Info */}
                  <div>
                    <h3 className="font-semibold text-ylio-gray-900 group-hover:text-ylio-orange transition-colors">
                      {oferta.oferta_denominacion || 'Sin denominación'}
                    </h3>
                    <p className="text-sm text-ylio-gray-500 mt-1">
                      {oferta.cliente_denominacion || 'Sin cliente'}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-ylio-gray-400">
                      <span>{formatDate(oferta.created_at)}</span>
                      {oferta.tarifa_acceso && (
                        <>
                          <span>•</span>
                          <span className="px-2 py-0.5 bg-ylio-gray-100 rounded-full">
                            {oferta.tarifa_acceso}
                          </span>
                        </>
                      )}
                      {oferta.proyecto_provincia && (
                        <>
                          <span>•</span>
                          <span>{oferta.proyecto_provincia}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-6">
                  {/* Stats */}
                  <div className="text-right">
                    {oferta.base_oferta_potencia_pico ? (
                      <p className="text-lg font-semibold text-ylio-gray-900">
                        {oferta.base_oferta_potencia_pico.toLocaleString('es-ES')} kWp
                      </p>
                    ) : (
                      <p className="text-sm text-ylio-gray-400">Sin potencia</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      {oferta.fv_existente === 'si' && (
                        <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                          FV Existente
                        </span>
                      )}
                      {oferta.oferta_fv && (
                        <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
                          Propuesta FV
                        </span>
                      )}
                      {oferta.oferta_bateria && (
                        <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
                          Batería
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="w-5 h-5 text-ylio-gray-400 group-hover:text-ylio-orange group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
