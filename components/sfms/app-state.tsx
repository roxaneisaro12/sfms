'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  type AuditEntry,
  type FederationData,
  type FederationId,
  type ProcurementRequest,
  type ProcurementStatus,
  type Transaction,
  getFederationData,
} from '@/lib/sfms/data'
import { type Role, type RoleId, type Screen, getRole } from '@/lib/sfms/roles'

interface Toast {
  id: number
  title: string
  description?: string
}

interface Overrides {
  procStatus: Record<string, ProcurementStatus>
  newRequests: Partial<Record<FederationId, ProcurementRequest[]>>
  newTx: Partial<Record<FederationId, Transaction[]>>
  feePaid: Record<string, number>
  reportSubmitted: Record<string, boolean>
  budgetApproved: Partial<Record<FederationId, boolean>>
  extraAudit: AuditEntry[]
  flagged: Record<string, boolean>
}

interface AppContextValue {
  loggedIn: boolean
  role: Role
  fedId: FederationId
  screen: Screen
  data: FederationData
  overrides: Overrides
  toasts: Toast[]
  login: (roleId: RoleId, fedId: FederationId) => void
  logout: () => void
  setRole: (roleId: RoleId) => void
  setFederation: (fedId: FederationId) => void
  navigate: (screen: Screen) => void
  notify: (title: string, description?: string) => void
  dismissToast: (id: number) => void
  logAudit: (action: string, entity: string, details: string, severity?: AuditEntry['severity']) => void
  decideProcurement: (req: ProcurementRequest, status: ProcurementStatus) => void
  createRequest: (req: Omit<ProcurementRequest, 'id' | 'status' | 'quotations' | 'dateRequested' | 'requester'>) => void
  addTransaction: (tx: Omit<Transaction, 'id' | 'status' | 'recordedBy'>) => void
  recordFeePayment: (clubId: string, club: string, amount: number) => void
  submitReport: (quarter: string) => void
  approveBudget: () => void
  flagEntry: (id: string, label: string) => void
  getMergedData: (fedId: FederationId) => FederationData
}

const AppContext = createContext<AppContextValue | null>(null)

const emptyOverrides: Overrides = {
  procStatus: {},
  newRequests: {},
  newTx: {},
  feePaid: {},
  reportSubmitted: {},
  budgetApproved: {},
  extraAudit: [],
  flagged: {},
}

