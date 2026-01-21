'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Edit, 
  Save, 
  Trash2, 
  FileText, 
  Receipt, 
  Zap, 
  Lightbulb,
  MapPin,
  User,
  Calendar,
  CheckCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Oferta, InversorExistente, ModuloExistente, BateriaExistente, InversorPropuesta, ModuloPropuesta, AreaPropuesta, BateriaPropuesta } from '@/lib/types'
import { formatDate, formatNumber } from '@/lib/utils'
import { cn } from '@/lib/utils'

type TabType = 'resumen' | 'proyecto' | 'tarifa' | 'existente' | 'propuesta'

export default function OfertaDetailPage() {
  const params = useParams()
  const router = useRouter()
  const ofertaId = params.id as string

  const [oferta, setOferta] = useState<Oferta | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('resumen')
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)

  // Equipos
  const [modulosExistentes, setModulosExistentes] = useState<ModuloExistente[]>([])
  const [inversoresExistentes, setInversoresExistentes] = useState<InversorExistente[]>([])
  const [bateriasExistentes, setBateriasExistentes] = useState<BateriaExistente[]>([])
  const [modulosPropuesta, setModulosPropuesta] = useState<ModuloPropuesta[]>([])
  const [inversoresPropuesta, setInversoresPropuesta] = useState<InversorPropuesta[]>([])
  const [areasPropuesta, setAreasPropuesta] = useState<AreaPropuesta[]>([])
  const [bateriasPropuesta, setBateriasPropuesta] = useState<BateriaPropuesta[]>([])

  useEffect(() => {
    loadOferta()
  }, [ofertaId])

  const loadOferta = async () => {
    setIsLoading(true)
    try {
      // Cargar oferta principal
      const { data: ofertaData, error } = await supabase
        .from('ofertas')
        .select('*')
        .eq('id_oferta', ofertaId)
        .single()

      if (error) throw error
      setOferta(ofertaData)

      // Cargar equipos relacionados
      const [modExist, invExist, batExist, modProp, invProp, areasProp, batProp] = await Promise.all([
        supabase.from('ofertas_modulos_existentes').select('*').eq('id_oferta', ofertaId).order('modulo_idx'),
        supabase.from('ofertas_inversores_existentes').select('*').eq('id_oferta', ofertaId).order('inversor_idx'),
        supabase.from('ofertas_baterias_existentes').select('*').eq('id_oferta', ofertaId).order('bateria_idx'),
        supabase.from('ofertas_prop_modulos').select('*').eq('id_oferta', ofertaId).order('modulo_idx'),
        supabase.from('ofertas_prop_inversores').select('*').eq('id_oferta', ofertaId).order('inversor_idx'),
        supabase.from('ofertas_prop_areas').select('*').eq('id_oferta', ofertaId).order('area_idx'),
        supabase.from('ofertas_prop_baterias').select('*').eq('id_oferta', ofertaId).order('bateria_idx'),
      ])

      setModulosExistentes(modExist.data || [])
      setInversoresExistentes(invExist.data || [])
      setBateriasExistentes(batExist.data || [])
      setModulosPropuesta(modProp.data || [])
      setInversoresPropuesta(invProp.data || [])
      setAreasPropuesta(areasProp.data || [])
      setBateriasPropuesta(batProp.data || [])

    } catch (error) {
      console.error('Error loading oferta:', error)
      toast.error('Error al cargar la oferta')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta oferta? Esta acción no se puede deshacer.')) {
      return
    }

    setIsDeleting(true)
    try {
      const { error } = await supabase
        .from('ofertas')
        .delete()
        .eq('id_oferta', ofertaId)

      if (error) throw error

      toast.success('Oferta eliminada')
      router.push('/ofertas')
    } catch (error) {
      console.error('Error deleting:', error)
      toast.error('Error al eliminar la oferta')
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-ylio-gray-500">Cargando oferta...</p>
        </div>
      </div>
    )
  }

  if (!oferta) {
    return (
      <div className="text-center py-16">
        <FileText className="w-16 h-16 text-ylio-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-ylio-gray-900 mb-2">Oferta no encontrada</h2>
        <p className="text-ylio-gray-500 mb-6">La oferta {ofertaId} no existe</p>
        <Link href="/ofertas" className="btn-primary">
          Volver a ofertas
        </Link>
      </div>
    )
  }

  const tabs = [
    { id: 'resumen' as TabType, name: 'Resumen', icon: FileText },
    { id: 'proyecto' as TabType, name: 'Proyecto', icon: User },
    { id: 'tarifa' as TabType, name: 'Tarifa', icon: Receipt },
    { id: 'existente' as TabType, name: 'Situación Actual', icon: Zap },
    { id: 'propuesta' as TabType, name: 'Propuesta', icon: Lightbulb },
  ]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/ofertas" className="p-2 hover:bg-ylio-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-ylio-gray-500" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-ylio-gray-900">
                {oferta.oferta_denominacion || 'Sin denominación'}
              </h1>
              <span className="px-3 py-1 bg-ylio-orange/10 text-ylio-orange font-mono font-medium rounded-lg">
                {oferta.id_oferta}
              </span>
            </div>
            <p className="text-ylio-gray-500 mt-1">
              {oferta.cliente_denominacion || 'Sin cliente'} • Creada el {formatDate(oferta.created_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href={`/ofertas/nueva?clone=${ofertaId}`} className="btn-secondary flex items-center gap-2">
            <Edit className="w-4 h-4" />
            Editar
          </Link>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="btn-ghost text-red-600 hover:bg-red-50 flex items-center gap-2"
          >
            {isDeleting ? <div className="spinner" /> : <Trash2 className="w-4 h-4" />}
            Eliminar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-ylio-gray-200 mb-6">
        <nav className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                activeTab === tab.id
                  ? 'border-ylio-orange text-ylio-orange'
                  : 'border-transparent text-ylio-gray-500 hover:text-ylio-gray-700'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="card">
        {activeTab === 'resumen' && (
          <TabResumen 
            oferta={oferta} 
            modulosPropuesta={modulosPropuesta}
            inversoresPropuesta={inversoresPropuesta}
            areasPropuesta={areasPropuesta}
          />
        )}
        {activeTab === 'proyecto' && <TabProyecto oferta={oferta} />}
        {activeTab === 'tarifa' && <TabTarifa oferta={oferta} />}
        {activeTab === 'existente' && (
          <TabExistente 
            oferta={oferta}
            modulos={modulosExistentes}
            inversores={inversoresExistentes}
            baterias={bateriasExistentes}
          />
        )}
        {activeTab === 'propuesta' && (
          <TabPropuesta
            oferta={oferta}
            modulos={modulosPropuesta}
            inversores={inversoresPropuesta}
            areas={areasPropuesta}
            baterias={bateriasPropuesta}
          />
        )}
      </div>
    </div>
  )
}

