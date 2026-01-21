'use client'

import { useState, useEffect } from 'react'
import { Oferta, InversorPropuesta, ModuloPropuesta, AreaPropuesta, BateriaPropuesta, TIPOS_ESTRUCTURA } from '@/lib/types'
import { supabase } from '@/lib/supabase'
import { Zap, Battery, Sun, Plus, Trash2, MapPin, Lightbulb } from 'lucide-react'
import toast from 'react-hot-toast'
import { generateAreaName } from '@/lib/utils'

interface Paso4Props {
  oferta: Partial<Oferta>
  updateOferta: (data: Partial<Oferta>) => void
  ofertaId: string
}

export default function Paso4Propuesta({ oferta, updateOferta, ofertaId }: Paso4Props) {
  const [inversores, setInversores] = useState<Partial<InversorPropuesta>[]>([])
  const [modulos, setModulos] = useState<Partial<ModuloPropuesta>[]>([])
  const [areas, setAreas] = useState<Partial<AreaPropuesta>[]>([])
  const [baterias, setBaterias] = useState<Partial<BateriaPropuesta>[]>([])

  const incluyeFV = oferta.oferta_fv
  const incluyeBateria = oferta.oferta_bateria

  // Cargar datos existentes
  useEffect(() => {
    const loadData = async () => {
      if (!ofertaId) return

      const [invRes, modRes, areaRes, batRes] = await Promise.all([
        supabase.from('ofertas_prop_inversores').select('*').eq('id_oferta', ofertaId).order('inversor_idx'),
        supabase.from('ofertas_prop_modulos').select('*').eq('id_oferta', ofertaId).order('modulo_idx'),
        supabase.from('ofertas_prop_areas').select('*').eq('id_oferta', ofertaId).order('area_idx'),
        supabase.from('ofertas_prop_baterias').select('*').eq('id_oferta', ofertaId).order('bateria_idx'),
      ])

      if (invRes.data?.length) setInversores(invRes.data)
      if (modRes.data?.length) setModulos(modRes.data)
      if (areaRes.data?.length) setAreas(areaRes.data)
      if (batRes.data?.length) setBaterias(batRes.data)
    }
    loadData()
  }, [ofertaId])

  // Calcular totales FV
  useEffect(() => {
    if (incluyeFV) {
      const numMod = modulos.reduce((acc, m) => acc + (m.cantidad || 0), 0)
      const potenciaPico = modulos.reduce((acc, m) => acc + ((m.potencia || 0) * (m.cantidad || 0)) / 1000, 0)
      const potenciaNominal = inversores.reduce((acc, i) => acc + ((i.potencia || 0) * (i.cantidad || 0)), 0)
      const ratioDcAc = potenciaNominal > 0 ? potenciaPico / potenciaNominal : 0
      const produccionTotal = areas.reduce((acc, a) => acc + (a.produccion_anual || 0), 0)
      const horasNominales = potenciaPico > 0 ? produccionTotal / potenciaPico : 0

      updateOferta({
        base_oferta_num_mod: numMod,
        base_oferta_potencia_pico: Math.round(potenciaPico * 1000) / 1000,
        base_oferta_potencia_nominal: Math.round(potenciaNominal * 100) / 100,
        base_oferta_ratio_dcac: Math.round(ratioDcAc * 100) / 100,
        base_oferta_produccion_total: Math.round(produccionTotal * 10) / 10,
        base_oferta_horas_nominales: Math.round(horasNominales * 10) / 10,
      })
    }
  }, [inversores, modulos, areas, incluyeFV])

  // Guardar propuesta
  const savePropuesta = async () => {
    try {
      await Promise.all([
        supabase.from('ofertas_prop_inversores').delete().eq('id_oferta', ofertaId),
        supabase.from('ofertas_prop_modulos').delete().eq('id_oferta', ofertaId),
        supabase.from('ofertas_prop_areas').delete().eq('id_oferta', ofertaId),
        supabase.from('ofertas_prop_baterias').delete().eq('id_oferta', ofertaId),
      ])

      if (inversores.length > 0) {
        const { error } = await supabase.from('ofertas_prop_inversores').insert(
          inversores.map((inv, idx) => ({ ...inv, id_oferta: ofertaId, inversor_idx: idx + 1 }))
        )
        if (error) throw error
      }

      if (modulos.length > 0) {
        const { error } = await supabase.from('ofertas_prop_modulos').insert(
          modulos.map((mod, idx) => ({ ...mod, id_oferta: ofertaId, modulo_idx: idx + 1 }))
        )
        if (error) throw error
      }

      if (areas.length > 0) {
        const { error } = await supabase.from('ofertas_prop_areas').insert(
          areas.map((area, idx) => ({ ...area, id_oferta: ofertaId, area_idx: idx + 1 }))
        )
        if (error) throw error
      }

      if (baterias.length > 0) {
        const { error } = await supabase.from('ofertas_prop_baterias').insert(
          baterias.map((bat, idx) => ({ ...bat, id_oferta: ofertaId, bateria_idx: idx + 1 }))
        )
        if (error) throw error
      }

      toast.success('Propuesta guardada')
    } catch (error) {
      console.error('Error saving propuesta:', error)
      toast.error('Error al guardar propuesta')
    }
  }

  // CRUD helpers
  const addInversor = () => setInversores([...inversores, { cantidad: 1 }])
  const removeInversor = (idx: number) => setInversores(inversores.filter((_, i) => i !== idx))
  const updateInversor = (idx: number, data: Partial<InversorPropuesta>) => {
    setInversores(inversores.map((inv, i) => i === idx ? { ...inv, ...data } : inv))
  }

  const addModulo = () => setModulos([...modulos, { cantidad: 1 }])
  const removeModulo = (idx: number) => setModulos(modulos.filter((_, i) => i !== idx))
  const updateModulo = (idx: number, data: Partial<ModuloPropuesta>) => {
    setModulos(modulos.map((mod, i) => i === idx ? { ...mod, ...data } : mod))
  }

  const addArea = () => setAreas([...areas, { nombre: generateAreaName(areas.length + 1), orientacion: 180, inclinacion: 15 }])
  const removeArea = (idx: number) => setAreas(areas.filter((_, i) => i !== idx))
  const updateArea = (idx: number, data: Partial<AreaPropuesta>) => {
    setAreas(areas.map((area, i) => i === idx ? { ...area, ...data } : area))
  }

  const addBateria = () => setBaterias([...baterias, { cantidad: 1 }])
  const removeBateria = (idx: number) => setBaterias(baterias.filter((_, i) => i !== idx))
  const updateBateria = (idx: number, data: Partial<BateriaPropuesta>) => {
    setBaterias(baterias.map((bat, i) => i === idx ? { ...bat, ...data } : bat))
  }

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Configuración */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Configuración de la Propuesta</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="input-label">¿Incluir instalación FV?</label>
            <select
              value={oferta.oferta_fv ? 'si' : 'no'}
              onChange={(e) => updateOferta({ oferta_fv: e.target.value === 'si' })}
              className="input-base"
            >
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>
          </div>

          <div>
            <label className="input-label">¿Incluir batería?</label>
            <select
              value={oferta.oferta_bateria ? 'si' : 'no'}
              onChange={(e) => updateOferta({ oferta_bateria: e.target.value === 'si' })}
              className="input-base"
            >
              <option value="no">No</option>
              <option value="si">Sí</option>
            </select>
          </div>

          {incluyeFV && (
            <>
              <div>
                <label className="input-label">Fuente de Producción</label>
                <select
                  value={oferta.base_oferta_prod_fv_fuente || ''}
                  onChange={(e) => updateOferta({ base_oferta_prod_fv_fuente: e.target.value as any })}
                  className="input-base"
                >
                  <option value="">Seleccionar</option>
                  <option value="PVSyst">PVSyst</option>
                  <option value="PVGis">PVGis</option>
                </select>
              </div>

              <div>
                <label className="input-label">Tipo de Fichero</label>
                <select
                  value={oferta.base_oferta_prod_fv_tipo_fichero || ''}
                  onChange={(e) => updateOferta({ base_oferta_prod_fv_tipo_fichero: e.target.value as any })}
                  className="input-base"
                >
                  <option value="">Seleccionar</option>
                  <option value="Fichero único">Fichero único</option>
                  <option value="Ficheros por áreas">Ficheros por áreas</option>
                </select>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Módulos Propuesta */}
      {incluyeFV && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-ylio-orange" />
              <h2 className="section-title mb-0">Módulos Propuesta</h2>
            </div>
            <button onClick={addModulo} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Añadir módulo
            </button>
          </div>

          {modulos.length === 0 ? (
            <p className="text-ylio-gray-500 text-center py-8">No hay módulos. Añade al menos un tipo de módulo.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">#</th>
                    <th className="table-header-cell">Marca</th>
                    <th className="table-header-cell">Modelo</th>
                    <th className="table-header-cell">Potencia (Wp)</th>
                    <th className="table-header-cell">Cantidad</th>
                    <th className="table-header-cell">Total (kWp)</th>
                    <th className="table-header-cell"></th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {modulos.map((mod, idx) => (
                    <tr key={idx}>
                      <td className="table-cell font-medium">{idx + 1}</td>
                      <td className="table-cell">
                        <input type="text" value={mod.marca || ''} onChange={(e) => updateModulo(idx, { marca: e.target.value })} className="input-base py-1" placeholder="Marca" />
                      </td>
                      <td className="table-cell">
                        <input type="text" value={mod.modelo || ''} onChange={(e) => updateModulo(idx, { modelo: e.target.value })} className="input-base py-1" placeholder="Modelo" />
                      </td>
                      <td className="table-cell">
                        <input type="number" value={mod.potencia || ''} onChange={(e) => updateModulo(idx, { potencia: parseInt(e.target.value) || undefined })} className="input-base py-1 w-24" />
                      </td>
                      <td className="table-cell">
                        <input type="number" value={mod.cantidad || ''} onChange={(e) => updateModulo(idx, { cantidad: parseInt(e.target.value) || undefined })} className="input-base py-1 w-20" min={1} />
                      </td>
                      <td className="table-cell font-medium">{(((mod.potencia || 0) * (mod.cantidad || 0)) / 1000).toFixed(3)}</td>
                      <td className="table-cell">
                        <button onClick={() => removeModulo(idx)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Inversores Propuesta */}
      {incluyeFV && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-ylio-orange" />
              <h2 className="section-title mb-0">Inversores Propuesta</h2>
            </div>
            <button onClick={addInversor} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Añadir inversor
            </button>
          </div>

          {inversores.length === 0 ? (
            <p className="text-ylio-gray-500 text-center py-8">No hay inversores. Añade al menos un inversor.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">#</th>
                    <th className="table-header-cell">Marca</th>
                    <th className="table-header-cell">Modelo</th>
                    <th className="table-header-cell">Potencia (kW)</th>
                    <th className="table-header-cell">Cantidad</th>
                    <th className="table-header-cell">Total (kW)</th>
                    <th className="table-header-cell"></th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {inversores.map((inv, idx) => (
                    <tr key={idx}>
                      <td className="table-cell font-medium">{idx + 1}</td>
                      <td className="table-cell">
                        <input type="text" value={inv.marca || ''} onChange={(e) => updateInversor(idx, { marca: e.target.value })} className="input-base py-1" placeholder="Marca" />
                      </td>
                      <td className="table-cell">
                        <input type="text" value={inv.modelo || ''} onChange={(e) => updateInversor(idx, { modelo: e.target.value })} className="input-base py-1" placeholder="Modelo" />
                      </td>
                      <td className="table-cell">
                        <input type="number" step="0.01" value={inv.potencia || ''} onChange={(e) => updateInversor(idx, { potencia: parseFloat(e.target.value) || undefined })} className="input-base py-1 w-24" />
                      </td>
                      <td className="table-cell">
                        <input type="number" value={inv.cantidad || ''} onChange={(e) => updateInversor(idx, { cantidad: parseInt(e.target.value) || undefined })} className="input-base py-1 w-20" min={1} />
                      </td>
                      <td className="table-cell font-medium">{((inv.potencia || 0) * (inv.cantidad || 0)).toFixed(2)}</td>
                      <td className="table-cell">
                        <button onClick={() => removeInversor(idx)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Áreas de Producción */}
      {incluyeFV && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-ylio-orange" />
              <h2 className="section-title mb-0">Áreas de Producción</h2>
            </div>
            <button onClick={addArea} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Añadir área
            </button>
          </div>

          {areas.length === 0 ? (
            <p className="text-ylio-gray-500 text-center py-8">No hay áreas. Añade al menos un área de producción.</p>
          ) : (
            <div className="space-y-4">
              {areas.map((area, idx) => (
                <div key={idx} className="p-4 border border-ylio-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-ylio-gray-900">{area.nombre || `Área ${idx + 1}`}</h4>
                    <button onClick={() => removeArea(idx)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="input-label">Nombre</label>
                      <input type="text" value={area.nombre || ''} onChange={(e) => updateArea(idx, { nombre: e.target.value })} className="input-base py-1" />
                    </div>
                    <div>
                      <label className="input-label">Orientación (°)</label>
                      <input type="number" step="0.1" value={area.orientacion || ''} onChange={(e) => updateArea(idx, { orientacion: parseFloat(e.target.value) || undefined })} className="input-base py-1" placeholder="180 = Sur" />
                    </div>
                    <div>
                      <label className="input-label">Inclinación (°)</label>
                      <input type="number" step="0.1" value={area.inclinacion || ''} onChange={(e) => updateArea(idx, { inclinacion: parseFloat(e.target.value) || undefined })} className="input-base py-1" />
                    </div>
                    <div>
                      <label className="input-label">Nº Módulos</label>
                      <input type="number" value={area.num_modulos || ''} onChange={(e) => updateArea(idx, { num_modulos: parseInt(e.target.value) || undefined })} className="input-base py-1" />
                    </div>
                    <div>
                      <label className="input-label">Tipo Estructura</label>
                      <select value={area.tipo_estructura || ''} onChange={(e) => updateArea(idx, { tipo_estructura: e.target.value })} className="input-base py-1">
                        <option value="">Seleccionar</option>
                        {TIPOS_ESTRUCTURA.map(tipo => <option key={tipo} value={tipo}>{tipo}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="input-label">Potencia Pico (kWp)</label>
                      <input type="number" step="0.001" value={area.potencia_pico || ''} onChange={(e) => updateArea(idx, { potencia_pico: parseFloat(e.target.value) || undefined })} className="input-base py-1" />
                    </div>
                    <div>
                      <label className="input-label">Producción (kWh/año)</label>
                      <input type="number" step="0.1" value={area.produccion_anual || ''} onChange={(e) => updateArea(idx, { produccion_anual: parseFloat(e.target.value) || undefined })} className="input-base py-1" />
                    </div>
                    <div>
                      <label className="input-label">Horas Nominales</label>
                      <input type="text" value={area.potencia_pico && area.produccion_anual ? (area.produccion_anual / area.potencia_pico).toFixed(1) : '-'} readOnly className="input-base py-1 bg-ylio-gray-50" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Resumen FV */}
      {incluyeFV && (modulos.length > 0 || inversores.length > 0) && (
        <section className="p-4 bg-green-50 rounded-lg">
          <h3 className="font-medium text-green-900 mb-3">Resumen Propuesta FV</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div>
              <p className="text-green-600">Nº Módulos</p>
              <p className="text-xl font-bold text-green-900">{oferta.base_oferta_num_mod || 0}</p>
            </div>
            <div>
              <p className="text-green-600">Potencia Pico</p>
              <p className="text-xl font-bold text-green-900">{oferta.base_oferta_potencia_pico?.toFixed(3) || '0'} kWp</p>
            </div>
            <div>
              <p className="text-green-600">Potencia Nominal</p>
              <p className="text-xl font-bold text-green-900">{oferta.base_oferta_potencia_nominal?.toFixed(2) || '0'} kW</p>
            </div>
            <div>
              <p className="text-green-600">Ratio DC/AC</p>
              <p className="text-xl font-bold text-green-900">{oferta.base_oferta_ratio_dcac?.toFixed(2) || '0'}</p>
            </div>
            <div>
              <p className="text-green-600">Producción</p>
              <p className="text-xl font-bold text-green-900">{oferta.base_oferta_produccion_total?.toLocaleString('es-ES') || '0'} kWh</p>
            </div>
          </div>
        </section>
      )}

      {/* Baterías Propuesta */}
      {incluyeBateria && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Battery className="w-5 h-5 text-ylio-orange" />
              <h2 className="section-title mb-0">Baterías Propuesta</h2>
            </div>
            <button onClick={addBateria} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Añadir batería
            </button>
          </div>

          {baterias.length === 0 ? (
            <p className="text-ylio-gray-500 text-center py-8">No hay baterías. Añade al menos una batería.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">#</th>
                    <th className="table-header-cell">Marca</th>
                    <th className="table-header-cell">Modelo</th>
                    <th className="table-header-cell">Capacidad (kWh)</th>
                    <th className="table-header-cell">Potencia (kW)</th>
                    <th className="table-header-cell">Cantidad</th>
                    <th className="table-header-cell"></th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {baterias.map((bat, idx) => (
                    <tr key={idx}>
                      <td className="table-cell font-medium">{idx + 1}</td>
                      <td className="table-cell">
                        <input type="text" value={bat.marca || ''} onChange={(e) => updateBateria(idx, { marca: e.target.value })} className="input-base py-1" placeholder="Marca" />
                      </td>
                      <td className="table-cell">
                        <input type="text" value={bat.modelo || ''} onChange={(e) => updateBateria(idx, { modelo: e.target.value })} className="input-base py-1" placeholder="Modelo" />
                      </td>
                      <td className="table-cell">
                        <input type="number" step="0.01" value={bat.capacidad_unit || ''} onChange={(e) => updateBateria(idx, { capacidad_unit: parseFloat(e.target.value) || undefined })} className="input-base py-1 w-24" />
                      </td>
                      <td className="table-cell">
                        <input type="number" step="0.01" value={bat.potencia_unit || ''} onChange={(e) => updateBateria(idx, { potencia_unit: parseFloat(e.target.value) || undefined })} className="input-base py-1 w-24" />
                      </td>
                      <td className="table-cell">
                        <input type="number" value={bat.cantidad || ''} onChange={(e) => updateBateria(idx, { cantidad: parseInt(e.target.value) || undefined })} className="input-base py-1 w-20" min={1} />
                      </td>
                      <td className="table-cell">
                        <button onClick={() => removeBateria(idx)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Botón guardar */}
      <div className="flex justify-end">
        <button onClick={savePropuesta} className="btn-secondary">
          Guardar Propuesta
        </button>
      </div>
    </div>
  )
}
