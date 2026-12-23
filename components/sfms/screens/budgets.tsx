'use client'

import { useState } from 'react'
import { BadgeCheck, PencilLine } from 'lucide-react'
import { formatRWF, pct } from '@/lib/sfms/data'
import { useApp } from '../app-state'
import { BudgetActualChart } from '../charts'
import { Badge, Btn, Card, CardHeader, ExportButtons, PageHeader, Progress, StatCard, inputClass, td, tdNum, th } from '../ui'

export function BudgetsScreen() {
  const { data, role, overrides, approveBudget, notify, logAudit } = useApp()
  const [filter, setFilter] = useState<'all' | 'over' | 'under'>('all')
  const approved = overrides.budgetApproved[data.federation.id]

  const lines = data.budgetLines.filter((l) =>
    filter === 'all' ? true : filter === 'over' ? l.actual > l.budget : l.actual <= l.budget,
  )
  const totalCommitted = data.budgetLines.reduce((a, b) => a + b.committed, 0)
  const variance = data.annualBudget - data.totalExpenses

  return (
    <>
      <PageHeader
        eyebrow={data.federation.short}
        title="Annual budget & budget-versus-actual"
        description="Approved Budget Year 2026 compared with posted expenditure and open commitments."
        actions={
          <>
            <ExportButtons
              filename="Budget_vs_Actual"
              rows={data.budgetLines.map((l) => ({
                Budget_Line: l.category,
                Approved_RWF: l.budget,
                Actual_RWF: l.actual,
                Committed_RWF: l.committed,
                Variance_RWF: l.budget - l.actual,
                Utilisation_pct: Number(pct(l.actual, l.budget).toFixed(1)),
              }))}
            />
            {role.permissions.editBudget && (
              <Btn
                variant="outline"
                onClick={() => {
                  logAudit('Proposed budget revision', 'Budget', 'Mid-year reallocation draft')
                  notify('Budget revision draft created', 'Sent to the Federation Leader for approval')
                }}
              >
                <PencilLine aria-hidden /> Propose revision
              </Btn>
            )}
            {role.permissions.approveBudget && (
              <Btn variant={approved ? 'outline' : 'gold'} disabled={approved} onClick={approveBudget}>
                <BadgeCheck aria-hidden /> {approved ? 'Budget approved' : 'Approve budget'}
              </Btn>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Approved budget" value={formatRWF(data.annualBudget)} hint={approved ? 'Approved by Federation Leader' : 'Approved by General Assembly'} />
        <StatCard label="Actual spend" value={formatRWF(data.totalExpenses)} hint={`${pct(data.totalExpenses, data.annualBudget).toFixed(1)}% executed`} />
        <StatCard label="Commitments" value={formatRWF(totalCommitted)} hint="Approved POs not yet paid" tone="gold" />
        <StatCard label="Variance" value={formatRWF(variance)} hint={variance < 0 ? 'Over budget' : 'Under budget'} tone={variance < 0 ? 'danger' : 'success'} />
      </div>

      <Card>
        <CardHeader title="Budget vs actual by line" description="Approved allocation compared with posted expenditure" />
        <div className="p-4">
          <BudgetActualChart data={data.budgetLines.map((l) => ({ name: l.category, budget: l.budget, actual: l.actual }))} />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Budget lines"
          action={
            <select aria-label="Filter budget lines" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className={`${inputClass} w-auto`}>
              <option value="all">All lines</option>
              <option value="over">Over budget</option>
              <option value="under">Within budget</option>
            </select>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className={th}>Budget line</th>
                <th className={`${th} text-right`}>Approved</th>
                <th className={`${th} text-right`}>Actual</th>
                <th className={`${th} text-right`}>Committed</th>
                <th className={`${th} text-right`}>Variance</th>
                <th className={`${th} w-48`}>Utilisation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lines.map((l) => {
                const u = pct(l.actual, l.budget)
                const v = l.budget - l.actual
                return (
                  <tr key={l.id}>
                    <td className={`${td} font-medium`}>{l.category}</td>
                    <td className={tdNum}>{formatRWF(l.budget)}</td>
                    <td className={tdNum}>{formatRWF(l.actual)}</td>
                    <td className={`${tdNum} text-muted-foreground`}>{formatRWF(l.committed)}</td>
                    <td className={`${tdNum} ${v < 0 ? 'text-destructive' : 'text-success'}`}>{formatRWF(v)}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <Progress value={u} tone={u > 100 ? 'danger' : u > 90 ? 'gold' : 'navy'} />
                        <span className="w-12 text-right font-mono text-xs tabular">{u.toFixed(0)}%</span>
                        {u > 100 && <Badge tone="danger">Over</Badge>}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="bg-muted/50">
              <tr>
                <td className={`${td} font-semibold`}>Total</td>
                <td className={`${tdNum} font-semibold`}>{formatRWF(data.annualBudget)}</td>
                <td className={`${tdNum} font-semibold`}>{formatRWF(data.totalExpenses)}</td>
                <td className={`${tdNum} font-semibold`}>{formatRWF(totalCommitted)}</td>
                <td className={`${tdNum} font-semibold ${variance < 0 ? 'text-destructive' : 'text-success'}`}>{formatRWF(variance)}</td>
                <td className={td} />
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </>
  )
}
