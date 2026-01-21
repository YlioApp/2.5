'use client'

import { useState, useEffect } from 'react'
import { Oferta, InversorExistente, ModuloExistente, BateriaExistente } from '@/lib/types'
import { supabase } from '@/lib/supabase'
import { Zap, Battery, Sun, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface Paso3Props {
  oferta: Partial<Oferta>
  updateOferta: (data: Partial<Oferta>) => void
  ofertaId: string
}

export default function Paso3SituacionActual({ oferta, updateOferta, ofertaId }: Paso3Props) {
  const [inversores, setInversores] = useState<Partial<InversorExistente>[]>([])
  const [modulos, setModulos] = useState<Partial<ModuloExistente>[]>([])
  const [baterias, setBaterias] = useState<Partial<BateriaExistente>[]>([])

  const tieneFV = oferta.fv_existente === 'si'
  const tieneAlmac = oferta.almac_existente === 'si'

  // Cargar datos existentes
  useEffect(() => {
    const loadData = async () => {
      if (!ofertaId) return

      const [invRes, modRes, batRes] = await Promise.all([
        supabase.from('ofertas_inversores_existentes').select('*').eq('id_oferta', ofertaId).order('inversor_idx'),
        supabase.from('ofertas_modulos_existentes').select('*').eq('id_oferta', ofertaId).order('modulo_idx'),
        supabase.from('ofertas_baterias_existentes').select('*').eq('id_oferta', ofertaId).order('bateria_idx'),
      ])

      if (invRes.data?.length) setInversores(invRes.data)
      if (modRes.data?.length) setModulos(modRes.data)
      if (batRes.data?.length) setBaterias(batRes.data)
    }
    loadData()
  }, [ofertaId])

  // Calcular totales
  useEffect(() => {
    if (tieneFV) {
      const potenciaPico = modulos.reduce((acc, m) => acc + ((m.potencia || 0) * (m.cantidad || 0)) / 1000, 0)
      const potenciaNominal = inversores.reduce((acc, i) => acc + ((i.potencia || 0) * (i.cantidad || 0)), 0)
      const ratioDcAc = potenciaNominal > 0 ? potenciaPico / potenciaNominal : 0

      updateOferta({
        fv_existente_potencia_pico: Math.round(potenciaPico * 1000) / 1000,
        fv_existente_potencia_nominal: Math.round(potenciaNominal * 100) / 100,
        fv_existente_ratio_dcac: Math.round(ratioDcAc * 100) / 100,
      })
    }

    if (tieneAlmac) {
      const capacidad = baterias.reduce((acc, b) => acc + ((b.capacidad_unit || 0) * (b.cantidad || 0)), 0)
      const potencia = baterias.reduce((acc, b) => acc + ((b.potencia_unit || 0) * (b.cantidad || 0)), 0)

      updateOferta({
        almac_existente_capacidad: Math.round(capacidad * 100) / 100,
        almac_existente_potencia: Math.round(potencia * 100) / 100,
      })
    }
  }, [inversores, modulos, baterias, tieneFV, tieneAlmac])

  // Guardar equipos
  const saveEquipos = async () => {
    try {
      // Eliminar existentes
      await Promise.all([
        supabase.from('ofertas_inversores_existentes').delete().eq('id_oferta', ofertaId),
        supabase.from('ofertas_modulos_existentes').delete().eq('id_oferta', ofertaId),
        supabase.from('ofertas_baterias_existentes').delete().eq('id_oferta', ofertaId),
      ])

      // Insertar nuevos
      if (inversores.length > 0) {
        const { error } = await supabase.from('ofertas_inversores_existentes').insert(
          inversores.map((inv, idx) => ({ ...inv, id_oferta: ofertaId, inversor_idx: idx + 1 }))
        )
        if (error) throw error
      }

      if (modulos.length > 0) {
        const { error } = await supabase.from('ofertas_modulos_existentes').insert(
          modulos.map((mod, idx) => ({ ...mod, id_oferta: ofertaId, modulo_idx: idx + 1 }))
        )
        if (error) throw error
      }

      if (baterias.length > 0) {
        const { error } = await supabase.from('ofertas_baterias_existentes').insert(
          baterias.map((bat, idx) => ({ ...bat, id_oferta: ofertaId, bateria_idx: idx + 1 }))
        )
        if (error) throw error
      }

      toast.success('Equipos guardados')
    } catch (error) {
      console.error('Error saving equipos:', error)
      toast.error('Error al guardar equipos')
    }
  }

  // Agregar/eliminar filas
  const addInversor = () => setInversores([...inversores, { cantidad: 1 }])
  const removeInversor = (idx: number) => setInversores(inversores.filter((_, i) => i !== idx))
  
  const addModulo = () => setModulos([...modulos, { cantidad: 1 }])
  const removeModulo = (idx: number) => setModulos(modulos.filter((_, i) => i !== idx))
  
  const addBateria = () => setBaterias([...baterias, { cantidad: 1 }])
  const removeBateria = (idx: number) => setBaterias(baterias.filter((_, i) => i !== idx))

  // Actualizar fila
  const updateInversor = (idx: number, data: Partial<InversorExistente>) => {
    setInversores(inversores.map((inv, i) => i === idx ? { ...inv, ...data } : inv))
  }
  const updateModulo = (idx: number, data: Partial<ModuloExistente>) => {
    setModulos(modulos.map((mod, i) => i === idx ? { ...mod, ...data } : mod))
  }
  const updateBateria = (idx: number, data: Partial<BateriaExistente>) => {
    setBaterias(baterias.map((bat, i) => i === idx ? { ...bat, ...data } : bat))
  }

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Preguntas Previas */}
      <section>
        <h2 className="section-title">Preguntas Previas</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="input-label">¿Tiene instalación FV existente?</label>
            <select
              value={oferta.fv_existente || 'no'}
              onChange={(e) => updateOferta({ fv_existente: e.target.value as 'si' | 'no' })}
              className="input-base"
            >
              <option value="no">No</option>
              <option value="si">Sí</option>
            </select>
          </div>

          {tieneFV && (
            <>
              <div>
                <label className="input-label">Modalidad Autoconsumo</label>
                <select
                  value={oferta.fv_existente_modalidad_autoconsumo || ''}
                  onChange={(e) => updateOferta({ fv_existente_modalidad_autoconsumo: e.target.value as any })}
                  className="input-base"
                >
                  <option value="">Seleccionar</option>
                  <option value="Sin excedentes">Sin excedentes</option>
                  <option value="Con excedentes">Con excedentes</option>
                  <option value="Con Compensación">Con Compensación</option>
                </select>
              </div>

              {(oferta.fv_existente_modalidad_autoconsumo === 'Con excedentes' || 
                oferta.fv_existente_modalidad_autoconsumo === 'Con Compensación') && (
                <div>
                  <label className="input-label">Potencia Máx Vertido (kW)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={oferta.fv_existente_potencia_max_vertido || ''}
                    onChange={(e) => updateOferta({ fv_existente_potencia_max_vertido: parseFloat(e.target.value) || undefined })}
                    className="input-base"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="input-label">¿Tiene almacenamiento existente?</label>
            <select
              value={oferta.almac_existente || 'no'}
              onChange={(e) => updateOferta({ almac_existente: e.target.value as 'si' | 'no' })}
              className="input-base"
            >
              <option value="no">No</option>
              <option value="si">Sí</option>
            </select>
          </div>
        </div>
      </section>

      {/* Módulos Existentes */}
      {tieneFV && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-ylio-orange" />
              <h2 className="section-title mb-0">Módulos Existentes</h2>
            </div>
            <button onClick={addModulo} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Añadir módulo
            </button>
          </div>

          {modulos.length === 0 ? (
            <p className="text-ylio-gray-500 text-center py-8">No hay módulos. Haz clic en "Añadir módulo" para empezar.</p>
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
                        <input
                          type="text"
                          value={mod.marca || ''}
                          onChange={(e) => updateModulo(idx, { marca: e.target.value })}
                          className="input-base py-1"
                          placeholder="Marca"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="text"
                          value={mod.modelo || ''}
                          onChange={(e) => updateModulo(idx, { modelo: e.target.value })}
                          className="input-base py-1"
                          placeholder="Modelo"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="number"
                          value={mod.potencia || ''}
                          onChange={(e) => updateModulo(idx, { potencia: parseFloat(e.target.value) || undefined })}
                          className="input-base py-1 w-24"
                          placeholder="Wp"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="number"
                          value={mod.cantidad || ''}
                          onChange={(e) => updateModulo(idx, { cantidad: parseInt(e.target.value) || undefined })}
                          className="input-base py-1 w-20"
                          min={1}
                        />
                      </td>
                      <td className="table-cell font-medium">
                        {(((mod.potencia || 0) * (mod.cantidad || 0)) / 1000).toFixed(3)}
                      </td>
                      <td className="table-cell">
                        <button onClick={() => removeModulo(idx)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Inversores Existentes */}
      {tieneFV && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-ylio-orange" />
              <h2 className="section-title mb-0">Inversores Existentes</h2>
            </div>
            <button onClick={addInversor} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Añadir inversor
            </button>
          </div>

          {inversores.length === 0 ? (
            <p className="text-ylio-gray-500 text-center py-8">No hay inversores. Haz clic en "Añadir inversor" para empezar.</p>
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
                        <input
                          type="text"
                          value={inv.marca || ''}
                          onChange={(e) => updateInversor(idx, { marca: e.target.value })}
                          className="input-base py-1"
                          placeholder="Marca"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="text"
                          value={inv.modelo || ''}
                          onChange={(e) => updateInversor(idx, { modelo: e.target.value })}
                          className="input-base py-1"
                          placeholder="Modelo"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="number"
                          step="0.01"
                          value={inv.potencia || ''}
                          onChange={(e) => updateInversor(idx, { potencia: parseFloat(e.target.value) || undefined })}
                          className="input-base py-1 w-24"
                          placeholder="kW"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="number"
                          value={inv.cantidad || ''}
                          onChange={(e) => updateInversor(idx, { cantidad: parseInt(e.target.value) || undefined })}
                          className="input-base py-1 w-20"
                          min={1}
                        />
                      </td>
                      <td className="table-cell font-medium">
                        {((inv.potencia || 0) * (inv.cantidad || 0)).toFixed(2)}
                      </td>
                      <td className="table-cell">
                        <button onClick={() => removeInversor(idx)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Resumen FV Existente */}
      {tieneFV && (modulos.length > 0 || inversores.length > 0) && (
        <section className="p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-3">Resumen Instalación FV Existente</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-blue-600">Potencia Pico</p>
              <p className="text-xl font-bold text-blue-900">{oferta.fv_existente_potencia_pico?.toFixed(3) || '0'} kWp</p>
            </div>
            <div>
              <p className="text-blue-600">Potencia Nominal</p>
              <p className="text-xl font-bold text-blue-900">{oferta.fv_existente_potencia_nominal?.toFixed(2) || '0'} kW</p>
            </div>
            <div>
              <p className="text-blue-600">Ratio DC/AC</p>
              <p className="text-xl font-bold text-blue-900">{oferta.fv_existente_ratio_dcac?.toFixed(2) || '0'}</p>
            </div>
          </div>
        </section>
      )}

      {/* Baterías Existentes */}
      {tieneAlmac && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Battery className="w-5 h-5 text-ylio-orange" />
              <h2 className="section-title mb-0">Baterías Existentes</h2>
            </div>
            <button onClick={addBateria} className="btn-secondary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Añadir batería
            </button>
          </div>

          {baterias.length === 0 ? (
            <p className="text-ylio-gray-500 text-center py-8">No hay baterías. Haz clic en "Añadir batería" para empezar.</p>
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
                        <input
                          type="text"
                          value={bat.marca || ''}
                          onChange={(e) => updateBateria(idx, { marca: e.target.value })}
                          className="input-base py-1"
                          placeholder="Marca"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="text"
                          value={bat.modelo || ''}
                          onChange={(e) => updateBateria(idx, { modelo: e.target.value })}
                          className="input-base py-1"
                          placeholder="Modelo"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="number"
                          step="0.01"
                          value={bat.capacidad_unit || ''}
                          onChange={(e) => updateBateria(idx, { capacidad_unit: parseFloat(e.target.value) || undefined })}
                          className="input-base py-1 w-24"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="number"
                          step="0.01"
                          value={bat.potencia_unit || ''}
                          onChange={(e) => updateBateria(idx, { potencia_unit: parseFloat(e.target.value) || undefined })}
                          className="input-base py-1 w-24"
                        />
                      </td>
                      <td className="table-cell">
                        <input
                          type="number"
                          value={bat.cantidad || ''}
                          onChange={(e) => updateBateria(idx, { cantidad: parseInt(e.target.value) || undefined })}
                          className="input-base py-1 w-20"
                          min={1}
                        />
                      </td>
                      <td className="table-cell">
                        <button onClick={() => removeBateria(idx)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {baterias.length > 0 && (
            <div className="mt-4 p-4 bg-purple-50 rounded-lg">
              <h3 className="font-medium text-purple-900 mb-3">Resumen Almacenamiento Existente</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-purple-600">Capacidad Total</p>
                  <p className="text-xl font-bold text-purple-900">{oferta.almac_existente_capacidad?.toFixed(2) || '0'} kWh</p>
                </div>
                <div>
                  <p className="text-purple-600">Potencia Total</p>
                  <p className="text-xl font-bold text-purple-900">{oferta.almac_existente_potencia?.toFixed(2) || '0'} kW</p>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Botón guardar equipos */}
      {(tieneFV || tieneAlmac) && (
        <div className="flex justify-end">
          <button onClick={saveEquipos} className="btn-secondary">
            Guardar Equipos Existentes
          </button>
        </div>
      )}
    </div>
  )
}
