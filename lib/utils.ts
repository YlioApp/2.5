import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Formatear fecha para mostrar
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

// Formatear fecha para input
export function formatDateInput(date: string | Date | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  return d.toISOString().split('T')[0]
}

// Formatear número con separador de miles
export function formatNumber(num: number | null | undefined, decimals: number = 2): string {
  if (num === null || num === undefined) return '-'
  return num.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}

// Formatear moneda
export function formatCurrency(num: number | null | undefined): string {
  if (num === null || num === undefined) return '-'
  return num.toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR'
  })
}

// Formatear potencia (kW o kWp)
export function formatPower(num: number | null | undefined, unit: 'kW' | 'kWp' | 'Wp' = 'kW'): string {
  if (num === null || num === undefined) return '-'
  return `${formatNumber(num)} ${unit}`
}

// Formatear energía (kWh)
export function formatEnergy(num: number | null | undefined): string {
  if (num === null || num === undefined) return '-'
  return `${formatNumber(num)} kWh`
}

// Obtener comunidad autónoma por provincia
export function getComunidadByProvincia(provincia: string): string {
  const map: Record<string, string> = {
    'Álava': 'País Vasco',
    'Guipúzcoa': 'País Vasco',
    'Vizcaya': 'País Vasco',
    'Barcelona': 'Cataluña',
    'Gerona': 'Cataluña',
    'Lérida': 'Cataluña',
    'Tarragona': 'Cataluña',
    'Madrid': 'Comunidad de Madrid',
    'Sevilla': 'Andalucía',
    'Málaga': 'Andalucía',
    'Cádiz': 'Andalucía',
    'Córdoba': 'Andalucía',
    'Granada': 'Andalucía',
    'Huelva': 'Andalucía',
    'Jaén': 'Andalucía',
    'Almería': 'Andalucía',
    'Valencia': 'Comunidad Valenciana',
    'Alicante': 'Comunidad Valenciana',
    'Castellón': 'Comunidad Valenciana',
    'Murcia': 'Región de Murcia',
    'Islas Baleares': 'Islas Baleares',
    'Las Palmas': 'Canarias',
    'Santa Cruz de Tenerife': 'Canarias',
    'Navarra': 'Comunidad Foral de Navarra',
    'La Rioja': 'La Rioja',
    'Zaragoza': 'Aragón',
    'Huesca': 'Aragón',
    'Teruel': 'Aragón',
    'Asturias': 'Principado de Asturias',
    'Cantabria': 'Cantabria',
    'Burgos': 'Castilla y León',
    'León': 'Castilla y León',
    'Palencia': 'Castilla y León',
    'Salamanca': 'Castilla y León',
    'Segovia': 'Castilla y León',
    'Soria': 'Castilla y León',
    'Valladolid': 'Castilla y León',
    'Zamora': 'Castilla y León',
    'Ávila': 'Castilla y León',
    'Albacete': 'Castilla-La Mancha',
    'Ciudad Real': 'Castilla-La Mancha',
    'Cuenca': 'Castilla-La Mancha',
    'Guadalajara': 'Castilla-La Mancha',
    'Toledo': 'Castilla-La Mancha',
    'Badajoz': 'Extremadura',
    'Cáceres': 'Extremadura',
    'La Coruña': 'Galicia',
    'Lugo': 'Galicia',
    'Orense': 'Galicia',
    'Pontevedra': 'Galicia',
    'Ceuta': 'Ciudad Autónoma de Ceuta',
    'Melilla': 'Ciudad Autónoma de Melilla',
  }
  return map[provincia] || ''
}

// Validar CUPS
export function validateCUPS(cups: string): boolean {
  if (!cups) return false
  // CUPS tiene 20 o 22 caracteres
  return cups.length === 20 || cups.length === 22
}

// Validar CIF
export function validateCIF(cif: string): boolean {
  if (!cif) return false
  const cifRegex = /^[ABCDEFGHJKLMNPQRSUVW]\d{7}[0-9A-J]$/
  return cifRegex.test(cif.toUpperCase())
}

// Validar referencia catastral
export function validateRefCatastral(ref: string): boolean {
  if (!ref) return false
  return ref.length === 20
}

// Generar nombre de área por defecto
export function generateAreaName(index: number): string {
  return `Área ${index}`
}
