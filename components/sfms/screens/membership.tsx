'use client'

import { useState } from 'react'
import { BellRing, CreditCard } from 'lucide-react'
import { type ClubMembership, clubDue, clubStatus, formatDate, formatRWF, pct } from '@/lib/sfms/data'
import { useApp } from '../app-state'
import { Badge, Btn, Card, CardHeader, ExportButtons, Field, Modal, PageHeader, Progress, StatCard, inputClass, statusTone, td, tdNum, th } from '../ui'

export function MembershipScreen() {
  const { data, role, notify, logAudit } = useApp()
  const [status, setStatus] = useState('all')
  const [division, setDivision] = useState('all')
  const [payClub, setPayClub] = useState<ClubMembership | null>(null)

  const ownClubId = data.membership[2].id
  const clubs = data.membership.filter(
    (m) =>
      (role.id !== 'club' || m.id === ownClubId) &&
      (status === 'all' || clubStatus(m) === status) &&
      (division === 'all' || m.division === division),
  )
  const totalDue = data.membership.reduce((a, m) => a + clubDue(m), 0)
  const totalPaid = data.membership.reduce((a, m) => a + Math.min(m.paid, clubDue(m)), 0)
  const overdue = data.membership.filter((m) => clubStatus(m) === 'Overdue')

  const canPay = (m: ClubMembership) => clubStatus(m) !== 'Paid' && (role.permissions.recordFees || (role.permissions.payOwnFees && m.id === ownClubId))

  return (
    <>
      <PageHeader
        eyebrow={data.federation.short}
        title="Membership & licence fees"
        description="Annual club affiliation and player licence fees for the 2026 season."
        actions={
          <>
            <ExportButtons
              filename="Membership_Fees"
              rows={data.membership.map((m) => ({
                Club: m.club,
                Division: m.division,
                Players: m.players,
                Affiliation_RWF: m.affiliationFee,
                Licences_RWF: m.licenseFees,
                Paid_RWF: m.paid,
                Outstanding_RWF: Math.max(0, clubDue(m) - m.paid),
                Status: clubStatus(m),
              }))}
            />
            {role.permissions.recordFees && overdue.length > 0 && (
              <Btn
                variant="outline"
                onClick={() => {
                  logAudit('Sent fee reminders', 'Membership', `${overdue.length} clubs`)
                  notify(`Reminders sent to ${overdue.length} clubs`, overdue.map((o) => o.club).join(', '))
                }}
              >
                <BellRing aria-hidden /> Remind overdue clubs
              </Btn>
            )}
          </>
        }
      />

      {role.id !== 'club' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total billed" value={formatRWF(totalDue)} hint={`${data.membership.length} affiliated clubs`} />
          <StatCard label="Collected" value={formatRWF(totalPaid)} tone="success" />
          <StatCard label="Outstanding" value={formatRWF(totalDue - totalPaid)} tone="danger" hint={`${overdue.length} clubs with no payment`} />
          <StatCard label="Collection rate" value={`${pct(totalPaid, totalDue).toFixed(1)}%`} tone="gold" />
        </div>
      )}

      <Card>
        <CardHeader
          title={role.id === 'club' ? 'Your club account' : 'Club accounts'}
          action={
            role.id !== 'club' && (
              <div className="flex flex-wrap gap-2">
                <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} w-auto`}>
                  <option value="all">All statuses</option>
                  <option>Paid</option>
                  <option>Partial</option>
                  <option>Overdue</option>
                </select>
                <select aria-label="Filter by division" value={division} onChange={(e) => setDivision(e.target.value)} className={`${inputClass} w-auto`}>
                  <option value="all">All divisions</option>
                  <option>Division 1</option>
                  <option>Division 2</option>
                </select>
              </div>
            )
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className={th}>Club</th>
                <th className={`${th} text-right`}>Players</th>
                <th className={`${th} text-right`}>Total due</th>
                <th className={`${th} text-right`}>Paid</th>
                <th className={`${th} w-40`}>Progress</th>
                <th className={th}>Last payment</th>
                <th className={th}>Status</th>
                <th className={th}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {clubs.map((m) => {
                const due = clubDue(m)
                const s = clubStatus(m)
                return (
                  <tr key={m.id}>
                    <td className={td}>
                      <div className="flex flex-col">
                        <span className="font-medium">{m.club}</span>
                        <span className="text-xs text-muted-foreground">
                          {m.division} · {m.id}
                        </span>
                      </div>
                    </td>
                    <td className={tdNum}>{m.players}</td>
                    <td className={tdNum}>{formatRWF(due)}</td>
                    <td className={tdNum}>{formatRWF(m.paid)}</td>
                    <td className={td}>
                      <Progress value={pct(m.paid, due)} tone={s === 'Paid' ? 'success' : s === 'Partial' ? 'gold' : 'danger'} />
                    </td>
                    <td className={`${td} whitespace-nowrap text-muted-foreground`}>{m.lastPayment ? formatDate(m.lastPayment) : '—'}</td>
                    <td className={td}>
                      <Badge tone={statusTone(s)}>{s}</Badge>
                    </td>
                    <td className={`${td} text-right`}>
                      {canPay(m) && (
                        <Btn size="sm" variant={role.id === 'club' ? 'gold' : 'outline'} onClick={() => setPayClub(m)}>
                          <CreditCard aria-hidden /> {role.id === 'club' ? 'Pay now' : 'Record payment'}
                        </Btn>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {clubs.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No clubs match these filters.</p>}
        </div>
      </Card>
      <PayFeesModal open={!!payClub} onClose={() => setPayClub(null)} club={payClub} />
    </>
  )
}

export function PayFeesModal({ open, onClose, club }: { open: boolean; onClose: () => void; club: ClubMembership | null }) {
  const { recordFeePayment, role } = useApp()
  const [error, setError] = useState('')
  const outstanding = club ? Math.max(0, clubDue(club) - club.paid) : 0

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={role.id === 'club' ? 'Pay membership fees' : 'Record membership payment'}
      description={club ? `${club.club} · Outstanding ${formatRWF(outstanding)}` : undefined}
    >
      {club && (
        <form
          key={club.id}
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const amount = Number(new FormData(e.currentTarget).get('amount'))
            if (!Number.isFinite(amount) || amount <= 0 || amount > outstanding) {
              setError(`Enter an amount between 1 and ${outstanding.toLocaleString('en-US')}.`)
              return
            }
            recordFeePayment(club.id, club.club, Math.round(amount))
            setError('')
            onClose()
          }}
        >
          <Field label="Amount (RWF)">
            {(id) => <input id={id} name="amount" type="number" min={1} max={outstanding} defaultValue={outstanding} className={`${inputClass} font-mono`} />}
          </Field>
          <Field label="Payment method">
            {(id) => (
              <select id={id} className={inputClass}>
                <option>MTN Mobile Money</option>
                <option>Airtel Money</option>
                <option>Bank transfer — Bank of Kigali</option>
                <option>Cheque</option>
              </select>
            )}
          </Field>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Btn variant="outline" onClick={onClose}>
              Cancel
            </Btn>
            <Btn type="submit" variant="gold">
              Confirm payment
            </Btn>
          </div>
        </form>
      )}
    </Modal>
  )
}
