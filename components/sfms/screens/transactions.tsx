'use client'

import { useMemo, useState } from 'react'
import { Flag, Plus, Search } from 'lucide-react'
import { BUDGET_CATEGORIES, type TxType, formatDate, formatRWF } from '@/lib/sfms/data'
import { useApp } from '../app-state'
import { Badge, Btn, Card, ExportButtons, Field, Modal, PageHeader, ReadOnlyNotice, StatCard, inputClass, statusTone, td, tdNum, th } from '../ui'
import { cn } from '@/lib/utils'

const INCOME_CATEGORIES = ['MINISPORTS Grant', 'Sponsorship', 'International Federation', 'Gate & Event Revenue', 'Membership Fees']
const ACCOUNTS = ['Bank of Kigali — Operations', 'BNR — Government Funds', 'Petty Cash']

export function TransactionsScreen() {
  const { data, role, overrides, flagEntry } = useApp()
  const [view, setView] = useState<'transactions' | 'ledger'>('transactions')
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [account, setAccount] = useState('all')
  const [open, setOpen] = useState(false)

  const filtered = useMemo(
    () =>
      data.transactions.filter(
        (t) =>
          (type === 'all' || t.type === type) &&
          (status === 'all' || t.status === status) &&
          (account === 'all' || t.account === account) &&
          (q === '' || `${t.id} ${t.description} ${t.category}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [data.transactions, type, status, account, q],
  )

  const ledger = useMemo(() => {
    const chronological = [...filtered].reverse()
    let bal = data.cashBalance - data.transactions.reduce((a, t) => a + (t.type === 'Income' ? t.amount : -t.amount), 0)
    const rows = chronological.map((t) => {
      bal += t.type === 'Income' ? t.amount : -t.amount
      return { ...t, balance: bal }
    })
    return rows.reverse()
  }, [filtered, data.cashBalance, data.transactions])

  const income = filtered.filter((t) => t.type === 'Income').reduce((a, b) => a + b.amount, 0)
  const expense = filtered.filter((t) => t.type === 'Expense').reduce((a, b) => a + b.amount, 0)

  return (
    <>
      <PageHeader
        eyebrow={data.federation.short}
        title="Transactions & general ledger"
        description="All receipts and payments, double-entry posted to the federation's chart of accounts."
        actions={
          <>
            <ExportButtons
              filename="Ledger"
              rows={ledger.map((t) => ({
                Reference: t.id,
                Date: t.date,
                Description: t.description,
                Category: t.category,
                Account: t.account,
                Debit_RWF: t.type === 'Expense' ? t.amount : 0,
                Credit_RWF: t.type === 'Income' ? t.amount : 0,
                Balance_RWF: t.balance,
                Status: t.status,
              }))}
            />
            {role.permissions.recordTransaction && (
              <Btn onClick={() => setOpen(true)}>
                <Plus aria-hidden /> Record transaction
              </Btn>
            )}
          </>
        }
      />
      {!role.permissions.recordTransaction && <ReadOnlyNotice>You have read-only access to the ledger as {role.label}.</ReadOnlyNotice>}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Receipts (filtered)" value={formatRWF(income)} tone="success" />
        <StatCard label="Payments (filtered)" value={formatRWF(expense)} tone="danger" />
        <StatCard label="Net movement" value={formatRWF(income - expense)} tone="gold" />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center">
          <div role="tablist" aria-label="View" className="flex rounded-md bg-muted p-1">
            {(['transactions', 'ledger'] as const).map((v) => (
              <button
                key={v}
                role="tab"
                type="button"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={cn(
                  'rounded px-3 py-1.5 text-sm font-medium capitalize',
                  view === v ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {v === 'ledger' ? 'General ledger' : 'Transactions'}
              </button>
            ))}
          </div>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              aria-label="Search transactions"
              placeholder="Search reference, description or category"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className={`${inputClass} w-auto`}>
              <option value="all">All types</option>
              <option>Income</option>
              <option>Expense</option>
            </select>
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} w-auto`}>
              <option value="all">All statuses</option>
              <option>Pending</option>
              <option>Posted</option>
              <option>Reconciled</option>
            </select>
            <select aria-label="Account" value={account} onChange={(e) => setAccount(e.target.value)} className={`${inputClass} w-auto`}>
              <option value="all">All accounts</option>
              {ACCOUNTS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {view === 'transactions' ? (
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className={th}>Reference</th>
                  <th className={th}>Date</th>
                  <th className={th}>Description</th>
                  <th className={th}>Account</th>
                  <th className={th}>Recorded by</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Amount</th>
                  {role.permissions.flag && <th className={th}>
                    <span className="sr-only">Flag</span>
                  </th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((t) => (
                  <tr key={t.id} className={overrides.flagged[t.id] ? 'bg-accent/50' : undefined}>
                    <td className={`${td} whitespace-nowrap font-mono text-xs`}>{t.id}</td>
                    <td className={`${td} whitespace-nowrap text-muted-foreground`}>{formatDate(t.date)}</td>
                    <td className={td}>
                      <div className="flex min-w-64 flex-col">
                        <span className="font-medium">{t.description}</span>
                        <span className="text-xs text-muted-foreground">{t.category}</span>
                      </div>
                    </td>
                    <td className={`${td} whitespace-nowrap text-xs text-muted-foreground`}>{t.account}</td>
                    <td className={`${td} whitespace-nowrap text-xs`}>{t.recordedBy}</td>
                    <td className={td}>
                      <Badge tone={statusTone(t.status)}>{t.status}</Badge>
                    </td>
                    <td className={`${tdNum} ${t.type === 'Income' ? 'text-success' : ''}`}>
                      {t.type === 'Income' ? '+' : '−'}
                      {formatRWF(t.amount)}
                    </td>
                    {role.permissions.flag && (
                      <td className={td}>
                        <button
                          type="button"
                          onClick={() => flagEntry(t.id, `${t.id} — ${t.description}`)}
                          className={cn('rounded p-1.5 hover:bg-muted', overrides.flagged[t.id] ? 'text-accent-foreground' : 'text-muted-foreground')}
                          aria-label={overrides.flagged[t.id] ? `Unflag ${t.id}` : `Flag ${t.id} for review`}
                          aria-pressed={!!overrides.flagged[t.id]}
                        >
                          <Flag className="size-4" aria-hidden fill={overrides.flagged[t.id] ? 'currentColor' : 'none'} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Reference</th>
                  <th className={th}>Account / narration</th>
                  <th className={`${th} text-right`}>Debit</th>
                  <th className={`${th} text-right`}>Credit</th>
                  <th className={`${th} text-right`}>Running balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ledger.map((t) => (
                  <tr key={t.id}>
                    <td className={`${td} whitespace-nowrap text-muted-foreground`}>{formatDate(t.date)}</td>
                    <td className={`${td} whitespace-nowrap font-mono text-xs`}>{t.id}</td>
                    <td className={td}>
                      <div className="flex min-w-64 flex-col">
                        <span className="font-medium">{t.category}</span>
                        <span className="text-xs text-muted-foreground">{t.description}</span>
                      </div>
                    </td>
                    <td className={tdNum}>{t.type === 'Expense' ? formatRWF(t.amount) : '—'}</td>
                    <td className={`${tdNum} text-success`}>{t.type === 'Income' ? formatRWF(t.amount) : '—'}</td>
                    <td className={`${tdNum} font-medium`}>{formatRWF(t.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {filtered.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No transactions match these filters.</p>}
        </div>
        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
          Showing {filtered.length} of {data.transactions.length} entries
        </p>
      </Card>
      <NewTransactionModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export function NewTransactionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addTransaction } = useApp()
  const [type, setType] = useState<TxType>('Expense')
  const categories = type === 'Income' ? INCOME_CATEGORIES : BUDGET_CATEGORIES.map(([c]) => c)
  const [error, setError] = useState('')

  return (
    <Modal open={open} onClose={onClose} title="Record transaction" description="Entries post to the ledger immediately and are logged in the audit trail.">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          const fd = new FormData(e.currentTarget)
          const amount = Number(fd.get('amount'))
          const description = String(fd.get('description') ?? '').trim()
          if (!description || !Number.isFinite(amount) || amount <= 0) {
            setError('Enter a description and an amount greater than zero.')
            return
          }
          addTransaction({
            type,
            date: String(fd.get('date')),
            category: String(fd.get('category')),
            account: String(fd.get('account')),
            description,
            amount: Math.round(amount),
          })
          setError('')
          e.currentTarget.reset()
          onClose()
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Type">
            {(id) => (
              <select id={id} className={inputClass} value={type} onChange={(e) => setType(e.target.value as TxType)}>
                <option>Expense</option>
                <option>Income</option>
              </select>
            )}
          </Field>
          <Field label="Date">{(id) => <input id={id} name="date" type="date" defaultValue="2026-12-23" className={inputClass} required />}</Field>
        </div>
        <Field label="Category / budget line">
          {(id) => (
            <select id={id} name="category" className={inputClass} key={type}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Description">
          {(id) => <input id={id} name="description" className={inputClass} placeholder="e.g. Referee allowances — Matchday 12" maxLength={140} />}
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Amount (RWF)">
            {(id) => <input id={id} name="amount" type="number" min={1} step={1} className={`${inputClass} font-mono`} placeholder="2,500,000" />}
          </Field>
          <Field label="Account">
            {(id) => (
              <select id={id} name="account" className={inputClass}>
                {ACCOUNTS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            )}
          </Field>
        </div>
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <Btn type="submit">Post to ledger</Btn>
        </div>
      </form>
    </Modal>
  )
}
