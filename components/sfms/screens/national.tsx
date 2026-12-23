'use client'

import { ArrowRight } from 'lucide-react'
import { federations, formatCompact, formatRWF, pct } from '@/lib/sfms/data'
import { useApp } from '../app-state'
import { BudgetActualChart, PercentBarChart } from '../charts'
import { Badge, Card, CardHeader, ExportButtons, PageHeader, Progress, StatCard, td, tdNum, th } from '../ui'

export function NationalScreen() {
  const { getMergedData, setFederation, navigate, notify } = useApp()
  const all = federations.map((f) => getMergedData(f.id))

  const totalBudget = all.reduce((a, d) => a + d.annualBudget, 0)
  const totalSpent = all.reduce((a, d) => a + d.totalExpenses, 0)
  const govAllocated = all.reduce((a, d) => a + d.govAllocated, 0)
  const govReceived = all.reduce((a, d) => a + d.govReceived, 0)
  const govSpent = all.reduce((a, d) => a + d.govSpent, 0)
  const reportsDue = all.reduce((a, d) => a + d.govTranches.filter((t) => t.reportStatus === 'Due').length, 0)

  return (
    <>
      <PageHeader
        eyebrow="MINISPORTS · National oversight"
        title="National federation dashboard"
        description="Consolidated view of all affiliated federations for Budget Year 2026. Select a federation to drill into its books."
        actions={
          <ExportButtons
            filename="National_Consolidated"
            rows={all.map((d) => ({
              Federation: d.federation.name,
              Budget_RWF: d.annualBudget,
              Spent_RWF: d.totalExpenses,
              Execution_pct: Number(pct(d.totalExpenses, d.annualBudget).toFixed(1)),
              Gov_Allocated_RWF: d.govAllocated,
              Gov_Received_RWF: d.govReceived,
              Gov_Spent_RWF: d.govSpent,
              Compliance_score: d.complianceScore,
            }))}
          />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Combined budgets" value={formatRWF(totalBudget)} hint={`${all.length} federations`} />
        <StatCard label="Combined spend" value={formatRWF(totalSpent)} hint={`${pct(totalSpent, totalBudget).toFixed(1)}% executed`} />
        <StatCard label="Gov funds disbursed" value={formatRWF(govReceived)} hint={`of ${formatRWF(govAllocated)} allocated`} tone="gold" />
        <StatCard label="Reports outstanding" value={String(reportsDue)} hint="Utilisation reports not yet submitted" tone={reportsDue ? 'danger' : 'success'} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Budget vs actual by federation" />
          <div className="p-4">
            <BudgetActualChart
              layout="horizontal"
              data={all.map((d) => ({ name: d.federation.short, budget: d.annualBudget, actual: d.totalExpenses }))}
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Government fund utilisation rate" description={`National average ${pct(govSpent, govReceived).toFixed(1)}% of funds received`} />
          <div className="p-4">
            <PercentBarChart height={320} data={all.map((d) => ({ name: d.federation.short, value: pct(d.govSpent, d.govReceived) }))} />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Federation scorecard" description="Click a federation to open its dashboard" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className={th}>Federation</th>
                <th className={`${th} text-right`}>Budget</th>
                <th className={`${th} w-44`}>Execution</th>
                <th className={`${th} text-right`}>Cash balance</th>
                <th className={`${th} text-right`}>Gov received</th>
                <th className={th}>Reports</th>
                <th className={th}>Compliance</th>
                <th className={th}>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {all.map((d) => {
                const e = pct(d.totalExpenses, d.annualBudget)
                const due = d.govTranches.filter((t) => t.reportStatus === 'Due').length
                return (
                  <tr key={d.federation.id} className="hover:bg-muted/40">
                    <td className={td}>
                      <div className="flex flex-col">
                        <span className="font-medium">{d.federation.short}</span>
                        <span className="text-xs text-muted-foreground">{d.federation.name}</span>
                      </div>
                    </td>
                    <td className={tdNum}>{formatCompact(d.annualBudget)}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <Progress value={e} tone={e > 100 ? 'danger' : 'navy'} />
                        <span className="w-12 text-right font-mono text-xs tabular">{e.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className={tdNum}>{formatRWF(d.cashBalance)}</td>
                    <td className={tdNum}>{formatCompact(d.govReceived)}</td>
                    <td className={td}>{due ? <Badge tone="danger">{due} due</Badge> : <Badge tone="success">Up to date</Badge>}</td>
                    <td className={td}>
                      <Badge tone={d.complianceScore >= 85 ? 'success' : d.complianceScore >= 75 ? 'gold' : 'danger'}>{d.complianceScore}/100</Badge>
                    </td>
                    <td className={`${td} text-right`}>
                      <button
                        type="button"
                        onClick={() => {
                          setFederation(d.federation.id)
                          navigate('dashboard')
                          notify(`Viewing ${d.federation.short}`, d.federation.name)
                        }}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-sm font-medium text-primary hover:bg-muted"
                        aria-label={`Open ${d.federation.name} dashboard`}
                      >
                        Open <ArrowRight className="size-4" aria-hidden />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
