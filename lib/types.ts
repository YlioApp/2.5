// Tipos generados para la base de datos YLIO

export type Database = {
  public: {
    Tables: {
      ofertas: {
        Row: Oferta
        Insert: Omit<Oferta, 'created_at' | 'updated_at'>
        Update: Partial<Omit<Oferta, 'id_oferta'>>
      }
      ofertas_inversores_existentes: {
        Row: InversorExistente
        Insert: Omit<InversorExistente, 'id' | 'created_at'>
        Update: Partial<Omit<InversorExistente, 'id'>>
      }
      ofertas_modulos_existentes: {
        Row: ModuloExistente
        Insert: Omit<ModuloExistente, 'id' | 'created_at'>
        Update: Partial<Omit<ModuloExistente, 'id'>>
      }
      ofertas_baterias_existentes: {
        Row: BateriaExistente
        Insert: Omit<BateriaExistente, 'id' | 'created_at'>
        Update: Partial<Omit<BateriaExistente, 'id'>>
      }
      ofertas_prop_inversores: {
        Row: InversorPropuesta
        Insert: Omit<InversorPropuesta, 'id' | 'created_at'>
        Update: Partial<Omit<InversorPropuesta, 'id'>>
      }
      ofertas_prop_modulos: {
        Row: ModuloPropuesta
        Insert: Omit<ModuloPropuesta, 'id' | 'created_at'>
        Update: Partial<Omit<ModuloPropuesta, 'id'>>
      }
      ofertas_prop_areas: {
        Row: AreaPropuesta
        Insert: Omit<AreaPropuesta, 'id' | 'created_at'>
        Update: Partial<Omit<AreaPropuesta, 'id'>>
      }
      ofertas_prop_baterias: {
        Row: BateriaPropuesta
        Insert: Omit<BateriaPropuesta, 'id' | 'created_at'>
        Update: Partial<Omit<BateriaPropuesta, 'id'>>
      }
      ofertas_consumos_horarios: {
        Row: ConsumoHorario
        Insert: Omit<ConsumoHorario, 'id' | 'created_at'>
        Update: Partial<Omit<ConsumoHorario, 'id'>>
      }
      ofertas_produccion_real: {
        Row: ProduccionReal
        Insert: Omit<ProduccionReal, 'id' | 'created_at'>
        Update: Partial<Omit<ProduccionReal, 'id'>>
      }
      ofertas_produccion_simulada: {
        Row: ProduccionSimulada
        Insert: Omit<ProduccionSimulada, 'id' | 'created_at'>
        Update: Partial<Omit<ProduccionSimulada, 'id'>>
      }
    }
  }
}

// ============================================================
// TABLA PRINCIPAL: OFERTAS
// ============================================================
export interface Oferta {
  id_oferta: string
  created_at?: string
  updated_at?: string
  
  // PASO 1: PROYECTO
  // Carga de Archivos
  archivo_sips?: string | null
  fuente_datos_consumo?: 'real_distribuidora' | 'real_monitorizacion' | 'curva_perfilada' | 'simulado' | null
  archivo_consumo?: string | null
  
  // Identificación del Proyecto
  oferta_denominacion?: string | null
  oferta_version?: number
  oferta_descripcion_version?: string | null
  oferta_fecha_solicitud?: string | null
  oferta_fecha_inicio?: string | null
  
  // Datos del Cliente
  cliente_denominacion?: string | null
  cliente_razon_social?: string | null
  cliente_cif?: string | null
  cliente_cnae?: string | null
  
  // Ubicación del Proyecto
  proyecto_direccion?: string | null
  proyecto_cp?: string | null
  proyecto_municipio?: string | null
  proyecto_provincia?: string | null
  proyecto_comunidad?: string | null
  proyecto_pais?: string
  proyecto_latitud?: number | null
  proyecto_longitud?: number | null
  proyecto_coordenada_x?: number | null
  proyecto_coordenada_y?: number | null
  proyecto_huso?: number | null
  proyecto_referencia_catastral?: string | null
  
