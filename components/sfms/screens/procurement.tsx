'use client'

import { useState } from 'react'
import { Check, CircleAlert, FilePlus2, Star, X } from 'lucide-react'
import { BUDGET_CATEGORIES, type ProcurementStatus, formatDate, formatRWF } from '@/lib/sfms/data'
import { cn } from '@/lib/utils'
import { useApp } from '../app-state'
import { Badge, Btn, Card, CardHeader, ExportButtons, Field, Modal, PageHeader, ReadOnlyNotice, StatCard, inputClass, statusTone, td, tdNum, th } from '../ui'

const STATUSES: ProcurementStatus[] = ['Pending Approval', 'Under Evaluation', 'Approved', 'Rejected']

export function ProcurementScreen() {
  const { data, role, decideProcurement } = useApp()
  const [status, setStatus] = useState<'all' | ProcurementStatus>('all')
  const [selectedId, setSelectedId] = useState(data.procurement[0]?.id)
  const [open, setOpen] = useState(false)

  const list = data.procurement.filter((p) => status === 'all' || p.status === status)
  const selected = data.procurement.find((p) => p.id === selectedId) ?? list[0]
  const compliant = selected?.quotations.filter((q) => q.compliant) ?? []
  const recommended = compliant.length ? compliant.reduce((a, b) => (b.amount < a.amount ? b : a)) : null
  const maxQuote = selected ? Math.max(...selected.quotations.map((q) => q.amount)) : 1
  const canDecide = role.permissions.approve && selected && (selected.status === 'Pending Approval' || selected.status === 'Under Evaluation')

  return (
    <>
      <PageHeader
        eyebrow={data.federation.short}
        title="Procurement & quotation comparison"
        description="Every purchase above RWF 2,000,000 requires three quotations and documented evaluation, in line with RPPA guidelines."
        actions={
          <>
            <ExportButtons
              filename="Procurement_Register"
              rows={data.procurement.flatMap((p) =>
                p.quotations.map((q) => ({
                  Reference: p.id,
                  Request: p.title,
                  Status: p.status,
                  Vendor: q.vendor,
                  Quote_RWF: q.amount,
                  Delivery_days: q.deliveryDays,
                  Compliant: q.compliant ? 'Yes' : 'No',
                })),
              )}
            />
            {role.permissions.createRequest && (
              <Btn onClick={() => setOpen(true)}>
                <FilePlus2 aria-hidden /> New request
              </Btn>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATUSES.map((s) => {
          const items = data.procurement.filter((p) => p.status === s)
          return (
            <StatCard
              key={s}
              label={s}
              value={String(items.length)}
              hint={formatRWF(items.reduce((a, b) => a + b.estimate, 0))}
              tone={s === 'Approved' ? 'success' : s === 'Rejected' ? 'danger' : s === 'Pending Approval' ? 'gold' : 'default'}
            />
          )
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Requests"
            action={
              <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={`${inputClass} w-auto`}>
                <option value="all">All statuses</option>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            }
          />
          <ul className="divide-y divide-border">
            {list.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  aria-pressed={selected?.id === p.id}
                  className={cn(
                    'flex w-full flex-col gap-1.5 px-5 py-3 text-left transition-colors hover:bg-muted/60',
                    selected?.id === p.id && 'bg-muted shadow-[inset_3px_0_0_var(--gold)]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{p.id}</span>
                    <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                  </div>
                  <span className="text-sm font-medium">{p.title}</span>
                  <span className="font-mono text-xs tabular text-muted-foreground">{formatRWF(p.estimate)}</span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="p-6 text-sm text-muted-foreground">No requests with this status.</li>}
          </ul>
        </Card>

        {selected && (
          <Card className="xl:col-span-3">
            <CardHeader
              title={selected.title}
              description={`${selected.id} · ${selected.budgetLine} · Requested by ${selected.requester} on ${formatDate(selected.dateRequested)}`}
              action={<Badge tone={statusTone(selected.status)}>{selected.status}</Badge>}
            />
            <div className="flex flex-col gap-5 p-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Estimated cost</span>
                  <span className="font-mono text-sm tabular">{formatRWF(selected.estimate)}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Recommended vendor</span>
                  <span className="text-sm font-medium">{recommended?.vendor ?? '—'}</span>
                </div>
                <div className="flex flex-col gap-1">
  <span className="text-xs text-muted-foreground">
  {recommended && recommended.amount > selected.estimate ? 'Over estimate by' : 'Saving vs estimate'}
  </span>
  <span className={cn('font-mono text-sm tabular', recommended && recommended.amount <= selected.estimate ? 'text-success' : 'text-destructive')}>
  {recommended ? formatRWF(Math.abs(selected.estimate - recommended.amount)) : '—'}
  </span>
                </div>
              </div>

              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className={th}>Vendor</th>
                      <th className={`${th} text-right`}>Quotation</th>
                      <th className={`${th} text-right`}>Delivery</th>
                      <th className={th}>Compliance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {selected.quotations.map((q) => {
                      const isRec = recommended?.vendor === q.vendor
                      return (
                        <tr key={q.vendor} className={isRec ? 'bg-accent/50' : undefined}>
                          <td className={td}>
                            <div className="flex min-w-48 flex-col gap-1">
                              <span className="flex items-center gap-1.5 font-medium">
                                {isRec && <Star className="size-3.5 fill-gold text-gold" aria-label="Recommended" />}
                                {q.vendor}
                              </span>
                              <div className="h-1 w-full rounded-full bg-muted">
                                <div className={cn('h-full rounded-full', isRec ? 'bg-gold' : 'bg-chart-3')} style={{ width: `${(q.amount / maxQuote) * 100}%` }} />
                              </div>
                              <span className="text-xs text-muted-foreground">{q.note}</span>
                            </div>
                          </td>
                          <td className={tdNum}>{formatRWF(q.amount)}</td>
                          <td className={tdNum}>{q.deliveryDays} days</td>
                          <td className={td}>
                            {q.compliant ? (
                              <Badge tone="success">Compliant</Badge>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                                <CircleAlert className="size-3.5" aria-hidden /> Non-compliant
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                Evaluation basis: lowest evaluated compliant bid. Quotations missing RRA tax clearance or RDB registration are excluded.
              </p>

              {canDecide ? (
                <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                  <Btn variant="danger" onClick={() => decideProcurement(selected, 'Rejected')}>
                    <X aria-hidden /> Reject request
                  </Btn>
                  <Btn onClick={() => decideProcurement(selected, 'Approved')}>
                    <Check aria-hidden /> Approve {recommended ? `— ${recommended.vendor}` : ''}
                  </Btn>
                </div>
              ) : (
                !role.permissions.approve && <ReadOnlyNotice>Approval decisions are reserved for Approvers and the Federation Leader.</ReadOnlyNotice>
              )}
            </div>
          </Card>
        )}
      </div>
      <NewRequestModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export function NewRequestModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createRequest } = useApp()
  const [error, setError] = useState('')

  return (
    <Modal open={open} onClose={onClose} title="New procurement request" description="Your request will be routed to the Approver. Three quotations will be requested from vendors.">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          const fd = new FormData(e.currentTarget)
          const title = String(fd.get('title') ?? '').trim()
          const estimate = Number(fd.get('estimate'))
          if (title.length < 5 || !Number.isFinite(estimate) || estimate <= 0) {
            setError('Provide a clear description and an estimated cost greater than zero.')
            return
          }
          createRequest({ title, estimate: Math.round(estimate), budgetLine: String(fd.get('budgetLine')) })
          setError('')
          e.currentTarget.reset()
          onClose()
        }}
      >
        <Field label="What do you need to procure?">
          {(id) => <input id={id} name="title" className={inputClass} placeholder="e.g. Team jerseys for U-20 national squad" maxLength={120} />}
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Budget line">
            {(id) => (
              <select id={id} name="budgetLine" className={inputClass}>
                {BUDGET_CATEGORIES.map(([c]) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Estimated cost (RWF)">
            {(id) => <input id={id} name="estimate" type="number" min={1} className={`${inputClass} font-mono`} placeholder="5,000,000" />}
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
          <Btn type="submit">Submit request</Btn>
        </div>
      </form>
    </Modal>
  )
}
