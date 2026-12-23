'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { AppProvider, useApp } from './app-state'
import { LoginScreen } from './login-screen'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'
import { DashboardScreen } from './screens/dashboard'
import { TransactionsScreen } from './screens/transactions'
import { BudgetsScreen } from './screens/budgets'
import { ProcurementScreen } from './screens/procurement'
import { MembershipScreen } from './screens/membership'
import { GovernmentScreen } from './screens/government'
import { NationalScreen } from './screens/national'
import { AuditScreen } from './screens/audit'

function Toaster() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-lg border border-border border-l-gold bg-card p-4 shadow-lg animate-in slide-in-from-bottom-2 fade-in"
        >
          <div className="flex flex-1 flex-col gap-0.5">
            <p className="text-sm font-medium text-foreground">{t.title}</p>
            {t.description && <p className="text-xs leading-relaxed text-muted-foreground">{t.description}</p>}
          </div>
          <button type="button" onClick={() => dismissToast(t.id)} className="text-muted-foreground hover:text-foreground" aria-label="Dismiss notification">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  )
}

function Workspace() {
  const { loggedIn, screen, role, fedId } = useApp()
  const [drawer, setDrawer] = useState(false)

  if (!loggedIn) return <LoginScreen />

  const content = {
    dashboard: <DashboardScreen />,
    transactions: <TransactionsScreen />,
    budgets: <BudgetsScreen />,
    procurement: <ProcurementScreen />,
    membership: <MembershipScreen />,
    government: <GovernmentScreen />,
    national: <NationalScreen />,
    audit: <AuditScreen />,
  }[screen]

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 lg:block">
        <Sidebar />
      </aside>
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-primary/40" aria-label="Close navigation" onClick={() => setDrawer(false)} />
          <aside className="relative h-full w-64">
            <Sidebar onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setDrawer(true)} />
        <main key={`${screen}-${role.id}-${fedId}`} className="flex flex-1 flex-col gap-6 px-4 py-6 animate-in fade-in lg:px-8 lg:py-8">
          {content}
        </main>
      </div>
    </div>
  )
}

export function AppShell() {
  return (
    <AppProvider>
      <Workspace />
      <Toaster />
    </AppProvider>
  )
}
