'use client'

import { cn } from '@/lib/utils'
import { Building2, Rocket } from 'lucide-react'

export type Role = 'govt' | 'startup'

interface RoleSwitcherProps {
  role: Role
  onChange: (role: Role) => void
}

export function RoleSwitcher({ role, onChange }: RoleSwitcherProps) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
      <button
        onClick={() => onChange('govt')}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200',
          role === 'govt'
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
            : 'text-slate-400 hover:text-white hover:bg-white/5'
        )}
      >
        <Building2 size={15} />
        Govt Officer View
      </button>
      <button
        onClick={() => onChange('startup')}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200',
          role === 'startup'
            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30'
            : 'text-slate-400 hover:text-white hover:bg-white/5'
        )}
      >
        <Rocket size={15} />
        Startup Founder View
      </button>
    </div>
  )
}
