'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Lock } from 'lucide-react'
import { federations, type FederationId } from '@/lib/sfms/data'
import { getRole, roles, type RoleId } from '@/lib/sfms/roles'
import { useApp } from './app-state'
import { Logo } from './sidebar'
import { Btn, Field, inputClass } from './ui'

export function LoginScreen() {
  const { login } = useApp()
  const [roleId, setRoleId] = useState<RoleId>('treasurer')
  const [fedId, setFedId] = useState<FederationId>('frvb')
  const role = getRole(roleId)

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-10 lg:flex">
        <Image src="/images/arena.png" alt="" fill priority className="object-cover opacity-35" sizes="50vw" />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative flex max-w-md flex-col gap-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-sidebar-primary">Republic of Rwanda · Ministry of Sports</span>
          <h1 className="text-balance text-4xl font-semibold leading-tight text-sidebar-accent-foreground">
            Sports Federation Financial Management System
          </h1>
          <p className="text-pretty leading-relaxed text-sidebar-foreground">
            One accountable ledger for every federation — budgets, procurement, membership fees and government fund reporting, visible to MINISPORTS in real time.
          </p>
        </div>
        <p className="relative text-xs text-sidebar-foreground/70">5 federations · 7 role types · All amounts in Rwandan Francs (RWF)</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <form
          className="flex w-full max-w-sm flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            login(roleId, fedId)
          }}
        >
          <div className="lg:hidden">
            <Logo light={false} />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">Access is granted by your assigned federation and role.</p>
          </div>

          <Field label="Email">
            {(id) => <input id={id} type="email" className={inputClass} value={role.email} readOnly autoComplete="username" />}
          </Field>
          <Field label="Password">
            {(id) => <input id={id} type="password" className={inputClass} defaultValue="demo-password" autoComplete="current-password" />}
          </Field>

          <div className="flex flex-col gap-4 rounded-lg border border-gold/60 bg-accent/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-foreground">Presentation mode</p>
            <Field label="Federation">
              {(id) => (
                <select id={id} className={inputClass} value={fedId} onChange={(e) => setFedId(e.target.value as FederationId)}>
                  {federations.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.short} — {f.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Demonstration role">
              {(id) => (
                <select id={id} className={inputClass} value={roleId} onChange={(e) => setRoleId(e.target.value as RoleId)}>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <p className="text-xs leading-relaxed text-muted-foreground">{role.description}</p>
          </div>

          <Btn type="submit" className="h-10 w-full">
            <Lock aria-hidden /> Sign in as {role.user}
          </Btn>
          <p className="text-xs leading-relaxed text-muted-foreground">
            The role selector is for demonstration only. In production, access is enforced by authentication and permissions assigned by the federation administrator.
          </p>
        </form>
      </div>
    </main>
  )
}