// ============================================================
// TAB COMPONENTS
// ============================================================

function TabResumen({ oferta, modulosPropuesta, inversoresPropuesta, areasPropuesta }: { 
  oferta: Oferta
  modulosPropuesta: ModuloPropuesta[]
  inversoresPropuesta: InversorPropuesta[]
  areasPropuesta: AreaPropuesta[]
}) {
  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-ylio-orange/10 rounded-xl">
          <p className="text-sm text-ylio-orange">Potencia Pico</p>
          <p className="text-2xl font-bold text-ylio-gray-900">
            {oferta.base_oferta_potencia_pico?.toFixed(2) || '-'} <span className="text-sm font-normal">kWp</span>
          </p>
        </div>
        <div className="p-4 bg-blue-50 rounded-xl">
          <p className="text-sm text-blue-600">Potencia Nominal</p>
          <p className="text-2xl font-bold text-ylio-gray-900">
            {oferta.base_oferta_potencia_nominal?.toFixed(2) || '-'} <span className="text-sm font-normal">kW</span>
          </p>
        </div>
        <div className="p-4 bg-green-50 rounded-xl">
          <p className="text-sm text-green-600">Producción Estimada</p>
          <p className="text-2xl font-bold text-ylio-gray-900">
            {oferta.base_oferta_produccion_total?.toLocaleString('es-ES') || '-'} <span className="text-sm font-normal">kWh/año</span>
          </p>
        </div>
        <div className="p-4 bg-purple-50 rounded-xl">
          <p className="text-sm text-purple-600">Horas Nominales</p>
          <p className="text-2xl font-bold text-ylio-gray-900">
            {oferta.base_oferta_horas_nominales?.toFixed(0) || '-'} <span className="text-sm font-normal">h</span>
          </p>
        </div>
      </div>

      {/* Info básica */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-medium text-ylio-gray-900 mb-3 flex items-center gap-2">
            <User className="w-4 h-4 text-ylio-gray-400" />
            Cliente
          </h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-ylio-gray-500">Denominación:</span> {oferta.cliente_denominacion || '-'}</p>
            <p><span className="text-ylio-gray-500">Razón Social:</span> {oferta.cliente_razon_social || '-'}</p>
            <p><span className="text-ylio-gray-500">CIF:</span> {oferta.cliente_cif || '-'}</p>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-ylio-gray-900 mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-ylio-gray-400" />
            Ubicación
          </h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-ylio-gray-500">Dirección:</span> {oferta.proyecto_direccion || '-'}</p>
            <p><span className="text-ylio-gray-500">Municipio:</span> {oferta.proyecto_municipio || '-'}</p>
            <p><span className="text-ylio-gray-500">Provincia:</span> {oferta.proyecto_provincia || '-'}</p>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-ylio-gray-900 mb-3 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-ylio-gray-400" />
            Tarifa
          </h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-ylio-gray-500">CUPS:</span> <span className="font-mono text-xs">{oferta.cups || '-'}</span></p>
            <p><span className="text-ylio-gray-500">Tarifa:</span> {oferta.tarifa_acceso || '-'}</p>
            <p><span className="text-ylio-gray-500">Distribuidora:</span> {oferta.distribuidora || '-'}</p>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-ylio-gray-900 mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-ylio-gray-400" />
            Fechas
          </h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-ylio-gray-500">Solicitud:</span> {formatDate(oferta.oferta_fecha_solicitud)}</p>
            <p><span className="text-ylio-gray-500">Inicio previsto:</span> {formatDate(oferta.oferta_fecha_inicio)}</p>
            <p><span className="text-ylio-gray-500">Versión:</span> {oferta.oferta_version || 1}</p>
          </div>
        </div>
      </div>

      {/* Configuración */}
      <div className="flex items-center gap-4 pt-4 border-t border-ylio-gray-200">
        {oferta.fv_existente === 'si' && (
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> FV Existente
          </span>
        )}
        {oferta.oferta_fv && (
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Propuesta FV
          </span>
        )}
        {oferta.oferta_bateria && (
          <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Batería
          </span>
        )}
      </div>
    </div>
  )
}

