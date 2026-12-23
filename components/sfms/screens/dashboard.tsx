'use client'

import { useState } from 'react'
import { AlertTriangle, ArrowRight, Check, CreditCard, FilePlus2, Plus, Send, X } from 'lucide-react'
import {
  type FederationData,
  type ProcurementRequest,
  clubDue,
  clubStatus,
  formatCompact,
  formatDate,
  formatRWF,
  pct,
} from '@/lib/sfms/data'
import { useApp } from '../app-state'
import { CashflowChart, SourcesChart } from '../charts'
import { Badge, Btn, Card, CardHeader, ExportButtons, PageHeader, Progress, StatCard, statusTone, td, tdNum, th } from '../ui'
import { NewRequestModal } from './procurement'
import { NewTransactionModal } from './transactions'
import { PayFeesModal } from './membership'

export function DashboardScreen() {
  const { role } = useApp()
  switch (role.id) {
    case 'requester':
      return <RequesterDashboard />
    case 'approver':
      return <ApproverDashboard />
    case 'club':
      return <ClubDashboard />
    case 'auditor':
      return <AuditorDashboard />
    default:
      return <FinanceDashboard />
  }
}

function FinanceStats({ data }: { data: FederationData }) {
  const execution = pct(data.totalExpenses, data.annualBudget)
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Cash balance" value={formatRWF(data.cashBalance)} hint="Across all bank accounts & petty cash" tone="gold" />
      <StatCard label="Income YTD" value={formatRWF(data.totalIncome)} hint="January – December 2026" />
      <StatCard label="Expenditure YTD" value={formatRWF(data.totalExpenses)} hint={`${data.transactions.length} transactions this period`} />
      <StatCard
        label="Budget execution"
        value={`${execution.toFixed(1)}%`}
        hint={`of ${formatRWF(data.annualBudget)} approved`}
        tone={execution > 100 ? 'danger' : 'success'}
      />
    </div>
  )
}

function CashflowCard({ data }: { data: FederationData }) {
  return (
    <Card className="xl:col-span-2">
      <CardHeader title="Monthly income vs expenditure" description="Government tranches arrive in January, April, July and October." />
      <div className="p-4">
        <CashflowChart data={data.monthly} />
      </div>
    </Card>
  )
}

function SourcesCard({ data }: { data: FederationData }) {
  return (
    <Card>
      <CardHeader title="Income by source" description="Share of total income received" />
      <div className="p-5">
        <SourcesChart data={data.incomeBySource} />
      </div>
    </Card>
  )
}

