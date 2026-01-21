'use client'

import { Oferta } from '@/lib/types'
import { Receipt, Zap, Euro, Settings } from 'lucide-react'

interface Paso2Props {
  oferta: Partial<Oferta>
  updateOferta: (data: Partial<Oferta>) => void
}

export default function Paso2Tarifa({ oferta, updateOferta }: Paso2Props) {
  const tarifa = oferta.tarifa_acceso || ''
  const isTarifa6x = tarifa.startsWith('6.')

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Datos del Suministro */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Datos del Suministro</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="input-label">CUPS *</label>
            <input
              type="text"
              value={oferta.cups || oferta.sips_cups || ''}
              onChange={(e) => updateOferta({ cups: e.target.value.toUpperCase() })}
              placeholder="ES0021000000000001AA"
              maxLength={22}
              className="input-base uppercase font-mono text-sm"
            />
            <p className="input-helper">20 o 22 caracteres</p>
          </div>

          <div>
            <label className="input-label">Tarifa de Acceso *</label>
            <select
              value={oferta.tarifa_acceso || ''}
              onChange={(e) => updateOferta({ tarifa_acceso: e.target.value as any })}
              className="input-base"
            >
              <option value="">Seleccionar tarifa</option>
              <option value="3.0TD">3.0TD</option>
              <option value="6.1TD">6.1TD</option>
              <option value="6.2TD">6.2TD</option>
            </select>
          </div>

          <div>
            <label className="input-label">Tensión</label>
            <input
              type="text"
              value={oferta.tension || oferta.sips_tension || ''}
              onChange={(e) => updateOferta({ tension: e.target.value })}
              placeholder="400V"
              className="input-base"
            />
          </div>

          <div>
            <label className="input-label">Distribuidora</label>
            <input
              type="text"
              value={oferta.distribuidora || oferta.sips_distribuidora || ''}
              onChange={(e) => updateOferta({ distribuidora: e.target.value })}
              placeholder="Endesa Distribución"
              className="input-base"
            />
          </div>

          <div>
            <label className="input-label">Comercializadora</label>
            <input
              type="text"
              value={oferta.comercializadora || ''}
              onChange={(e) => updateOferta({ comercializadora: e.target.value })}
              placeholder="Empresa comercializadora"
              className="input-base"
            />
          </div>

          <div>
            <label className="input-label">Potencia Máx BIE (kW)</label>
            <input
              type="number"
              step="0.001"
              value={oferta.potencia_max_bie || ''}
              onChange={(e) => updateOferta({ potencia_max_bie: parseFloat(e.target.value) || undefined })}
              className="input-base"
            />
          </div>
        </div>
      </section>

      {/* Potencias Contratadas */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Potencias Contratadas (kW)</h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((periodo) => (
            <div key={periodo}>
              <label className="input-label">P{periodo}</label>
              <input
                type="number"
                step="0.01"
                value={(oferta as any)[`potencia_p${periodo}`] || ''}
                onChange={(e) => updateOferta({ [`potencia_p${periodo}`]: parseFloat(e.target.value) || undefined })}
                disabled={!isTarifa6x && periodo > 3}
                className="input-base"
                placeholder={!isTarifa6x && periodo > 3 ? '-' : '0.00'}
              />
            </div>
          ))}
        </div>
        {!isTarifa6x && tarifa && (
          <p className="input-helper mt-2">Para tarifa {tarifa} solo se usan P1, P2 y P3</p>
        )}
      </section>

      {/* Precios de Potencia */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Euro className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Precios de Potencia (€/kW·año)</h2>
        </div>

        <div className="mb-4">
          <label className="input-label">Tipo de Precios</label>
          <select
            value={oferta.tipo_precios_potencia || ''}
            onChange={(e) => updateOferta({ tipo_precios_potencia: e.target.value as any })}
            className="input-base w-64"
          >
            <option value="">Seleccionar</option>
            <option value="Factura cliente">Factura cliente</option>
            <option value="Precios regulados">Precios regulados</option>
          </select>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((periodo) => (
            <div key={periodo}>
              <label className="input-label">P{periodo}</label>
              <input
                type="number"
                step="0.000001"
                value={(oferta as any)[`precio_potencia_p${periodo}`] || ''}
                onChange={(e) => updateOferta({ [`precio_potencia_p${periodo}`]: parseFloat(e.target.value) || undefined })}
                disabled={!isTarifa6x && periodo > 3}
                className="input-base"
                placeholder={!isTarifa6x && periodo > 3 ? '-' : '0.000000'}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Contrato y Precios de Energía */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Receipt className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Contrato y Precios de Energía</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="input-label">Tipo de Contrato</label>
            <select
              value={oferta.tipo_contrato_elec || ''}
              onChange={(e) => updateOferta({ tipo_contrato_elec: e.target.value as any })}
              className="input-base"
            >
              <option value="">Seleccionar</option>
              <option value="fijo">Fijo</option>
              <option value="indexado">Indexado</option>
            </select>
          </div>

          <div>
            <label className="input-label">Tipo de Precios Energía</label>
            <select
              value={oferta.tipo_precios_energia || ''}
              onChange={(e) => updateOferta({ tipo_precios_energia: e.target.value as any })}
              className="input-base"
            >
              <option value="">Seleccionar</option>
              <option value="Sin Peajes y cargos">Sin Peajes y cargos</option>
              <option value="Con peajes y cargos">Con peajes y cargos</option>
            </select>
          </div>

          <div>
            <label className="input-label">Año Costes Normativos</label>
            <select
              value={oferta.tipo_atrs || ''}
              onChange={(e) => updateOferta({ tipo_atrs: e.target.value })}
              className="input-base"
            >
              <option value="">Según fecha</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
          </div>
        </div>

        {oferta.tipo_contrato_elec === 'fijo' && (
          <>
            <h3 className="text-sm font-medium text-ylio-gray-700 mb-3">Precios de Energía (€/kWh)</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map((periodo) => (
                <div key={periodo}>
                  <label className="input-label">P{periodo}</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={(oferta as any)[`precio_energia_p${periodo}`] || ''}
                    onChange={(e) => updateOferta({ [`precio_energia_p${periodo}`]: parseFloat(e.target.value) || undefined })}
                    disabled={!isTarifa6x && periodo > 3}
                    className="input-base"
                    placeholder={!isTarifa6x && periodo > 3 ? '-' : '0.000000'}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Otros Costes */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Euro className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Otros Costes</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="input-label">Bonificación IEE (%)</label>
            <select
              value={oferta.bonificacion_iee || 0}
              onChange={(e) => updateOferta({ bonificacion_iee: parseInt(e.target.value) })}
              className="input-base"
            >
              <option value={0}>0%</option>
              <option value={85}>85%</option>
            </select>
          </div>

          <div>
            <label className="input-label">Alquiler Contador (€/día)</label>
            <input
              type="number"
              step="0.000001"
              value={oferta.coste_alquiler_contador || ''}
              onChange={(e) => updateOferta({ coste_alquiler_contador: parseFloat(e.target.value) || undefined })}
              placeholder="0.000000"
              className="input-base"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