function TabProyecto({ oferta }: { oferta: Oferta }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InfoGroup title="Identificación">
          <InfoRow label="Denominación" value={oferta.oferta_denominacion} />
          <InfoRow label="Versión" value={oferta.oferta_version} />
          <InfoRow label="Descripción versión" value={oferta.oferta_descripcion_version} />
          <InfoRow label="Fecha solicitud" value={formatDate(oferta.oferta_fecha_solicitud)} />
          <InfoRow label="Fecha inicio" value={formatDate(oferta.oferta_fecha_inicio)} />
        </InfoGroup>

        <InfoGroup title="Cliente">
          <InfoRow label="Denominación" value={oferta.cliente_denominacion} />
          <InfoRow label="Razón Social" value={oferta.cliente_razon_social} />
          <InfoRow label="CIF" value={oferta.cliente_cif} />
          <InfoRow label="CNAE" value={oferta.cliente_cnae} />
        </InfoGroup>

        <InfoGroup title="Ubicación">
          <InfoRow label="Dirección" value={oferta.proyecto_direccion} />
          <InfoRow label="CP" value={oferta.proyecto_cp} />
          <InfoRow label="Municipio" value={oferta.proyecto_municipio} />
          <InfoRow label="Provincia" value={oferta.proyecto_provincia} />
          <InfoRow label="Comunidad" value={oferta.proyecto_comunidad} />
          <InfoRow label="Ref. Catastral" value={oferta.proyecto_referencia_catastral} />
        </InfoGroup>

        <InfoGroup title="Coordenadas">
          <InfoRow label="Latitud" value={oferta.proyecto_latitud} />
          <InfoRow label="Longitud" value={oferta.proyecto_longitud} />
          <InfoRow label="UTM X" value={oferta.proyecto_coordenada_x} />
          <InfoRow label="UTM Y" value={oferta.proyecto_coordenada_y} />
          <InfoRow label="Huso" value={oferta.proyecto_huso} />
        </InfoGroup>
      </div>
    </div>
  )
}

