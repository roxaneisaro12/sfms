'use client'

import { Send } from 'lucide-react'
import { formatDate, formatRWF, pct } from '@/lib/sfms/data'
import { useApp } from '../app-state'
import { BudgetActualChart } from '../charts'
import { Badge, Btn, Card, CardHeader, ExportButtons, PageHeader, Progress, StatCard, statusTone, td, tdNum, th } from '../ui'

export function GovernmentScreen() {
  const { data, role, submitReport } = useApp()
  const unspent = data.govReceived - data.govSpent

  return (
    <>
      <PageHeader
        eyebrow={`${data.federation.short} · Earmarked funds`}
        title="Government fund utilisation"
        description="MINISPORTS grants are released in quarterly tranches. Each tranche must be accounted for in a utilisation report before the next release."
        actions={
          <ExportButtons
            filename="Gov_Fund_Utilisation"
            rows={data.govUtilization.map((g) => ({
              Purpose: g.purpose,
              Allocated_RWF: g.allocated,
              Spent_RWF: g.spent,
              Balance_RWF: g.allocated - g.spent,
              Utilisation_pct: Number(pct(g.spent, g.allocated).toFixed(1)),
            }))}
          />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Allocated 2026" value={formatRWF(data.govAllocated)} hint="Per MINISPORTS performance contract" />
        <StatCard label="Received" value={formatRWF(data.govReceived)} hint={`${pct(data.govReceived, data.govAllocated).toFixed(0)}% of allocation disbursed`} tone="gold" />
        <StatCard label="Utilised" value={formatRWF(data.govSpent)} hint={`${pct(data.govSpent, data.govReceived).toFixed(1)}% of funds received`} tone="success" />
        <StatCard label="Unspent balance" value={formatRWF(unspent)} hint="Held at BNR government account" />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader title="Utilisation by approved purpose" description="Spending against each earmarked purpose" />
          <div className="p-4">
            <BudgetActualChart
              height={280}
              data={data.govUtilization.map((g) => ({ name: g.purpose, budget: g.allocated, actual: g.spent }))}
            />
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Quarterly tranches & reports" />
          <ul className="divide-y divide-border">
            {data.govTranches.map((t) => (
              <li key={t.quarter} className="flex flex-col gap-2 px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{t.quarter} 2026</span>
  {t.reportStatus === 'Due' && t.received === 0 ? (
  <Badge tone="neutral">Awaiting tranche</Badge>
  ) : t.reportStatus === 'Due' && role.permissions.submitReport ? (
  <Btn size="sm" variant="gold" onClick={() => submitReport(t.quarter)}>
  <Send aria-hidden /> Submit report
  </Btn>
  ) : (
                    <Badge tone={statusTone(t.reportStatus)}>{t.reportStatus}</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    {t.dateReceived ? `Received ${formatDate(t.dateReceived)}` : 'Not yet received'} · Report due {formatDate(t.reportDue)}
                  </span>
                  <span className="font-mono tabular">
                    {formatRWF(t.received)} / {formatRWF(t.allocated)}
                  </span>
                </div>
                <Progress value={pct(t.received, t.allocated)} tone={t.received >= t.allocated ? 'success' : 'gold'} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="Utilisation detail" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className={th}>Purpose</th>
                <th className={`${th} text-right`}>Allocated</th>
                <th className={`${th} text-right`}>Spent</th>
                <th className={`${th} text-right`}>Balance</th>
                <th className={`${th} w-48`}>Utilisation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.govUtilization.map((g) => {
                const u = pct(g.spent, g.allocated)
                return (
                  <tr key={g.purpose}>
                    <td className={`${td} font-medium`}>{g.purpose}</td>
                    <td className={tdNum}>{formatRWF(g.allocated)}</td>
                    <td className={tdNum}>{formatRWF(g.spent)}</td>
                    <td className={tdNum}>{formatRWF(g.allocated - g.spent)}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <Progress value={u} tone={u > 100 ? 'danger' : 'navy'} />
                        <span className="w-12 text-right font-mono text-xs tabular">{u.toFixed(0)}%</span>
                      </div>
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
