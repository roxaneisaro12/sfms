'use client'

import { useEffect, useId, useRef } from 'react'
import { FileSpreadsheet, FileText, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from './app-state'

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn('rounded-lg border border-border bg-card text-card-foreground', className)}>{children}</section>
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {description && <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({
  label,
  value,
  hint,
  tone = 'default',
  icon,
}: {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'gold' | 'success' | 'danger'
  icon?: React.ReactNode
}) {
  return (
    <div className="relative flex flex-col gap-2 overflow-hidden rounded-lg border border-border bg-card p-5">
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-0.5',
          tone === 'gold' && 'bg-gold',
          tone === 'success' && 'bg-success',
          tone === 'danger' && 'bg-destructive',
          tone === 'default' && 'bg-primary',
        )}
        aria-hidden
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <span className="font-mono text-2xl font-medium tracking-tight text-foreground tabular">{value}</span>
      {hint && <span className="text-xs leading-relaxed text-muted-foreground">{hint}</span>}
    </div>
  )
}

const toneClasses = {
  neutral: 'bg-muted text-muted-foreground',
  navy: 'bg-primary/10 text-primary',
  gold: 'bg-accent text-accent-foreground',
  success: 'bg-success/12 text-success',
  danger: 'bg-destructive/10 text-destructive',
}

export type Tone = keyof typeof toneClasses

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium', toneClasses[tone])}>
      {children}
    </span>
  )
}

export function statusTone(status: string): Tone {
  switch (status) {
    case 'Approved':
    case 'Reconciled':
    case 'Paid':
    case 'Income':
      return 'success'
    case 'Rejected':
    case 'Overdue':
    case 'Due':
    case 'High':
      return 'danger'
    case 'Pending Approval':
    case 'Pending':
    case 'Partial':
    case 'Submitted':
    case 'Under Review':
    case 'Warning':
      return 'gold'
    case 'Under Evaluation':
    case 'Posted':
      return 'navy'
    default:
      return 'neutral'
  }
}

export function Btn({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'gold' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
}) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
        size === 'md' ? 'h-9 px-4 text-sm' : 'h-8 px-3 text-xs',
        variant === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary/90',
        variant === 'gold' && 'bg-gold text-gold-foreground hover:bg-gold/90',
        variant === 'outline' && 'border border-border bg-card text-foreground hover:bg-muted',
        variant === 'ghost' && 'text-foreground hover:bg-muted',
        variant === 'danger' && 'bg-destructive/10 text-destructive hover:bg-destructive/20',
        className,
      )}
      {...props}
    />
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string
  title: string
  description?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-col gap-1">
        {eyebrow && <span className="text-xs font-semibold uppercase tracking-widest text-accent-foreground">{eyebrow}</span>}
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

function toCSV(rows: Record<string, string | number | boolean | null>[]) {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [headers.map(esc).join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n')
}

export function ExportButtons({
  filename,
  rows,
}: {
  filename: string
  rows: Record<string, string | number | boolean | null>[]
}) {
  const { role, notify, logAudit, data } = useApp()
  if (!role.permissions.export) return null
  const base = `${data.federation.short}_${filename}_2026`

  const exportExcel = () => {
    const blob = new Blob([toCSV(rows)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${base}.csv`
    a.click()
    URL.revokeObjectURL(url)
    logAudit('Exported report (Excel)', 'Reports', `${base}.csv`)
    notify('Excel export downloaded', `${base}.csv — ${rows.length} rows`)
  }

  const exportPdf = () => {
    logAudit('Exported report (PDF)', 'Reports', `${base}.pdf`)
    notify('PDF report generated (sample)', `${base}.pdf — signed with federation letterhead`)
  }

  return (
    <>
      <Btn variant="outline" onClick={exportPdf}>
        <FileText aria-hidden /> PDF
      </Btn>
      <Btn variant="outline" onClick={exportExcel}>
        <FileSpreadsheet aria-hidden /> Excel
      </Btn>
    </>
  )
}

export function Field({ label, children }: { label: string; children: (id: string) => React.ReactNode }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      {children(id)}
    </div>
  )
}

export const inputClass =
  'h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring'

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-full max-w-lg rounded-lg border border-border bg-card p-0 text-card-foreground backdrop:bg-primary/40"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        <button type="button" onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-muted" aria-label="Close dialog">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}

export function Progress({ value, tone = 'navy' }: { value: number; tone?: 'navy' | 'gold' | 'danger' | 'success' }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={cn(
          'h-full rounded-full',
          tone === 'navy' && 'bg-primary',
          tone === 'gold' && 'bg-gold',
          tone === 'danger' && 'bg-destructive',
          tone === 'success' && 'bg-success',
        )}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export const th = 'px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground whitespace-nowrap'
export const td = 'px-4 py-3 text-sm text-foreground'
export const tdNum = 'px-4 py-3 text-right font-mono text-sm text-foreground tabular whitespace-nowrap'

export function ReadOnlyNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-dashed border-border bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">{children}</p>
  )
}