function TabTarifa({ oferta }: { oferta: Oferta }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InfoGroup title="Suministro">
          <InfoRow label="CUPS" value={oferta.cups} mono />
          <InfoRow label="Tarifa" value={oferta.tarifa_acceso} />
          <InfoRow label="Tensión" value={oferta.tension} />
          <InfoRow label="Distribuidora" value={oferta.distribuidora} />
          <InfoRow label="Comercializadora" value={oferta.comercializadora} />
        </InfoGroup>

        <InfoGroup title="Potencias Contratadas (kW)">
          <div className="grid grid-cols-3 gap-2">
            {[1,2,3,4,5,6].map(p => (
              <InfoRow key={p} label={`P${p}`} value={(oferta as any)[`potencia_p${p}`]} />
            ))}
          </div>
        </InfoGroup>

        <InfoGroup title="Precios Potencia (€/kW·año)">
          <InfoRow label="Tipo" value={oferta.tipo_precios_potencia} />
          <div className="grid grid-cols-3 gap-2 mt-2">
            {[1,2,3,4,5,6].map(p => (
              <InfoRow key={p} label={`P${p}`} value={(oferta as any)[`precio_potencia_p${p}`]} />
            ))}
          </div>
        </InfoGroup>

        <InfoGroup title="Precios Energía (€/kWh)">
          <InfoRow label="Tipo contrato" value={oferta.tipo_contrato_elec} />
          <InfoRow label="Tipo precios" value={oferta.tipo_precios_energia} />
          <div className="grid grid-cols-3 gap-2 mt-2">
            {[1,2,3,4,5,6].map(p => (
              <InfoRow key={p} label={`P${p}`} value={(oferta as any)[`precio_energia_p${p}`]} />
            ))}
          </div>
        </InfoGroup>
      </div>
    </div>
  )
}

