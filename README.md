# YLIO - Gestión de Ofertas FV

Sistema de gestión de ofertas fotovoltaicas para YLIO Sustainable Engineering.

## Stack Tecnológico

- **Frontend**: Next.js 14 (App Router)
- **Base de datos**: Supabase PostgreSQL
- **Estilos**: Tailwind CSS
- **Despliegue**: Vercel

## Instalación

1. Clona el repositorio
2. Instala las dependencias:

```bash
npm install
```

3. Configura las variables de entorno en `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://wrbmzfqjtooxgeaqiigi.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
```

4. Ejecuta en desarrollo:

```bash
npm run dev
```

## Estructura del Proyecto

```
ylio-app/
├── app/
│   ├── layout.tsx              # Layout principal
│   ├── page.tsx                # Dashboard
│   ├── globals.css             # Estilos globales
│   └── ofertas/
│       ├── page.tsx            # Listado de ofertas
│       ├── nueva/page.tsx      # Wizard crear oferta
│       └── [id]/page.tsx       # Detalle de oferta
├── components/
│   ├── Sidebar.tsx             # Barra lateral navegación
│   └── ofertas/
│       ├── Paso1Proyecto.tsx   # Paso 1: Datos proyecto
│       ├── Paso2Tarifa.tsx     # Paso 2: Tarifa eléctrica
│       ├── Paso3SituacionActual.tsx  # Paso 3: FV existente
│       └── Paso4Propuesta.tsx  # Paso 4: Nueva propuesta
├── lib/
│   ├── supabase.ts             # Cliente Supabase
│   ├── types.ts                # Tipos TypeScript
│   └── utils.ts                # Utilidades
└── public/
    └── logo.png                # Logo YLIO
```

## Funcionalidades

- ✅ Dashboard con estadísticas
- ✅ Listado de ofertas con búsqueda
- ✅ Wizard de 4 pasos para crear ofertas
- ✅ Guardado automático en cada paso
- ✅ Detalle de oferta con tabs
- ✅ Gestión de equipos existentes y propuestos
- ✅ Áreas de producción con orientación/inclinación
- ✅ Cálculos automáticos de potencias y ratios

## Despliegue en Vercel

1. Conecta el repositorio a Vercel
2. Configura las variables de entorno
3. Deploy automático

## Base de Datos

El esquema SQL está disponible en `ylio_database.sql`. Ejecutarlo en el SQL Editor de Supabase.

---

Desarrollado para YLIO Sustainable Engineering 🌱