  // Datos SIPS
  sips_cups?: string | null
  sips_distribuidora?: string | null
  sips_tarifa?: string | null
  sips_tension?: string | null
  sips_potencia_max_bie?: number | null
  sips_derechos_extension?: number | null
  sips_derechos_acceso?: number | null
  sips_potencia_p1?: number | null
  sips_potencia_p2?: number | null
  sips_potencia_p3?: number | null
  sips_potencia_p4?: number | null
  sips_potencia_p5?: number | null
  sips_potencia_p6?: number | null
  sips_consumo_anual?: number | null
  sips_consumo_p1?: number | null
  sips_consumo_p2?: number | null
  sips_consumo_p3?: number | null
  sips_consumo_p4?: number | null
  sips_consumo_p5?: number | null
  sips_consumo_p6?: number | null
  
  // Estadísticas consumo
  consumo_total?: number | null
  consumo_media?: number | null
  consumo_max?: number | null
  consumo_min?: number | null
  
  // PASO 2: TARIFA
  cups?: string | null
  tarifa_acceso?: '3.0TD' | '6.1TD' | '6.2TD' | null
  distribuidora?: string | null
  comercializadora?: string | null
  tension?: string | null
  potencia_max_bie?: number | null
  derechos_extension?: number | null
  derechos_acceso?: number | null
  
  potencia_p1?: number | null
  potencia_p2?: number | null
  potencia_p3?: number | null
  potencia_p4?: number | null
  potencia_p5?: number | null
  potencia_p6?: number | null
  
  tipo_precios_potencia?: 'Factura cliente' | 'Precios regulados' | null
  precio_potencia_p1?: number | null
  precio_potencia_p2?: number | null
  precio_potencia_p3?: number | null
  precio_potencia_p4?: number | null
  precio_potencia_p5?: number | null
  precio_potencia_p6?: number | null
  
  tipo_contrato_elec?: 'fijo' | 'indexado' | null
  
  tipo_precios_energia?: 'Sin Peajes y cargos' | 'Con peajes y cargos' | null
  precio_energia_p1?: number | null
  precio_energia_p2?: number | null
  precio_energia_p3?: number | null
  precio_energia_p4?: number | null
  precio_energia_p5?: number | null
  precio_energia_p6?: number | null
  
  bonificacion_iee?: number
  coste_alquiler_contador?: number | null
  tipo_atrs?: string | null
  
  // PASO 3: SITUACIÓN ACTUAL
  fv_existente?: 'si' | 'no'
  fv_existente_modalidad_autoconsumo?: 'Sin excedentes' | 'Con excedentes' | 'Con Compensación' | null
  fv_existente_potencia_max_vertido?: number | null
  almac_existente?: 'si' | 'no'
  
  fv_existente_potencia_pico?: number | null
  fv_existente_potencia_nominal?: number | null
  fv_existente_ratio_dcac?: number | null
  
  fv_existente_archivo_produccion_real?: string | null
  fv_existente_produccion_real_estadisticas?: Record<string, any> | null
  fv_existente_archivo_produccion_simulado?: string | null
  fv_existente_produccion_simulada_estadisticas?: Record<string, any> | null
  fv_existente_produccion_anual_estimada?: number | null
  fv_existente_produccion_anual_real?: number | null
  fv_existente_ratio_produccion?: number | null
  
  almac_existente_capacidad?: number | null
  almac_existente_potencia?: number | null
  
  // PASO 4: PROPUESTA
  oferta_fv?: boolean
  oferta_bateria?: boolean
  
  base_oferta_num_mod?: number | null
  base_oferta_potencia_pico?: number | null
  base_oferta_potencia_nominal?: number | null
  base_oferta_ratio_dcac?: number | null
  
  base_oferta_prod_fv_fuente?: 'PVSyst' | 'PVGis' | null
  base_oferta_prod_fv_tipo_fichero?: 'Fichero único' | 'Ficheros por áreas' | null
  
  base_oferta_produccion_total?: number | null
  base_oferta_horas_nominales?: number | null
}

// ============================================================
// TABLAS PASO 3: EQUIPOS EXISTENTES
// ============================================================
export interface InversorExistente {
  id: number
  id_oferta: string
  inversor_idx: number
  marca?: string | null
  modelo?: string | null
  potencia?: number | null
  cantidad?: number
  created_at?: string
}

export interface ModuloExistente {
  id: number
  id_oferta: string
  modulo_idx: number
  marca?: string | null
  modelo?: string | null
  potencia?: number | null
  cantidad?: number
  created_at?: string
}

