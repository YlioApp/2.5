'use client'

import { useState, useRef } from 'react'
import { Oferta, PROVINCIAS_ESPANA } from '@/lib/types'
import { getComunidadByProvincia } from '@/lib/utils'
import { 
  MapPin, 
  FileSpreadsheet, 
  User, 
  Upload, 
  CheckCircle, 
  Download,
  FileText,
  X
} from 'lucide-react'
import toast from 'react-hot-toast'
import * as XLSX from 'xlsx'

interface Paso1Props {
  oferta: Partial<Oferta>
  updateOferta: (data: Partial<Oferta>) => void
}

// ============================================
// 📊 FUNCIONES DE PARSEO SIPS
// ============================================

/**
 * Normaliza un header para facilitar búsqueda
 */
const normalizeHeader = (header: string): string => {
  return header
    .toLowerCase()
    .trim()
    .replace(/"/g, '')
    .replace(/\s+/g, ' ')
}

/**
 * Parsea archivo SIPS (XLSX o CSV)
 * Formato típico SIPS:
 * - Fila 0: Timestamp/metadatos (puede estar vacía o tener un código)
 * - Fila 1: Headers reales
 * - Fila 2: Datos
 */
const parseSipsFile = async (file: File): Promise<Record<string, any>> => {
  const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
  
  if (isExcel) {
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][]
    
    console.log('📊 SIPS Raw Data (primeras 3 filas):', jsonData.slice(0, 3))
    
    if (jsonData.length < 2) {
      throw new Error('El archivo SIPS no tiene suficientes filas')
    }
    
    // Detectar dónde están los headers
    // Buscar la fila que contiene "CUPS" - esa es la fila de headers
    let headerRowIndex = 0
    for (let i = 0; i < Math.min(jsonData.length, 5); i++) {
      const row = jsonData[i]
      const rowStr = row.map((c: any) => String(c || '').toLowerCase()).join(' ')
      if (rowStr.includes('cups')) {
        headerRowIndex = i
        break
      }
    }
    
    const dataRowIndex = headerRowIndex + 1
    
    console.log(`📊 Header row: ${headerRowIndex}, Data row: ${dataRowIndex}`)
    
    if (dataRowIndex >= jsonData.length) {
      throw new Error('No se encontraron datos en el archivo SIPS')
    }
    
    const headers = jsonData[headerRowIndex].map((h: any) => normalizeHeader(String(h || '')))
    const values = jsonData[dataRowIndex]
    
    console.log('📊 SIPS Headers:', headers)
    console.log('📊 SIPS Values:', values)
    
    // Crear mapa
    const dataMap: Record<string, any> = {}
    headers.forEach((header, idx) => {
      if (header && values[idx] !== undefined && values[idx] !== null && String(values[idx]).trim() !== '') {
        dataMap[header] = values[idx]
      }
    })
    
    console.log('📊 SIPS Data Map:', dataMap)
    return dataMap
    
  } else {
    // CSV
    const text = await file.text()
    const lines = text.split('\n').filter(line => line.trim())
    
    // Buscar línea con CUPS
    let headerLineIndex = 0
    for (let i = 0; i < Math.min(lines.length, 5); i++) {
      if (lines[i].toLowerCase().includes('cups')) {
        headerLineIndex = i
        break
      }
    }
    
    const dataLineIndex = headerLineIndex + 1
    
    if (dataLineIndex >= lines.length) {
      throw new Error('No se encontraron datos en el archivo SIPS')
    }
    
    const separator = lines[headerLineIndex].includes(';') ? ';' : ','
    const headers = lines[headerLineIndex].split(separator).map(h => normalizeHeader(h))
    const values = lines[dataLineIndex].split(separator).map(v => v.trim().replace(/"/g, ''))
    
    const dataMap: Record<string, any> = {}
    headers.forEach((header, idx) => {
      if (header && values[idx]) {
        dataMap[header] = values[idx]
      }
    })
    
    return dataMap
  }
}

/**
 * Busca un valor en el mapa con múltiples posibles nombres
 */
const findValue = (dataMap: Record<string, any>, patterns: string[]): any => {
  for (const pattern of patterns) {
    const normalizedPattern = normalizeHeader(pattern)
    
    // Búsqueda exacta
    if (dataMap[normalizedPattern] !== undefined) {
      return dataMap[normalizedPattern]
    }
    
    // Búsqueda parcial (el key contiene el pattern)
    for (const key of Object.keys(dataMap)) {
      if (key.includes(normalizedPattern)) {
        return dataMap[key]
      }
    }
    
    // Búsqueda inversa (el pattern contiene el key)
    for (const key of Object.keys(dataMap)) {
      if (normalizedPattern.includes(key) && key.length > 3) {
        return dataMap[key]
      }
    }
  }
  return undefined
}

/**
 * Mapea datos del SIPS a campos de la oferta
 */
const mapSipsToOferta = (dataMap: Record<string, any>): Partial<Oferta> => {
  const result: Partial<Oferta> = {}
  
  console.log('📊 Mapeando SIPS a Oferta...')
  
  // CUPS
  const cups = findValue(dataMap, ['cups'])
  if (cups) {
    result.sips_cups = String(cups)
    result.cups = String(cups)
    console.log('  ✓ CUPS:', cups)
  }
  
  // Distribuidora
  const dist = findValue(dataMap, ['nombre distribuidora', 'distribuidora'])
  if (dist) {
    result.sips_distribuidora = String(dist)
    result.distribuidora = String(dist)
    console.log('  ✓ Distribuidora:', dist)
  }
  
  // Tarifa
  const tarifa = findValue(dataMap, ['tarifa atr', 'tarifa'])
  if (tarifa) {
    const tarifaStr = String(tarifa).trim()
    result.sips_tarifa = tarifaStr
    if (['3.0TD', '6.1TD', '6.2TD'].includes(tarifaStr)) {
      result.tarifa_acceso = tarifaStr as any
    }
    console.log('  ✓ Tarifa:', tarifaStr)
  }
  
  // Tensión
  const tension = findValue(dataMap, ['tension'])
  if (tension) {
    result.sips_tension = String(tension)
    result.tension = String(tension)
    console.log('  ✓ Tensión:', tension)
  }
  
  // Código Postal
  const cp = findValue(dataMap, ['código postal ps', 'codigo postal ps', 'codigo postal', 'cp'])
  if (cp) {
    result.proyecto_cp = String(cp)
    console.log('  ✓ CP:', cp)
  }
  
  // Municipio
  const municipio = findValue(dataMap, ['municipio ps', 'municipio'])
  if (municipio) {
    let muni = String(municipio)
    // Limpiar ", La" o similar
    if (muni.includes(',')) {
      muni = muni.split(',')[0].trim()
    }
    result.proyecto_municipio = muni
    console.log('  ✓ Municipio:', muni)
  }
  
  // CNAE
  const cnae = findValue(dataMap, ['cnae'])
  if (cnae) {
    result.cliente_cnae = String(cnae)
    console.log('  ✓ CNAE:', cnae)
  }
  
  // Potencia máxima BIE
  const potMax = findValue(dataMap, ['potencia max bie (kw)', 'potencia max bie', 'potencia maxima bie'])
  if (potMax !== undefined) {
    const val = parseFloat(String(potMax).replace(',', '.'))
    if (!isNaN(val)) {
      result.sips_potencia_max_bie = val
      result.potencia_max_bie = val
      console.log('  ✓ Pot Max BIE:', val)
    }
  }
  
  // Potencias contratadas P1-P6
  for (let i = 1; i <= 6; i++) {
    const pot = findValue(dataMap, [
      `potencia contratada p${i} kw`,
      `potencia contratada p${i}`,
      `potencia p${i} kw`,
      `potencia p${i}`
    ])
    if (pot !== undefined) {
      const val = parseFloat(String(pot).replace(',', '.'))
      if (!isNaN(val)) {
        (result as any)[`sips_potencia_p${i}`] = val
        ;(result as any)[`potencia_p${i}`] = val
        console.log(`  ✓ Potencia P${i}:`, val)
      }
    }
  }
  
  // Consumos por periodo P1-P6
  for (let i = 1; i <= 6; i++) {
    const cons = findValue(dataMap, [
      `consumo anual p${i} kwh`,
      `consumo p${i} kwh`,
      `consumo p${i}`
    ])
    if (cons !== undefined) {
      const val = parseFloat(String(cons).replace(',', '.'))
      if (!isNaN(val)) {
        (result as any)[`sips_consumo_p${i}`] = val
        console.log(`  ✓ Consumo P${i}:`, val)
      }
    }
  }
  
  // Consumo anual total
  const consAnual = findValue(dataMap, ['consumo anual kwh', 'consumo anual', 'consumo total'])
  if (consAnual !== undefined) {
    const val = parseFloat(String(consAnual).replace(',', '.'))
    if (!isNaN(val)) {
      result.sips_consumo_anual = val
      result.consumo_total = val
      console.log('  ✓ Consumo Anual:', val)
    }
  }
  
  // Derechos de extensión
  const ext = findValue(dataMap, ['valorderechosextensionkw', 'derechos extension'])
  if (ext !== undefined) {
    const val = parseFloat(String(ext).replace(',', '.'))
    if (!isNaN(val)) {
      result.sips_derechos_extension = val
      result.derechos_extension = val
      console.log('  ✓ Derechos Extensión:', val)
    }
  }
  
  // Derechos de acceso
  const acc = findValue(dataMap, ['valorderechosaccesokw', 'derechos acceso'])
  if (acc !== undefined) {
    const val = parseFloat(String(acc).replace(',', '.'))
    if (!isNaN(val)) {
      result.sips_derechos_acceso = val
      result.derechos_acceso = val
      console.log('  ✓ Derechos Acceso:', val)
    }
  }
  
  console.log('📊 Resultado final:', result)
  return result
}

// ============================================
// 📊 FUNCIONES DE PARSEO DE CONSUMO
// ============================================

const detectarFormatoCSV = (cabecera: string[]) => {
  const formato: any = { tipo: 'desconocido', colFecha: -1, colHora: -1, colConsumo: -1, nombre: '' }
  const cabNorm = cabecera.map(c => c.toLowerCase().trim())
  
  if (cabNorm.includes('date') && cabNorm.includes('active')) {
    formato.tipo = 'curva_carga'
    formato.nombre = 'Curva de Carga'
    formato.colFecha = cabNorm.indexOf('date')
    formato.colConsumo = cabNorm.indexOf('active')
    formato.tieneHoraEnFecha = true
    return formato
  }
  
  if (cabNorm.includes('cups') && (cabNorm.includes('ae_kwh') || cabNorm.includes('ae kwh'))) {
    formato.tipo = 'distribuidora'
    formato.nombre = 'Distribuidora'
    formato.colFecha = cabNorm.findIndex(c => c === 'fecha' || c === 'date')
    formato.colHora = cabNorm.findIndex(c => c === 'hora' || c === 'h')
    formato.colConsumo = cabNorm.findIndex(c => c.includes('ae_kwh') || c.includes('ae kwh'))
    return formato
  }
  
  // Genérico
  formato.colFecha = cabNorm.findIndex(c => c.includes('fecha') || c.includes('date'))
  formato.colHora = cabNorm.findIndex(c => c === 'hora' || c === 'h')
  formato.colConsumo = cabNorm.findIndex(c => c.includes('consumo') || c.includes('kwh') || c.includes('active'))
  
  if (formato.colFecha === -1) formato.colFecha = 0
  if (formato.colConsumo === -1) formato.colConsumo = cabecera.length >= 3 ? 2 : 1
  
  formato.tipo = 'generico'
  formato.nombre = 'Genérico'
  
  return formato
}

// ============================================
// COMPONENTE PRINCIPAL
// ============================================

export default function Paso1Proyecto({ oferta, updateOferta }: Paso1Props) {
  const [sipsLoaded, setSipsLoaded] = useState(false)
  const [sipsFileName, setSipsFileName] = useState<string | null>(null)
  const [consumoLoaded, setConsumoLoaded] = useState(false)
  const [consumoFileName, setConsumoFileName] = useState<string | null>(null)
  const [consumoStats, setConsumoStats] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const sipsInputRef = useRef<HTMLInputElement>(null)
  const consumoInputRef = useRef<HTMLInputElement>(null)

  const handleProvinciaChange = (provincia: string) => {
    updateOferta({
      proyecto_provincia: provincia,
      proyecto_comunidad: getComunidadByProvincia(provincia)
    })
  }

  // ============================================
  // UPLOAD SIPS
  // ============================================
  const handleSipsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsProcessing(true)
    setSipsFileName(file.name)

    try {
      const dataMap = await parseSipsFile(file)
      const mappedData = mapSipsToOferta(dataMap)
      mappedData.archivo_sips = file.name
      
      updateOferta(mappedData)
      setSipsLoaded(true)
      
      const fieldsCount = Object.keys(mappedData).filter(k => (mappedData as any)[k] !== undefined).length
      toast.success(`SIPS cargado: ${fieldsCount} campos rellenados`)

    } catch (error) {
      console.error('Error parsing SIPS:', error)
      toast.error('Error al leer el archivo SIPS')
      setSipsLoaded(false)
    } finally {
      setIsProcessing(false)
    }
  }

  // ============================================
  // UPLOAD CONSUMO
  // ============================================
  const handleConsumoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsProcessing(true)
    setConsumoFileName(file.name)

    try {
      const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
      let rows: any[][] = []
      
      if (isExcel) {
        const buffer = await file.arrayBuffer()
        const workbook = XLSX.read(buffer, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const sheet = workbook.Sheets[sheetName]
        rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][]
      } else {
        const text = await file.text()
        const lines = text.split('\n').filter(l => l.trim())
        const separator = lines[0].includes(';') ? ';' : ','
        rows = lines.map(l => l.split(separator).map(v => v.trim().replace(/"/g, '')))
      }
      
      if (rows.length < 2) {
        toast.error('El archivo de consumo está vacío')
        return
      }
      
      const headers = rows[0].map(h => String(h || ''))
      const formato = detectarFormatoCSV(headers)
      
      const dataRows = rows.slice(1).filter(r => r.length > formato.colConsumo)
      const consumos = dataRows.map(r => {
        const val = parseFloat(String(r[formato.colConsumo] || '0').replace(',', '.'))
        return isNaN(val) ? 0 : val
      }).filter(v => v > 0)
      
      const stats = {
        totalRegistros: dataRows.length,
        consumoTotal: consumos.reduce((a, b) => a + b, 0),
        consumoMedio: consumos.length > 0 ? consumos.reduce((a, b) => a + b, 0) / consumos.length : 0,
        consumoMax: consumos.length > 0 ? Math.max(...consumos) : 0,
        formato: formato.nombre
      }
      
      setConsumoStats(stats)
      
      updateOferta({ 
        archivo_consumo: file.name,
        fuente_datos_consumo: 'real_distribuidora',
        consumo_total: stats.consumoTotal,
        consumo_media: stats.consumoMedio,
        consumo_max: stats.consumoMax
      })
      
      setConsumoLoaded(true)
      toast.success(`Consumo cargado: ${stats.totalRegistros.toLocaleString()} registros`)

    } catch (error) {
      console.error('Error parsing consumo:', error)
      toast.error('Error al leer el archivo de consumo')
    } finally {
      setIsProcessing(false)
    }
  }

  // Descargar plantillas
  const downloadSipsTemplate = () => {
    const headers = [
      'CUPS', 'Nombre Distribuidora', 'Tarifa ATR', 'Tension', 
      'Código Postal PS', 'Municipio PS', 'CNAE',
      'Potencia Max BIE (kW)',
      'Potencia Contratada P1 kW', 'Potencia Contratada P2 kW', 'Potencia Contratada P3 kW',
      'Potencia Contratada P4 kW', 'Potencia Contratada P5 kW', 'Potencia Contratada P6 kW',
      'Consumo Anual kWh',
      'Consumo Anual P1 kWh', 'Consumo Anual P2 kWh', 'Consumo Anual P3 kWh',
      'Consumo Anual P4 kWh', 'Consumo Anual P5 kWh', 'Consumo Anual P6 kWh',
      'valorDerechosExtensionkW', 'valorDerechosAccesokW'
    ]
    const ws = XLSX.utils.aoa_to_sheet([headers])
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'SIPS')
    XLSX.writeFile(wb, 'Plantilla_SIPS.xlsx')
  }

  const downloadConsumoTemplate = () => {
    const headers = ['Fecha', 'Hora', 'Consumo (kWh)']
    const examples = [['01/01/2024', '1', '125.5'], ['01/01/2024', '2', '118.3']]
    const ws = XLSX.utils.aoa_to_sheet([headers, ...examples])
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Consumos')
    XLSX.writeFile(wb, 'Plantilla_Consumos.xlsx')
  }

  const clearSips = () => {
    setSipsLoaded(false)
    setSipsFileName(null)
    if (sipsInputRef.current) sipsInputRef.current.value = ''
  }

  const clearConsumo = () => {
    setConsumoLoaded(false)
    setConsumoFileName(null)
    setConsumoStats(null)
    if (consumoInputRef.current) consumoInputRef.current.value = ''
  }

  return (
    <div className="space-y-8 animate-slide-up">
      
      {/* SECCIÓN 1: CARGA DE ARCHIVOS */}
      <section className="p-6 bg-gradient-to-r from-ylio-orange/5 to-ylio-orange/10 rounded-xl border border-ylio-orange/20">
        <div className="flex items-center gap-2 mb-6">
          <Upload className="w-5 h-5 text-ylio-orange" />
          <h2 className="text-lg font-semibold text-ylio-gray-900">Carga de Archivos</h2>
          {isProcessing && <span className="text-sm text-ylio-orange animate-pulse">(Procesando...)</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Upload SIPS */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="input-label mb-0">Archivo SIPS</label>
              <button onClick={downloadSipsTemplate} className="text-xs text-ylio-orange hover:underline flex items-center gap-1">
                <Download className="w-3 h-3" /> Plantilla
              </button>
            </div>
            
            <div className={`relative p-4 border-2 border-dashed rounded-xl transition-colors cursor-pointer
              ${sipsLoaded ? 'border-green-400 bg-green-50' : 'border-ylio-gray-300 hover:border-ylio-orange bg-white'}`}>
              <input ref={sipsInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleSipsUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isProcessing} />
              
              {sipsLoaded ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                    <div>
                      <p className="font-medium text-green-800 text-sm">SIPS cargado</p>
                      <p className="text-xs text-green-600 truncate max-w-[150px]">{sipsFileName}</p>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); clearSips(); }} className="p-1 hover:bg-green-200 rounded">
                    <X className="w-4 h-4 text-green-600" />
                  </button>
                </div>
              ) : (
                <div className="text-center py-2">
                  <FileSpreadsheet className="w-8 h-8 text-ylio-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-ylio-gray-600">Arrastra o haz clic</p>
                  <p className="text-xs text-ylio-gray-400">XLSX, XLS, CSV</p>
                </div>
              )}
            </div>
          </div>

          {/* Upload Consumo */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="input-label mb-0">Archivo de Consumo</label>
              <button onClick={downloadConsumoTemplate} className="text-xs text-ylio-orange hover:underline flex items-center gap-1">
                <Download className="w-3 h-3" /> Plantilla
              </button>
            </div>
            
            <div className={`relative p-4 border-2 border-dashed rounded-xl transition-colors cursor-pointer
              ${consumoLoaded ? 'border-green-400 bg-green-50' : 'border-ylio-gray-300 hover:border-ylio-orange bg-white'}`}>
              <input ref={consumoInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleConsumoUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isProcessing} />
              
              {consumoLoaded ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                    <div>
                      <p className="font-medium text-green-800 text-sm">Consumo cargado</p>
                      <p className="text-xs text-green-600 truncate max-w-[150px]">{consumoFileName}</p>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); clearConsumo(); }} className="p-1 hover:bg-green-200 rounded">
                    <X className="w-4 h-4 text-green-600" />
                  </button>
                </div>
              ) : (
                <div className="text-center py-2">
                  <FileText className="w-8 h-8 text-ylio-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-ylio-gray-600">Arrastra o haz clic</p>
                  <p className="text-xs text-ylio-gray-400">XLSX, XLS, CSV</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fuente de datos */}
        <div className="mt-4">
          <label className="input-label">Fuente de Datos de Consumo</label>
          <select value={oferta.fuente_datos_consumo || ''} onChange={(e) => updateOferta({ fuente_datos_consumo: e.target.value as any })} className="input-base max-w-md">
            <option value="">Seleccionar fuente</option>
            <option value="real_distribuidora">Real - Distribuidora</option>
            <option value="real_monitorizacion">Real - Monitorización</option>
            <option value="curva_perfilada">Curva Perfilada</option>
            <option value="simulado">Simulado</option>
          </select>
        </div>

        {/* Resumen SIPS */}
        {sipsLoaded && (oferta.cups || oferta.sips_cups) && (
          <div className="mt-4 p-4 bg-white rounded-lg border border-green-200">
            <h3 className="font-medium text-green-800 mb-3 flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4" /> Datos del SIPS
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {oferta.cups && <div><span className="text-ylio-gray-500 text-xs block">CUPS</span><p className="font-mono text-xs truncate">{oferta.cups}</p></div>}
              {oferta.distribuidora && <div><span className="text-ylio-gray-500 text-xs block">Distribuidora</span><p className="text-xs truncate">{oferta.distribuidora}</p></div>}
              {oferta.tarifa_acceso && <div><span className="text-ylio-gray-500 text-xs block">Tarifa</span><p className="font-semibold">{oferta.tarifa_acceso}</p></div>}
              {oferta.sips_consumo_anual && <div><span className="text-ylio-gray-500 text-xs block">Consumo Anual</span><p className="font-semibold">{oferta.sips_consumo_anual.toLocaleString('es-ES')} kWh</p></div>}
              {oferta.potencia_p1 && <div><span className="text-ylio-gray-500 text-xs block">Potencias</span><p className="text-xs">{[1,2,3,4,5,6].map(i => (oferta as any)[`potencia_p${i}`] || '-').join(' / ')} kW</p></div>}
              {oferta.proyecto_municipio && <div><span className="text-ylio-gray-500 text-xs block">Municipio</span><p>{oferta.proyecto_municipio}</p></div>}
              {oferta.proyecto_cp && <div><span className="text-ylio-gray-500 text-xs block">CP</span><p>{oferta.proyecto_cp}</p></div>}
              {oferta.cliente_cnae && <div><span className="text-ylio-gray-500 text-xs block">CNAE</span><p>{oferta.cliente_cnae}</p></div>}
            </div>
          </div>
        )}

        {/* Resumen Consumo */}
        {consumoLoaded && consumoStats && (
          <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
            <h3 className="font-medium text-blue-800 mb-3 flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4" /> Datos de Consumo ({consumoStats.formato})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div><span className="text-ylio-gray-500 text-xs block">Registros</span><p className="font-semibold">{consumoStats.totalRegistros.toLocaleString()}</p></div>
              <div><span className="text-ylio-gray-500 text-xs block">Consumo Total</span><p className="font-semibold">{Math.round(consumoStats.consumoTotal).toLocaleString('es-ES')} kWh</p></div>
              <div><span className="text-ylio-gray-500 text-xs block">Media</span><p>{consumoStats.consumoMedio.toFixed(2)} kWh/h</p></div>
              <div><span className="text-ylio-gray-500 text-xs block">Máximo</span><p>{consumoStats.consumoMax.toFixed(2)} kWh</p></div>
            </div>
          </div>
        )}
      </section>

      {/* SECCIÓN 2: IDENTIFICACIÓN DEL PROYECTO */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <FileSpreadsheet className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Identificación del Proyecto</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="input-label">Denominación de la Oferta *</label>
            <input type="text" value={oferta.oferta_denominacion || ''} onChange={(e) => updateOferta({ oferta_denominacion: e.target.value })} placeholder="Ej: Instalación FV Nave Industrial" className="input-base" />
          </div>
          <div>
            <label className="input-label">Versión</label>
            <input type="number" value={oferta.oferta_version || 1} onChange={(e) => updateOferta({ oferta_version: parseInt(e.target.value) })} min={1} className="input-base" />
          </div>
          <div className="md:col-span-2">
            <label className="input-label">Descripción de la Versión</label>
            <textarea value={oferta.oferta_descripcion_version || ''} onChange={(e) => updateOferta({ oferta_descripcion_version: e.target.value })} placeholder="Notas sobre esta versión..." rows={2} className="input-base" />
          </div>
          <div>
            <label className="input-label">Fecha de Solicitud</label>
            <input type="date" value={oferta.oferta_fecha_solicitud || ''} onChange={(e) => updateOferta({ oferta_fecha_solicitud: e.target.value })} className="input-base" />
          </div>
          <div>
            <label className="input-label">Fecha de Inicio Prevista</label>
            <input type="date" value={oferta.oferta_fecha_inicio || ''} onChange={(e) => updateOferta({ oferta_fecha_inicio: e.target.value })} className="input-base" />
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: DATOS DEL CLIENTE */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Datos del Cliente</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="input-label">Denominación *</label>
            <input type="text" value={oferta.cliente_denominacion || ''} onChange={(e) => updateOferta({ cliente_denominacion: e.target.value })} placeholder="Nombre interno del cliente" className="input-base" />
          </div>
          <div>
            <label className="input-label">Razón Social</label>
            <input type="text" value={oferta.cliente_razon_social || ''} onChange={(e) => updateOferta({ cliente_razon_social: e.target.value })} placeholder="Razón social completa" className="input-base" />
          </div>
          <div>
            <label className="input-label">CIF/NIF</label>
            <input type="text" value={oferta.cliente_cif || ''} onChange={(e) => updateOferta({ cliente_cif: e.target.value.toUpperCase() })} placeholder="B12345678" maxLength={9} className="input-base uppercase" />
          </div>
          <div>
            <label className="input-label flex items-center gap-2">CNAE {oferta.cliente_cnae && sipsLoaded && <CheckCircle className="w-3 h-3 text-green-500" />}</label>
            <input type="text" value={oferta.cliente_cnae || ''} onChange={(e) => updateOferta({ cliente_cnae: e.target.value })} placeholder="Código CNAE" maxLength={4} className="input-base" />
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: UBICACIÓN */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-ylio-orange" />
          <h2 className="section-title mb-0">Ubicación del Proyecto</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="input-label">Dirección *</label>
            <input type="text" value={oferta.proyecto_direccion || ''} onChange={(e) => updateOferta({ proyecto_direccion: e.target.value })} placeholder="Calle, número, polígono..." className="input-base" />
          </div>
          <div>
            <label className="input-label flex items-center gap-2">Código Postal {oferta.proyecto_cp && sipsLoaded && <CheckCircle className="w-3 h-3 text-green-500" />}</label>
            <input type="text" value={oferta.proyecto_cp || ''} onChange={(e) => updateOferta({ proyecto_cp: e.target.value })} placeholder="41001" maxLength={5} className="input-base" />
          </div>
          <div>
            <label className="input-label flex items-center gap-2">Municipio {oferta.proyecto_municipio && sipsLoaded && <CheckCircle className="w-3 h-3 text-green-500" />}</label>
            <input type="text" value={oferta.proyecto_municipio || ''} onChange={(e) => updateOferta({ proyecto_municipio: e.target.value })} placeholder="Nombre del municipio" className="input-base" />
          </div>
          <div>
            <label className="input-label">Provincia *</label>
            <select value={oferta.proyecto_provincia || ''} onChange={(e) => handleProvinciaChange(e.target.value)} className="input-base">
              <option value="">Seleccionar provincia</option>
              {PROVINCIAS_ESPANA.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Comunidad Autónoma</label>
            <input type="text" value={oferta.proyecto_comunidad || ''} readOnly className="input-base bg-ylio-gray-50" />
          </div>
          <div>
            <label className="input-label">Referencia Catastral</label>
            <input type="text" value={oferta.proyecto_referencia_catastral || ''} onChange={(e) => updateOferta({ proyecto_referencia_catastral: e.target.value.toUpperCase() })} placeholder="20 caracteres" maxLength={20} className="input-base uppercase font-mono" />
          </div>
        </div>

        {/* Coordenadas */}
        <div className="mt-6 p-4 bg-ylio-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-ylio-gray-700 mb-4">Coordenadas</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="input-label">Latitud</label>
              <input type="number" step="0.000001" value={oferta.proyecto_latitud || ''} onChange={(e) => updateOferta({ proyecto_latitud: parseFloat(e.target.value) || undefined })} placeholder="37.3891" className="input-base" />
            </div>
            <div>
              <label className="input-label">Longitud</label>
              <input type="number" step="0.000001" value={oferta.proyecto_longitud || ''} onChange={(e) => updateOferta({ proyecto_longitud: parseFloat(e.target.value) || undefined })} placeholder="-5.9845" className="input-base" />
            </div>
            <div>
              <label className="input-label">UTM X</label>
              <input type="number" value={oferta.proyecto_coordenada_x || ''} onChange={(e) => updateOferta({ proyecto_coordenada_x: parseInt(e.target.value) || undefined })} placeholder="765432" className="input-base" />
            </div>
            <div>
              <label className="input-label">UTM Y</label>
              <input type="number" value={oferta.proyecto_coordenada_y || ''} onChange={(e) => updateOferta({ proyecto_coordenada_y: parseInt(e.target.value) || undefined })} placeholder="4141234" className="input-base" />
            </div>
            <div>
              <label className="input-label">Huso UTM</label>
              <select value={oferta.proyecto_huso || ''} onChange={(e) => updateOferta({ proyecto_huso: parseInt(e.target.value) || undefined })} className="input-base">
                <option value="">Seleccionar</option>
                <option value="29">29</option>
                <option value="30">30</option>
                <option value="31">31</option>
              </select>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