function TabExistente({ oferta, modulos, inversores, baterias }: {
  oferta: Oferta
  modulos: ModuloExistente[]
  inversores: InversorExistente[]
  baterias: BateriaExistente[]
}) {
  if (oferta.fv_existente !== 'si' && oferta.almac_existente !== 'si') {
    return (
      <div className="text-center py-12 text-ylio-gray-500">
        No hay instalación existente registrada
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {oferta.fv_existente === 'si' && (
        <>
          <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">Resumen FV Existente</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-blue-600">Potencia Pico</p>
                <p className="font-bold text-blue-900">{oferta.fv_existente_potencia_pico?.toFixed(3) || '-'} kWp</p>
              </div>
              <div>
                <p className="text-blue-600">Potencia Nominal</p>
                <p className="font-bold text-blue-900">{oferta.fv_existente_potencia_nominal?.toFixed(2) || '-'} kW</p>
              </div>
              <div>
                <p className="text-blue-600">Modalidad</p>
                <p className="font-bold text-blue-900">{oferta.fv_existente_modalidad_autoconsumo || '-'}</p>
              </div>
            </div>
          </div>

          {modulos.length > 0 && (
            <div>
              <h4 className="font-medium text-ylio-gray-700 mb-2">Módulos</h4>
              <EquipoTable data={modulos} columns={['marca', 'modelo', 'potencia', 'cantidad']} />
            </div>
          )}

          {inversores.length > 0 && (
            <div>
              <h4 className="font-medium text-ylio-gray-700 mb-2">Inversores</h4>
              <EquipoTable data={inversores} columns={['marca', 'modelo', 'potencia', 'cantidad']} />
            </div>
          )}
        </>
      )}

      {oferta.almac_existente === 'si' && baterias.length > 0 && (
        <div>
          <h4 className="font-medium text-ylio-gray-700 mb-2">Baterías</h4>
          <EquipoTable data={baterias} columns={['marca', 'modelo', 'capacidad_unit', 'potencia_unit', 'cantidad']} />
        </div>
      )}
    </div>
  )
}

function TabPropuesta({ oferta, modulos, inversores, areas, baterias }: {
  oferta: Oferta
  modulos: ModuloPropuesta[]
  inversores: InversorPropuesta[]
  areas: AreaPropuesta[]
  baterias: BateriaPropuesta[]
}) {
  if (!oferta.oferta_fv && !oferta.oferta_bateria) {
    return (
      <div className="text-center py-12 text-ylio-gray-500">
        No hay propuesta configurada
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {oferta.oferta_fv && (
        <>
          <div className="p-4 bg-green-50 rounded-lg">
            <h3 className="font-medium text-green-900 mb-2">Resumen Propuesta FV</h3>
            <div className="grid grid-cols-5 gap-4 text-sm">
              <div>
                <p className="text-green-600">Nº Módulos</p>
                <p className="font-bold text-green-900">{oferta.base_oferta_num_mod || '-'}</p>
              </div>
              <div>
                <p className="text-green-600">Potencia Pico</p>
                <p className="font-bold text-green-900">{oferta.base_oferta_potencia_pico?.toFixed(3) || '-'} kWp</p>
              </div>
              <div>
                <p className="text-green-600">Potencia Nominal</p>
                <p className="font-bold text-green-900">{oferta.base_oferta_potencia_nominal?.toFixed(2) || '-'} kW</p>
              </div>
              <div>
                <p className="text-green-600">Producción</p>
                <p className="font-bold text-green-900">{oferta.base_oferta_produccion_total?.toLocaleString('es-ES') || '-'} kWh</p>
              </div>
              <div>
                <p className="text-green-600">Horas Nominales</p>
                <p className="font-bold text-green-900">{oferta.base_oferta_horas_nominales?.toFixed(0) || '-'} h</p>
              </div>
            </div>
          </div>

          {modulos.length > 0 && (
            <div>
              <h4 className="font-medium text-ylio-gray-700 mb-2">Módulos</h4>
              <EquipoTable data={modulos} columns={['marca', 'modelo', 'potencia', 'cantidad']} />
            </div>
          )}

          {inversores.length > 0 && (
            <div>
              <h4 className="font-medium text-ylio-gray-700 mb-2">Inversores</h4>
              <EquipoTable data={inversores} columns={['marca', 'modelo', 'potencia', 'cantidad']} />
            </div>
          )}

          {areas.length > 0 && (
            <div>
              <h4 className="font-medium text-ylio-gray-700 mb-2">Áreas de Producción</h4>
              <div className="table-container">
                <table className="table-base">
                  <thead className="table-header">
                    <tr>
                      <th className="table-header-cell">Nombre</th>
                      <th className="table-header-cell">Orientación</th>
                      <th className="table-header-cell">Inclinación</th>
                      <th className="table-header-cell">Nº Módulos</th>
                      <th className="table-header-cell">Potencia</th>
                      <th className="table-header-cell">Estructura</th>
                      <th className="table-header-cell">Producción</th>
                    </tr>
                  </thead>
                  <tbody className="table-body">
                    {areas.map((area) => (
                      <tr key={area.id}>
                        <td className="table-cell font-medium">{area.nombre}</td>
                        <td className="table-cell">{area.orientacion}°</td>
                        <td className="table-cell">{area.inclinacion}°</td>
                        <td className="table-cell">{area.num_modulos}</td>
                        <td className="table-cell">{area.potencia_pico?.toFixed(3)} kWp</td>
                        <td className="table-cell">{area.tipo_estructura}</td>
                        <td className="table-cell">{area.produccion_anual?.toLocaleString('es-ES')} kWh</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {oferta.oferta_bateria && baterias.length > 0 && (
        <div>
          <h4 className="font-medium text-ylio-gray-700 mb-2">Baterías</h4>
          <EquipoTable data={baterias} columns={['marca', 'modelo', 'capacidad_unit', 'potencia_unit', 'cantidad']} />
        </div>
      )}
    </div>
  )
}

// ============================================================
// HELPER COMPONENTS
// ============================================================

function InfoGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-4 bg-ylio-gray-50 rounded-lg">
      <h3 className="font-medium text-ylio-gray-900 mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function InfoRow({ label, value, mono }: { label: string; value: any; mono?: boolean }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-ylio-gray-500">{label}</span>
      <span className={cn('text-ylio-gray-900', mono && 'font-mono text-xs')}>
        {value ?? '-'}
      </span>
    </div>
  )
}

function EquipoTable({ data, columns }: { data: any[]; columns: string[] }) {
  const labels: Record<string, string> = {
    marca: 'Marca',
    modelo: 'Modelo',
    potencia: 'Potencia',
    cantidad: 'Cantidad',
    capacidad_unit: 'Capacidad',
    potencia_unit: 'Potencia',
  }

  return (
    <div className="table-container">
      <table className="table-base">
        <thead className="table-header">
          <tr>
            {columns.map(col => (
              <th key={col} className="table-header-cell">{labels[col] || col}</th>
            ))}
          </tr>
        </thead>
        <tbody className="table-body">
          {data.map((item, idx) => (
            <tr key={idx}>
              {columns.map(col => (
                <td key={col} className="table-cell">{item[col] ?? '-'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