function RecentTransactions({ data }: { data: FederationData }) {
  const { navigate, role } = useApp()
  return (
    <Card className="xl:col-span-2">
      <CardHeader
        title="Recent transactions"
        action={
          role.screens.includes('transactions') && (
            <Btn variant="ghost" size="sm" onClick={() => navigate('transactions')}>
              Open ledger <ArrowRight aria-hidden />
            </Btn>
          )
        }
      />
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className={th}>Date</th>
              <th className={th}>Description</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}>Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.transactions.slice(0, 6).map((t) => (
              <tr key={t.id}>
                <td className={`${td} whitespace-nowrap text-muted-foreground`}>{formatDate(t.date)}</td>
                <td className={td}>
                  <div className="flex flex-col">
                    <span className="font-medium">{t.description}</span>
                    <span className="text-xs text-muted-foreground">{t.category}</span>
                  </div>
                </td>
                <td className={td}>
                  <Badge tone={statusTone(t.status)}>{t.status}</Badge>
                </td>
                <td className={`${tdNum} ${t.type === 'Income' ? 'text-success' : ''}`}>
                  {t.type === 'Income' ? '+' : '−'}
                  {formatCompact(t.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function BudgetAlerts({ data }: { data: FederationData }) {
  const lines = [...data.budgetLines].sort((a, b) => b.actual / b.budget - a.actual / a.budget)
  return (
    <Card>
      <CardHeader title="Budget line health" description="Ranked by utilisation of approved budget" />
      <ul className="flex flex-col gap-4 p-5">
        {lines.slice(0, 5).map((l) => {
          const u = pct(l.actual, l.budget)
          return (
            <li key={l.id} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-1.5">
                  {u > 100 && <AlertTriangle className="size-3.5 text-destructive" aria-label="Over budget" />}
                  {l.category}
                </span>
                <span className={`font-mono text-xs tabular ${u > 100 ? 'text-destructive' : 'text-muted-foreground'}`}>{u.toFixed(0)}%</span>
              </div>
              <Progress value={u} tone={u > 100 ? 'danger' : u > 90 ? 'gold' : 'navy'} />
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function GovReportStatus({ data }: { data: FederationData }) {
  const { role, submitReport } = useApp()
  return (
    <Card>
      <CardHeader title="Government fund reports" description="Quarterly utilisation reports to MINISPORTS" />
      <ul className="divide-y divide-border">
        {data.govTranches.map((t) => (
          <li key={t.quarter} className="flex items-center justify-between gap-3 px-5 py-3">
            <div className="flex flex-col">
              <span className="text-sm font-medium">{t.quarter} 2026 report</span>
              <span className="text-xs text-muted-foreground">Due {formatDate(t.reportDue)}</span>
            </div>
            {t.reportStatus === 'Due' && t.received === 0 ? (
  <Badge tone="neutral">Awaiting tranche</Badge>
  ) : t.reportStatus === 'Due' && role.permissions.submitReport ? (
              <Btn size="sm" variant="gold" onClick={() => submitReport(t.quarter)}>
                <Send aria-hidden /> Submit
              </Btn>
            ) : (
              <Badge tone={statusTone(t.reportStatus)}>{t.reportStatus}</Badge>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}

function FinanceDashboard() {
  const { data, role, navigate } = useApp()
  const [txOpen, setTxOpen] = useState(false)
  const pending = data.procurement.filter((p) => p.status === 'Pending Approval')

  return (
    <>
      <PageHeader
        eyebrow={data.federation.short}
        title={role.id === 'leader' ? `Executive overview — ${data.federation.name}` : data.federation.name}
        description={
          role.id === 'minisports'
            ? 'Read-only federation snapshot. Use the National Dashboard to compare all federations.'
            : `Consolidated financial position for Budget Year 2026 · ${data.federation.sport}`
        }
        actions={
          <>
            <ExportButtons
              filename="Financial_Summary"
              rows={data.monthly.map((m) => ({ Month: m.month, Income_RWF: m.income, Expenses_RWF: m.expenses, Net_RWF: m.income - m.expenses }))}
            />
            {role.permissions.recordTransaction && (
              <Btn onClick={() => setTxOpen(true)}>
                <Plus aria-hidden /> Record transaction
              </Btn>
            )}
            {role.id === 'minisports' && (
              <Btn onClick={() => navigate('national')}>
                National dashboard <ArrowRight aria-hidden />
              </Btn>
            )}
          </>
        }
      />
      <FinanceStats data={data} />
      {role.id === 'leader' && pending.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold/60 bg-accent px-5 py-3">
          <p className="text-sm text-accent-foreground">
            <span className="font-semibold">{pending.length} procurement requests</span> worth{' '}
            {formatRWF(pending.reduce((a, b) => a + b.estimate, 0))} are awaiting your decision.
          </p>
          <Btn size="sm" onClick={() => navigate('procurement')}>
            Review now <ArrowRight aria-hidden />
          </Btn>
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-3">
        <CashflowCard data={data} />
        <SourcesCard data={data} />
        <RecentTransactions data={data} />
        <BudgetAlerts data={data} />
        {(role.id === 'treasurer' || role.id === 'leader' || role.id === 'minisports') && (
          <div className="xl:col-start-3">
            <GovReportStatus data={data} />
          </div>
        )}
      </div>
      <NewTransactionModal open={txOpen} onClose={() => setTxOpen(false)} />
    </>
  )
}

function RequesterDashboard() {
  const { data, role, navigate } = useApp()
  const [open, setOpen] = useState(false)
  const list = data.procurement.filter((p, i) => p.requester === role.user || i % 2 === 0)
  const available = data.budgetLines.map((l) => ({ ...l, remaining: l.budget - l.actual - l.committed }))

  return (
    <>
      <PageHeader
        eyebrow={`${data.federation.short} · Requester`}
        title={`Welcome, ${role.user.split(' ')[0]}`}
        description="Raise procurement requests against approved budget lines and follow their approval status."
        actions={
          <Btn onClick={() => setOpen(true)}>
            <FilePlus2 aria-hidden /> New procurement request
          </Btn>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My open requests" value={String(list.filter((p) => p.status !== 'Approved' && p.status !== 'Rejected').length)} tone="gold" />
        <StatCard label="Approved" value={String(list.filter((p) => p.status === 'Approved').length)} tone="success" />
        <StatCard label="Value requested" value={formatRWF(list.reduce((a, b) => a + b.estimate, 0))} />
        <StatCard
          label="Budget still available"
          value={formatRWF(Math.max(0, available.reduce((a, b) => a + Math.max(0, b.remaining), 0)))}
          hint="After actuals and commitments"
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="My requests"
            action={
              <Btn variant="ghost" size="sm" onClick={() => navigate('procurement')}>
                All procurement <ArrowRight aria-hidden />
              </Btn>
            }
          />
          <RequestTable items={list} />
        </Card>
        <Card>
          <CardHeader title="Available budget by line" description="Request only within remaining balance" />
          <ul className="flex flex-col gap-4 p-5">
            {available.map((l) => (
              <li key={l.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span>{l.category}</span>
                  <span className={`font-mono text-xs tabular ${l.remaining < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {formatCompact(l.remaining)}
                  </span>
                </div>
                <Progress value={pct(l.actual + l.committed, l.budget)} tone={l.remaining < 0 ? 'danger' : 'navy'} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <NewRequestModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}

function RequestTable({ items, actions }: { items: ProcurementRequest[]; actions?: (p: ProcurementRequest) => React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-muted/50">
          <tr>
            <th className={th}>Reference</th>
            <th className={th}>Request</th>
            <th className={th}>Status</th>
            <th className={`${th} text-right`}>Estimate</th>
            {actions && <th className={`${th} text-right`}>Decision</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((p) => (
            <tr key={p.id}>
              <td className={`${td} whitespace-nowrap font-mono text-xs`}>{p.id}</td>
              <td className={td}>
                <div className="flex flex-col">
                  <span className="font-medium">{p.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {p.requester} · {formatDate(p.dateRequested)}
                  </span>
                </div>
              </td>
              <td className={td}>
                <Badge tone={statusTone(p.status)}>{p.status}</Badge>
              </td>
              <td className={tdNum}>{formatRWF(p.estimate)}</td>
              {actions && <td className={`${td} text-right`}>{actions(p)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ApproverDashboard() {
  const { data, decideProcurement, navigate } = useApp()
  const queue = data.procurement.filter((p) => p.status === 'Pending Approval' || p.status === 'Under Evaluation')
  const approved = data.procurement.filter((p) => p.status === 'Approved')

  return (
    <>
      <PageHeader
        eyebrow={`${data.federation.short} · Approver`}
        title="Approval queue"
        description="Requests require three compliant quotations before approval. Decisions are logged to the audit trail."
        actions={
          <Btn variant="outline" onClick={() => navigate('procurement')}>
            Compare quotations <ArrowRight aria-hidden />
          </Btn>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Awaiting decision" value={String(queue.length)} tone="gold" />
        <StatCard label="Value in queue" value={formatRWF(queue.reduce((a, b) => a + b.estimate, 0))} />
        <StatCard label="Approved this year" value={String(approved.length)} tone="success" hint={formatRWF(approved.reduce((a, b) => a + b.estimate, 0))} />
        <StatCard label="Budget remaining" value={formatRWF(data.annualBudget - data.totalExpenses)} />
      </div>
      <Card>
        <CardHeader title="Pending requests" description={`${queue.length} items`} />
        {queue.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">All requests have been decided.</p>
        ) : (
          <RequestTable
            items={queue}
            actions={(p) => (
              <div className="flex justify-end gap-2">
                <Btn size="sm" variant="danger" onClick={() => decideProcurement(p, 'Rejected')} aria-label={`Reject ${p.id}`}>
                  <X aria-hidden /> Reject
                </Btn>
                <Btn size="sm" onClick={() => decideProcurement(p, 'Approved')} aria-label={`Approve ${p.id}`}>
                  <Check aria-hidden /> Approve
                </Btn>
              </div>
            )}
          />
        )}
      </Card>
      <div className="grid gap-6 xl:grid-cols-3">
        <CashflowCard data={data} />
        <BudgetAlerts data={data} />
      </div>
    </>
  )
}

function ClubDashboard() {
  const { data } = useApp()
  const [open, setOpen] = useState(false)
  const club = data.membership[2]
  const due = clubDue(club)
  const outstanding = Math.max(0, due - club.paid)
  const status = clubStatus(club)

  return (
    <>
      <PageHeader
        eyebrow={`${data.federation.short} · Club Administrator`}
        title={club.club}
        description={`${club.division} · Affiliated to ${data.federation.name}`}
        actions={
          outstanding > 0 && (
            <Btn variant="gold" onClick={() => setOpen(true)}>
              <CreditCard aria-hidden /> Pay outstanding fees
            </Btn>
          )
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total due 2026" value={formatRWF(due)} />
        <StatCard label="Paid" value={formatRWF(club.paid)} tone="success" />
        <StatCard label="Outstanding" value={formatRWF(outstanding)} tone={outstanding > 0 ? 'danger' : 'success'} />
        <StatCard label="Licensed players" value={String(club.players)} hint="Season 2026/27" />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Fee breakdown" action={<Badge tone={statusTone(status)}>{status}</Badge>} />
          <table className="w-full">
            <tbody className="divide-y divide-border">
              <tr>
                <td className={td}>Annual club affiliation fee — {club.division}</td>
                <td className={tdNum}>{formatRWF(club.affiliationFee)}</td>
              </tr>
              <tr>
                <td className={td}>Player licence fees ({club.players} players)</td>
                <td className={tdNum}>{formatRWF(club.licenseFees)}</td>
              </tr>
              <tr>
                <td className={td}>Less: payments received</td>
                <td className={`${tdNum} text-success`}>−{formatRWF(club.paid)}</td>
              </tr>
              <tr className="bg-muted/50">
                <td className={`${td} font-semibold`}>Balance due</td>
                <td className={`${tdNum} font-semibold`}>{formatRWF(outstanding)}</td>
              </tr>
            </tbody>
          </table>
          <div className="px-5 py-4">
            <Progress value={pct(club.paid, due)} tone={status === 'Paid' ? 'success' : 'gold'} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Payment information" />
          <dl className="flex flex-col gap-3 p-5 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Last payment</dt>
              <dd>{club.lastPayment ? formatDate(club.lastPayment) : 'None recorded'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Bank</dt>
              <dd>Bank of Kigali</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Account</dt>
              <dd className="font-mono text-xs">00040-0695781-29</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Mobile money</dt>
              <dd className="font-mono text-xs">MoMo Pay *182*8*1#</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Payment reference</dt>
              <dd className="font-mono text-xs">{club.id}</dd>
            </div>
          </dl>
        </Card>
      </div>
      <PayFeesModal open={open} onClose={() => setOpen(false)} club={club} />
    </>
  )
}

function AuditorDashboard() {
  const { data, navigate, overrides } = useApp()
  const high = data.audit.filter((a) => a.severity === 'High')
  const warnings = data.audit.filter((a) => a.severity === 'Warning')
  const nonCompliant = data.procurement.flatMap((p) => p.quotations.filter((q) => !q.compliant).map((q) => ({ p, q })))
  const overspent = data.budgetLines.filter((l) => l.actual > l.budget)
  const flaggedCount = Object.values(overrides.flagged).filter(Boolean).length

  return (
    <>
      <PageHeader
        eyebrow={`${data.federation.short} · Auditor (read-only)`}
        title="Audit & compliance overview"
        description="Exceptions detected across the ledger, procurement and budget controls."
        actions={
          <Btn onClick={() => navigate('audit')}>
            Open audit trail <ArrowRight aria-hidden />
          </Btn>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Compliance score" value={`${data.complianceScore}/100`} tone={data.complianceScore > 85 ? 'success' : 'gold'} />
        <StatCard label="High-severity events" value={String(high.length)} tone="danger" hint="Last 30 days" />
        <StatCard label="Warnings" value={String(warnings.length)} tone="gold" />
        <StatCard label="Items flagged by you" value={String(flaggedCount)} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Non-compliant quotations" description="Vendors failing documentation requirements" />
          {nonCompliant.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No exceptions found.</p>
          ) : (
            <ul className="divide-y divide-border">
              {nonCompliant.map(({ p, q }) => (
                <li key={p.id + q.vendor} className="flex flex-col gap-0.5 px-5 py-3">
                  <span className="text-sm font-medium">{q.vendor}</span>
                  <span className="text-xs text-muted-foreground">
                    {p.id} · {q.note}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title="Budget overruns" description="Lines where actual spending exceeds the approved budget" />
          {overspent.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No budget lines over 100%.</p>
          ) : (
            <ul className="divide-y divide-border">
              {overspent.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <span className="text-sm">{l.category}</span>
                  <span className="font-mono text-sm text-destructive tabular">+{formatRWF(l.actual - l.budget)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Latest high-risk events" />
          <ul className="divide-y divide-border">
            {[...high, ...warnings].slice(0, 6).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{a.action}</span>
                  <span className="text-xs text-muted-foreground">
                    {a.user} · {a.entity} · {a.details}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-muted-foreground">{a.timestamp}</span>
                  <Badge tone={statusTone(a.severity)}>{a.severity}</Badge>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}