function nowStamp() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `2026-12-23 ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function mergeData(fedId: FederationId, o: Overrides): FederationData {
  const base = getFederationData(fedId)
  const newTx = o.newTx[fedId] ?? []
  const addedIncome = newTx.filter((t) => t.type === 'Income').reduce((a, b) => a + b.amount, 0)
  const addedExpense = newTx.filter((t) => t.type === 'Expense').reduce((a, b) => a + b.amount, 0)
  return {
    ...base,
    totalIncome: base.totalIncome + addedIncome,
    totalExpenses: base.totalExpenses + addedExpense,
    cashBalance: base.cashBalance + addedIncome - addedExpense,
    transactions: [...newTx, ...base.transactions],
    budgetLines: base.budgetLines.map((l) => ({
      ...l,
      actual: l.actual + newTx.filter((t) => t.type === 'Expense' && t.category === l.category).reduce((a, b) => a + b.amount, 0),
    })),
    procurement: [...(o.newRequests[fedId] ?? []), ...base.procurement].map((p) => ({
      ...p,
      status: o.procStatus[p.id] ?? p.status,
    })),
    membership: base.membership.map((m) => ({
      ...m,
      paid: m.paid + (o.feePaid[m.id] ?? 0),
      lastPayment: o.feePaid[m.id] ? '2026-12-23' : m.lastPayment,
    })),
    govTranches: base.govTranches.map((t) =>
      o.reportSubmitted[`${fedId}-${t.quarter}`] ? { ...t, reportStatus: 'Submitted' as const } : t,
    ),
    audit: [...o.extraAudit.filter((a) => a.fedId === fedId), ...base.audit],
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loggedIn, setLoggedIn] = useState(false)
  const [roleId, setRoleId] = useState<RoleId>('treasurer')
  const [fedId, setFedId] = useState<FederationId>('frvb')
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [overrides, setOverrides] = useState<Overrides>(emptyOverrides)
  const [toasts, setToasts] = useState<Toast[]>([])

  const role = getRole(roleId)
  const data = useMemo(() => mergeData(fedId, overrides), [fedId, overrides])

  const notify = useCallback((title: string, description?: string) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, title, description }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const logAudit = useCallback(
    (action: string, entity: string, details: string, severity: AuditEntry['severity'] = 'Info') => {
      setOverrides((o) => ({
        ...o,
        extraAudit: [
          {
            id: `LIVE-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            fedId,
            timestamp: nowStamp(),
            user: role.user,
            role: role.label,
            action,
            entity,
            details,
            ip: '41.186.24.112',
            severity,
            hash: Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0'),
          },
          ...o.extraAudit,
        ],
      }))
    },
    [fedId, role],
  )

  const value: AppContextValue = {
    loggedIn,
    role,
    fedId,
    screen,
    data,
    overrides,
    toasts,
    login: (r, f) => {
      setRoleId(r)
      setFedId(f)
      setScreen(getRole(r).defaultScreen)
      setLoggedIn(true)
    },
    logout: () => setLoggedIn(false),
    setRole: (r) => {
      const next = getRole(r)
      setRoleId(r)
      if (!next.screens.includes(screen)) setScreen(next.defaultScreen)
      notify(`Viewing as ${next.label}`, next.description)
    },
    setFederation: (f) => setFedId(f),
    navigate: (s) => setScreen(s),
    notify,
    dismissToast,
    logAudit,
    decideProcurement: (req, status) => {
      setOverrides((o) => ({ ...o, procStatus: { ...o.procStatus, [req.id]: status } }))
      logAudit(`${status === 'Approved' ? 'Approved' : 'Rejected'} procurement request`, 'Procurement', req.id, status === 'Rejected' ? 'Warning' : 'Info')
      notify(`${req.id} ${status.toLowerCase()}`, req.title)
    },
    createRequest: (req) => {
      const existing = overrides.newRequests[fedId] ?? []
      const id = `${data.federation.short}-PR-2026-${String(62 + existing.length).padStart(3, '0')}`
      const full: ProcurementRequest = {
        ...req,
        id,
        status: 'Pending Approval',
        dateRequested: '2026-12-23',
        requester: role.user,
        quotations: [
          { vendor: 'Quotation pending — Vendor A', amount: Math.round(req.estimate * 0.97), deliveryDays: 14, compliant: true, note: 'Awaiting formal submission' },
          { vendor: 'Quotation pending — Vendor B', amount: Math.round(req.estimate * 1.04), deliveryDays: 10, compliant: true, note: 'Awaiting formal submission' },
          { vendor: 'Quotation pending — Vendor C', amount: Math.round(req.estimate * 1.09), deliveryDays: 7, compliant: true, note: 'Awaiting formal submission' },
        ],
      }
      setOverrides((o) => ({ ...o, newRequests: { ...o.newRequests, [fedId]: [full, ...(o.newRequests[fedId] ?? [])] } }))
      logAudit('Created procurement request', 'Procurement', id)
      notify('Procurement request submitted', `${id} is awaiting approval`)
    },
    addTransaction: (tx) => {
      const existing = overrides.newTx[fedId] ?? []
      const id = `${data.federation.short}-TX-2026-${String(481 + existing.length).padStart(4, '0')}`
      const full: Transaction = { ...tx, id, status: 'Posted', recordedBy: role.user }
      setOverrides((o) => ({ ...o, newTx: { ...o.newTx, [fedId]: [full, ...(o.newTx[fedId] ?? [])] } }))
      logAudit('Posted transaction', 'Ledger', id)
      notify('Transaction posted to ledger', id)
    },
    recordFeePayment: (clubId, club, amount) => {
      setOverrides((o) => ({ ...o, feePaid: { ...o.feePaid, [clubId]: (o.feePaid[clubId] ?? 0) + amount } }))
      logAudit('Recorded membership payment', 'Membership', club)
      notify('Payment recorded', `${club} — RWF ${amount.toLocaleString('en-US')}`)
    },
    submitReport: (quarter) => {
      setOverrides((o) => ({ ...o, reportSubmitted: { ...o.reportSubmitted, [`${fedId}-${quarter}`]: true } }))
      logAudit('Submitted government funds report', 'Government Funds', `${quarter} utilisation report`)
      notify(`${quarter} report submitted to MINISPORTS`, 'Status will update after review')
    },
    approveBudget: () => {
      setOverrides((o) => ({ ...o, budgetApproved: { ...o.budgetApproved, [fedId]: true } }))
      logAudit('Approved annual budget', 'Budget', 'Budget 2026')
      notify('Annual budget 2026 approved', data.federation.name)
    },
    flagEntry: (id, label) => {
      setOverrides((o) => ({ ...o, flagged: { ...o.flagged, [id]: !o.flagged[id] } }))
      if (!overrides.flagged[id]) {
        logAudit('Flagged item for review', 'Audit', label, 'Warning')
        notify('Flagged for audit review', label)
      }
    },
    getMergedData: (f) => mergeData(f, overrides),
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
