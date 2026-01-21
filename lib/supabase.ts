import { createClient } from '@supabase/supabase-js'
import { Database } from './types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// Función para generar ID de oferta
export async function generateOfertaId(): Promise<string> {
  const { data, error } = await supabase
    .rpc('generate_oferta_id')
  
  if (error) {
    // Fallback: generar manualmente
    const { data: lastOferta } = await supabase
      .from('ofertas')
      .select('id_oferta')
      .order('id_oferta', { ascending: false })
      .limit(1)
      .single()
    
    if (lastOferta?.id_oferta) {
      const lastNum = parseInt(lastOferta.id_oferta.substring(2))
      return '10' + String(lastNum + 1).padStart(3, '0')
    }
    return '10001'
  }
  
  return data
}
