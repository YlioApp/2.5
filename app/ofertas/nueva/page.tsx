'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ChevronLeft, 
  ChevronRight, 
  Save, 
  Check,
  FileText,
  Receipt,
  Zap,
  Lightbulb
} from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase, generateOfertaId } from '@/lib/supabase'
import { Oferta } from '@/lib/types'
import { cn } from '@/lib/utils'
import Paso1Proyecto from '@/components/ofertas/Paso1Proyecto'
import Paso2Tarifa from '@/components/ofertas/Paso2Tarifa'
import Paso3SituacionActual from '@/components/ofertas/Paso3SituacionActual'
import Paso4Propuesta from '@/components/ofertas/Paso4Propuesta'

const STEPS = [
  { id: 1, name: 'Proyecto', icon: FileText, description: 'Datos del cliente y ubicación' },
  { id: 2, name: 'Tarifa', icon: Receipt, description: 'Información de suministro' },
  { id: 3, name: 'Situación Actual', icon: Zap, description: 'Instalación existente' },
  { id: 4, name: 'Propuesta', icon: Lightbulb, description: 'Nueva instalación FV' },
]

export default function NuevaOfertaPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [ofertaId, setOfertaId] = useState<string>('')
  const [oferta, setOferta] = useState<Partial<Oferta>>({
    oferta_version: 1,
    proyecto_pais: 'España',
    fv_existente: 'no',
    almac_existente: 'no',
    oferta_fv: true,
    oferta_bateria: false,
    bonificacion_iee: 0,
  })

  // Generar ID al montar
  useEffect(() => {
    const initOferta = async () => {
      setIsLoading(true)
      try {
        const newId = await generateOfertaId()
        setOfertaId(newId)
        setOferta(prev => ({ ...prev, id_oferta: newId }))
      } catch (error) {
        console.error('Error generating ID:', error)
        toast.error('Error al generar ID de oferta')
      } finally {
        setIsLoading(false)
      }
    }
    initOferta()
  }, [])

  // Actualizar datos de la oferta
  const updateOferta = (data: Partial<Oferta>) => {
    setOferta(prev => ({ ...prev, ...data }))
  }

  // Guardar paso actual
  const saveCurrentStep = async () => {
    if (!ofertaId) return false
    
    setIsSaving(true)
    try {
      // Verificar si ya existe
      const { data: existing } = await supabase
        .from('ofertas')
        .select('id_oferta')
        .eq('id_oferta', ofertaId)
        .single()

      if (existing) {
        // Actualizar
        const { error } = await supabase
          .from('ofertas')
          .update(oferta)
          .eq('id_oferta', ofertaId)
        
        if (error) throw error
      } else {
        // Insertar
        const { error } = await supabase
          .from('ofertas')
          .insert({ ...oferta, id_oferta: ofertaId })
        
        if (error) throw error
      }

      toast.success('Guardado correctamente')
      return true
    } catch (error) {
      console.error('Error saving:', error)
      toast.error('Error al guardar')
      return false
    } finally {
      setIsSaving(false)
    }
  }

  // Navegación
  const goToStep = async (step: number) => {
    if (step < currentStep) {
      setCurrentStep(step)
      return
    }
    
    // Guardar antes de avanzar
    const saved = await saveCurrentStep()
    if (saved) {
      setCurrentStep(step)
    }
  }

  const handleNext = async () => {
    if (currentStep < 4) {
      await goToStep(currentStep + 1)
    } else {
      // Finalizar
      const saved = await saveCurrentStep()
      if (saved) {
        toast.success('Oferta creada correctamente')
        router.push(`/ofertas/${ofertaId}`)
      }
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-ylio-gray-500">Inicializando oferta...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-ylio-gray-900">Nueva Oferta</h1>
          <span className="px-3 py-1 bg-ylio-orange/10 text-ylio-orange font-mono font-medium rounded-lg">
            {ofertaId}
          </span>
        </div>
        <p className="text-ylio-gray-500">Completa los 4 pasos para crear la oferta</p>
      </div>

      {/* Steps Progress */}
      <div className="card mb-8">
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              {/* Step */}
              <button
                onClick={() => goToStep(step.id)}
                className={cn(
                  'flex items-center gap-3 group',
                  step.id <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                )}
                disabled={step.id > currentStep + 1}
              >
                <div className={cn(
                  'wizard-step-number',
                  step.id === currentStep && 'wizard-step-number-active',
                  step.id < currentStep && 'wizard-step-number-completed',
                  step.id > currentStep && 'wizard-step-number-pending'
                )}>
                  {step.id < currentStep ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    step.id
                  )}
                </div>
                <div className="hidden md:block text-left">
                  <p className={cn(
                    'text-sm font-medium',
                    step.id === currentStep ? 'text-ylio-gray-900' : 'text-ylio-gray-500'
                  )}>
                    {step.name}
                  </p>
                  <p className="text-xs text-ylio-gray-400">{step.description}</p>
                </div>
              </button>

              {/* Line */}
              {index < STEPS.length - 1 && (
                <div className={cn(
                  'wizard-step-line flex-1 mx-4',
                  step.id < currentStep ? 'wizard-step-line-active' : 'wizard-step-line-pending'
                )} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="card mb-8">
        {currentStep === 1 && (
          <Paso1Proyecto oferta={oferta} updateOferta={updateOferta} />
        )}
        {currentStep === 2 && (
          <Paso2Tarifa oferta={oferta} updateOferta={updateOferta} />
        )}
        {currentStep === 3 && (
          <Paso3SituacionActual 
            oferta={oferta} 
            updateOferta={updateOferta}
            ofertaId={ofertaId}
          />
        )}
        {currentStep === 4 && (
          <Paso4Propuesta 
            oferta={oferta} 
            updateOferta={updateOferta}
            ofertaId={ofertaId}
          />
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentStep === 1}
          className="btn-secondary flex items-center gap-2 disabled:opacity-50"
        >
          <ChevronLeft className="w-5 h-5" />
          Anterior
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={saveCurrentStep}
            disabled={isSaving}
            className="btn-ghost flex items-center gap-2"
          >
            {isSaving ? (
              <div className="spinner" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            Guardar
          </button>

          <button
            onClick={handleNext}
            disabled={isSaving}
            className="btn-primary flex items-center gap-2"
          >
            {currentStep === 4 ? 'Finalizar' : 'Siguiente'}
            {currentStep < 4 && <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  )
}
