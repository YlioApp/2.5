'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Settings,
  Sun
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Ofertas', href: '/ofertas', icon: FileText },
  { name: 'Nueva Oferta', href: '/ofertas/nueva', icon: PlusCircle },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-ylio-gray-200 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-ylio-gray-200">
        <Link href="/" className="flex items-center gap-3">
          <Image 
            src="/logo.png" 
            alt="YLIO" 
            width={140} 
            height={32}
            className="h-8 w-auto"
          />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href))
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive 
                  ? 'bg-ylio-orange/10 text-ylio-orange' 
                  : 'text-ylio-gray-600 hover:bg-ylio-gray-100 hover:text-ylio-gray-900'
              )}
            >
              <item.icon className={cn(
                'w-5 h-5',
                isActive ? 'text-ylio-orange' : 'text-ylio-gray-400'
              )} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-ylio-gray-200">
        <div className="flex items-center gap-3 px-3 py-2 text-sm text-ylio-gray-500">
          <Sun className="w-4 h-4" />
          <span>Sustainable Engineering</span>
        </div>
      </div>
    </aside>
  )
}
