'use client'

import { Menu } from 'lucide-react'
import { federations, type FederationId } from '@/lib/sfms/data'
import { roles, type RoleId, screenLabels } from '@/lib/sfms/roles'
import { useApp } from './app-state'

const selectClass =
  'h-9 rounded-md border border-input bg-card pl-3 pr-8 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring'

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { role, fedId, setFederation, setRole, screen, notify } = useApp()
  const isNational = screen === 'national'

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur lg:px-8">
      <button type="button" onClick={onMenu} className="rounded-md p-2 hover:bg-muted lg:hidden" aria-label="Open navigation">
        <Menu className="size-5" aria-hidden />
      </button>
      <div className="flex min-w-0 flex-col">
        <span className="text-xs text-muted-foreground">Budget Year 2026 · {role.scope}</span>
        <span className="truncate text-sm font-semibold text-foreground">{screenLabels[screen]}</span>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="fed-select" className="hidden text-xs font-medium text-muted-foreground md:inline">
            Federation
          </label>
          <select
            id="fed-select"
            value={fedId}
            disabled={isNational}
            title={isNational ? 'The national dashboard shows all federations' : undefined}
            onChange={(e) => {
              setFederation(e.target.value as FederationId)
              const f = federations.find((x) => x.id === e.target.value)
              if (f) notify(`Switched to ${f.short}`, f.name)
            }}
            className={selectClass}
          >
            {federations.map((f) => (
              <option key={f.id} value={f.id}>
                {f.short} — {f.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-gold/60 bg-accent py-1 pl-3 pr-1">
          <label htmlFor="role-select" className="text-xs font-semibold uppercase tracking-wide text-accent-foreground">
            Demo role
          </label>
          <select
            id="role-select"
            value={role.id}
            onChange={(e) => setRole(e.target.value as RoleId)}
            className="h-7 rounded bg-card pl-2 pr-7 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  )
}
