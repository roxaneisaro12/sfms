'use client'

import { useMemo, useState } from 'react'
import { Lock, Search } from 'lucide-react'
import { useApp } from '../app-state'
import { Badge, Card, ExportButtons, PageHeader, StatCard, inputClass, statusTone, td, th } from '../ui'

export function AuditScreen() {
  const { data } = useApp()
  const [q, setQ] = useState('')
  const [severity, setSeverity] = useState('all')
  const [entity, setEntity] = useState('all')

  const entities = useMemo(() => Array.from(new Set(data.audit.map((a) => a.entity))).sort(), [data.audit])
  const rows = data.audit.filter(
    (a) =>
      (severity === 'all' || a.severity === severity) &&
      (entity === 'all' || a.entity === entity) &&
      (q === '' || `${a.user} ${a.action} ${a.details} ${a.role}`.toLowerCase().includes(q.toLowerCase())),
  )

  return (
    <>
      <PageHeader
        eyebrow={data.federation.short}
        title="Audit trail"
        description="Immutable, hash-chained record of every action taken in the system. Entries cannot be edited or deleted."
        actions={
          <ExportButtons
            filename="Audit_Trail"
            rows={rows.map((a) => ({
              Timestamp: a.timestamp,
              User: a.user,
              Role: a.role,
              Action: a.action,
              Entity: a.entity,
              Details: a.details,
              IP: a.ip,
              Severity: a.severity,
              Hash: a.hash,
            }))}
          />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Events logged" value={String(data.audit.length)} />
        <StatCard label="High severity" value={String(data.audit.filter((a) => a.severity === 'High').length)} tone="danger" />
        <StatCard label="Warnings" value={String(data.audit.filter((a) => a.severity === 'Warning').length)} tone="gold" />
        <StatCard label="Compliance score" value={`${data.complianceScore}/100`} tone="success" />
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              aria-label="Search audit trail"
              placeholder="Search user, action or details"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Severity" value={severity} onChange={(e) => setSeverity(e.target.value)} className={`${inputClass} w-auto`}>
              <option value="all">All severities</option>
              <option>Info</option>
              <option>Warning</option>
              <option>High</option>
            </select>
            <select aria-label="Module" value={entity} onChange={(e) => setEntity(e.target.value)} className={`${inputClass} w-auto`}>
              <option value="all">All modules</option>
              {entities.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className={th}>Timestamp</th>
                <th className={th}>User</th>
                <th className={th}>Action</th>
                <th className={th}>Module</th>
                <th className={th}>IP address</th>
                <th className={th}>Severity</th>
                <th className={th}>Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className={`${td} whitespace-nowrap font-mono text-xs text-muted-foreground`}>{a.timestamp}</td>
                  <td className={td}>
                    <div className="flex flex-col whitespace-nowrap">
                      <span className="font-medium">{a.user}</span>
                      <span className="text-xs text-muted-foreground">{a.role}</span>
                    </div>
                  </td>
                  <td className={td}>
                    <div className="flex min-w-56 flex-col">
                      <span className="font-medium">{a.action}</span>
                      <span className="text-xs text-muted-foreground">{a.details}</span>
                    </div>
                  </td>
                  <td className={`${td} text-xs`}>{a.entity}</td>
                  <td className={`${td} font-mono text-xs text-muted-foreground`}>{a.ip}</td>
                  <td className={td}>
                    <Badge tone={statusTone(a.severity)}>{a.severity}</Badge>
                  </td>
                  <td className={`${td} font-mono text-xs text-muted-foreground`}>
                    <span className="inline-flex items-center gap-1">
                      <Lock className="size-3" aria-hidden />
                      {a.hash}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No events match these filters.</p>}
        </div>
        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
          Showing {rows.length} of {data.audit.length} events
        </p>
      </Card>
    </>
  )
}
