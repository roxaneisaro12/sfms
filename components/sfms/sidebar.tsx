'use client'

import {
  BookOpenText,
  ClipboardList,
  Landmark,
  LayoutDashboard,
  LogOut,
  MapIcon,
  PieChart,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { type Screen, screenLabels } from '@/lib/sfms/roles'
import { useApp } from './app-state'

const icons: Record<Screen, LucideIcon> = {
  dashboard: LayoutDashboard,
  transactions: BookOpenText,
  budgets: PieChart,
  procurement: ClipboardList,
  membership: Users,
  government: Landmark,
  national: MapIcon,
  audit: ShieldCheck,
}

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-md bg-gold font-mono text-sm font-medium text-gold-foreground">SF</div>
      <div className="flex flex-col leading-tight">
        <span className={cn('text-sm font-semibold tracking-wide', light ? 'text-sidebar-accent-foreground' : 'text-foreground')}>SFMS</span>
        <span className={cn('text-xs', light ? 'text-sidebar-foreground/70' : 'text-muted-foreground')}>MINISPORTS Rwanda</span>
      </div>
    </div>
  )
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { role, screen, navigate, logout } = useApp()

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-5 py-5">
        <Logo />
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-xs font-medium uppercase tracking-widest text-sidebar-foreground/50">Modules</p>
        <ul className="flex flex-col gap-0.5">
          {role.screens.map((s) => {
            const Icon = icons[s]
            const active = s === screen
            return (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => {
                    navigate(s)
                    onNavigate?.()
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors',
                    active
                      ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                      : 'hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                  )}
                >
                  {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-sidebar-primary" aria-hidden />}
                  <Icon className={cn('size-4', active && 'text-sidebar-primary')} aria-hidden />
                  {screenLabels[s]}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">
            {role.user
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')}
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-sidebar-accent-foreground">{role.user}</span>
            <span className="truncate text-xs text-sidebar-foreground/70">{role.label}</span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-md p-2 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            aria-label="Sign out"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  )
}