export interface BateriaExistente {
  id: number
  id_oferta: string
  bateria_idx: number
  marca?: string | null
  modelo?: string | null
  capacidad_unit?: number | null
  potencia_unit?: number | null
  cantidad?: number
  created_at?: string
}

// ============================================================
// TABLAS PASO 4: PROPUESTA
// ============================================================
export interface InversorPropuesta {
  id: number
  id_oferta: string
  inversor_idx: number
  marca?: string | null
  modelo?: string | null
  potencia?: number | null
  cantidad?: number
  created_at?: string
}

export interface ModuloPropuesta {
  id: number
  id_oferta: string
  modulo_idx: number
  marca?: string | null
  modelo?: string | null
  potencia?: number | null
  cantidad?: number
  created_at?: string
}

export interface AreaPropuesta {
  id: number
  id_oferta: string
  area_idx: number
  nombre?: string | null
  orientacion?: number | null
  inclinacion?: number | null
  tipo_modulo_idx?: number | null
  num_modulos?: number | null
  potencia_pico?: number | null
  tipo_estructura?: string | null
  produccion_unitaria?: boolean
  archivo_produccion?: string | null
  produccion_anual?: number | null
  horas_nominales?: number | null
  created_at?: string
}

export interface BateriaPropuesta {
  id: number
  id_oferta: string
  bateria_idx: number
  marca?: string | null
  modelo?: string | null
  capacidad_unit?: number | null
  potencia_unit?: number | null
  cantidad?: number
  created_at?: string
}

// ============================================================
// TABLAS DE DATOS HORARIOS
// ============================================================
export interface ConsumoHorario {
  id: number
  id_oferta: string
  fecha: string
  hora: number
  consumo?: number | null
  periodo?: string | null
  created_at?: string
}

export interface ProduccionReal {
  id: number
  id_oferta: string
  fecha: string
  hora: number
  produccion?: number | null
  created_at?: string
}

export interface ProduccionSimulada {
  id: number
  id_oferta: string
  fecha: string
  hora: number
  produccion?: number | null
  created_at?: string
}

// ============================================================
// TIPOS AUXILIARES
// ============================================================
export type FuenteDatosConsumo = 'real_distribuidora' | 'real_monitorizacion' | 'curva_perfilada' | 'simulado'
export type TarifaAcceso = '3.0TD' | '6.1TD' | '6.2TD'
export type ModalidadAutoconsumo = 'Sin excedentes' | 'Con excedentes' | 'Con Compensación'
export type TipoContrato = 'fijo' | 'indexado'
export type FuenteProduccion = 'PVSyst' | 'PVGis'

export const PROVINCIAS_ESPANA = [
  'Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Barcelona',
  'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ciudad Real', 'Córdoba', 'Cuenca',
  'Gerona', 'Granada', 'Guadalajara', 'Guipúzcoa', 'Huelva', 'Huesca', 'Islas Baleares',
  'Jaén', 'La Coruña', 'La Rioja', 'Las Palmas', 'León', 'Lérida', 'Lugo', 'Madrid', 'Málaga',
  'Murcia', 'Navarra', 'Orense', 'Palencia', 'Pontevedra', 'Salamanca', 'Santa Cruz de Tenerife',
  'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid',
  'Vizcaya', 'Zamora', 'Zaragoza', 'Ceuta', 'Melilla'
]

export const TIPOS_ESTRUCTURA = [
  'Coplanar',
  'Inclinada cubierta',
  'Bloque hormigón 1H',
  'Bloque hormigón 1V',
  'Bloque hormigón 2H',
  'Hincada',
  'Cimentada',
  'Marquesina con chapa',
  'Marquesina sin chapa',
  'Flotante',
  'Lastrada Sur',
  'Lastrada E-O',
  'Tracker'
]

// Estado del wizard
export interface WizardState {
  currentStep: number
  oferta: Partial<Oferta>
  inversoresExistentes: Partial<InversorExistente>[]
  modulosExistentes: Partial<ModuloExistente>[]
  bateriasExistentes: Partial<BateriaExistente>[]
  inversoresPropuesta: Partial<InversorPropuesta>[]
  modulosPropuesta: Partial<ModuloPropuesta>[]
  areasPropuesta: Partial<AreaPropuesta>[]
  bateriasPropuesta: Partial<BateriaPropuesta>[]
  isLoading: boolean
  isSaving: boolean
}
