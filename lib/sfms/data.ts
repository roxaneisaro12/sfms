export type FederationId = 'frvb' | 'ferwafa' | 'ferwaba' | 'ferwahand' | 'raf'

export interface Federation {
  id: FederationId
  short: string
  name: string
  sport: string
  league: string
  venue: string
  intlBody: string
  scale: number
  seed: number
  clubs: string[]
}

export const federations: Federation[] = [
  {
    id: 'frvb',
    short: 'FRVB',
    name: 'Rwanda Volleyball Federation',
    sport: 'Volleyball',
    league: 'National Volleyball League',
    venue: 'Petit Stade Remera',
    intlBody: 'FIVB',
    scale: 1,
    seed: 11,
    clubs: ['APR VC', 'REG VC', 'Police VC', 'Gisagara VC', 'Kepler VC', 'IPRC Kigali VC', 'East African University VC', 'Rubavu VC'],
  },
  {
    id: 'ferwafa',
    short: 'FERWAFA',
    name: 'Rwanda Football Federation',
    sport: 'Football',
    league: 'Rwanda Premier League',
    venue: 'Amahoro Stadium',
    intlBody: 'FIFA Forward',
    scale: 3.4,
    seed: 23,
    clubs: ['APR FC', 'Rayon Sports', 'Police FC', 'AS Kigali', 'Kiyovu Sports', 'Mukura VS', 'Gasogi United', 'Musanze FC'],
  },
  {
    id: 'ferwaba',
    short: 'FERWABA',
    name: 'Rwanda Basketball Federation',
    sport: 'Basketball',
    league: 'Rwanda Basketball League',
    venue: 'BK Arena',
    intlBody: 'FIBA',
    scale: 1.7,
    seed: 37,
    clubs: ['Patriots BBC', 'REG BBC', 'APR BBC', 'Espoir BBC', 'Kepler BBC', 'Tigers BBC', 'UGB BBC', 'Orion BBC'],
  },
  {
    id: 'ferwahand',
    short: 'FERWAHAND',
    name: 'Rwanda Handball Federation',
    sport: 'Handball',
    league: 'National Handball League',
    venue: 'Petit Stade Remera',
    intlBody: 'IHF',
    scale: 0.65,
    seed: 41,
    clubs: ['Police HC', 'APR HC', 'Gicumbi HT', 'ES Kigoma', 'UR Huye HC', 'Nyakabanda HC', 'ADEGI HC', 'Ruhango HC'],
  },
  {
    id: 'raf',
    short: 'RAF',
    name: 'Rwanda Athletics Federation',
    sport: 'Athletics',
    league: 'Kigali International Peace Marathon',
    venue: 'Nyamirambo Regional Stadium',
    intlBody: 'World Athletics',
    scale: 0.85,
    seed: 53,
    clubs: ['APR Athletics Club', 'Police AC', 'Nyamagabe AC', 'Musanze Athletics', 'Kigali City Runners', 'Rubavu AC', 'Huye Athletics', 'Bugesera AC'],
  },
]

export const getFederation = (id: FederationId) => federations.find((f) => f.id === id) ?? federations[0]

export type TxType = 'Income' | 'Expense'
export type TxStatus = 'Posted' | 'Pending' | 'Reconciled'

export interface Transaction {
  id: string
  date: string
  type: TxType
  category: string
  description: string
  amount: number
  account: string
  status: TxStatus
  recordedBy: string
}

export interface BudgetLine {
  id: string
  category: string
  budget: number
  actual: number
  committed: number
}

export type ProcurementStatus = 'Pending Approval' | 'Under Evaluation' | 'Approved' | 'Rejected'

export interface Quotation {
  vendor: string
  amount: number
  deliveryDays: number
  compliant: boolean
  note: string
}

export interface ProcurementRequest {
  id: string
  title: string
  budgetLine: string
  requester: string
  dateRequested: string
  estimate: number
  status: ProcurementStatus
  quotations: Quotation[]
}

export interface ClubMembership {
  id: string
  club: string
  division: string
  players: number
  affiliationFee: number
  licenseFees: number
  paid: number
  lastPayment: string | null
}

export interface GovTranche {
  quarter: string
  allocated: number
  received: number
  dateReceived: string | null
  reportStatus: 'Approved' | 'Submitted' | 'Under Review' | 'Due'
  reportDue: string
}

export interface AuditEntry {
  id: string
  fedId: FederationId
  timestamp: string
  user: string
  role: string
  action: string
  entity: string
  details: string
  ip: string
  severity: 'Info' | 'Warning' | 'High'
  hash: string
}

export interface FederationData {
  federation: Federation
  annualBudget: number
  openingBalance: number
  totalIncome: number
  totalExpenses: number
  cashBalance: number
  govAllocated: number
  govReceived: number
  govSpent: number
  monthly: { month: string; income: number; expenses: number }[]
  incomeBySource: { name: string; value: number }[]
  budgetLines: BudgetLine[]
  transactions: Transaction[]
  procurement: ProcurementRequest[]
  membership: ClubMembership[]
  govTranches: GovTranche[]
  govUtilization: { purpose: string; allocated: number; spent: number }[]
  audit: AuditEntry[]
  complianceScore: number
}

function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const roundTo = (n: number, step = 1000) => Math.round(n / step) * step
const between = (r: () => number, min: number, max: number) => min + r() * (max - min)
const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)]

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const BUDGET_CATEGORIES: [string, number][] = [
  ['Competitions & Leagues', 0.27],
  ['National Team Preparation', 0.23],
  ['Administration & Salaries', 0.16],
  ['Development & Grassroots', 0.13],
  ['Equipment & Facilities', 0.1],
  ['Training & Capacity Building', 0.06],
  ['Governance & Audit', 0.05],
]

const INCOME_SOURCES: [string, number][] = [
  ['MINISPORTS Grant', 0.56],
  ['Sponsorship', 0.17],
  ['International Federation', 0.11],
  ['Gate & Event Revenue', 0.09],
  ['Membership Fees', 0.07],
]

const STAFF = [
  'Jean Claude Habimana',
  'Aline Uwase',
  'Eric Niyonzima',
  'Diane Mukamana',
  'Patrick Nshimiyimana',
  'Claudine Ingabire',
  'Olivier Mugisha',
  'Grace Uwimana',
]

const cache = new Map<FederationId, FederationData>()

export function getFederationData(id: FederationId): FederationData {
  const cached = cache.get(id)
  if (cached) return cached
  const fed = getFederation(id)
  const r = rng(fed.seed)
  const s = fed.scale

  const annualBudget = roundTo(485_000_000 * s, 1_000_000)

  const budgetLines: BudgetLine[] = BUDGET_CATEGORIES.map(([category, share], i) => {
    const budget = roundTo(annualBudget * share, 100_000)
    const exec = between(r, 0.72, 1.09)
    const actual = roundTo(budget * exec, 10_000)
    const committed = roundTo(budget * between(r, 0.02, 0.08), 10_000)
    return { id: `BL-${i + 1}`, category, budget, actual, committed }
  })

  const totalExpenses = budgetLines.reduce((a, b) => a + b.actual, 0)
  const totalIncome = roundTo(totalExpenses * between(r, 1.01, 1.1), 10_000)
  const openingBalance = roundTo(annualBudget * between(r, 0.06, 0.11), 10_000)

  const expWeights = MONTHS.map((_, i) => between(r, 0.7, 1.3) + (i === 6 || i === 10 ? 0.5 : 0))
  const incWeights = MONTHS.map((_, i) => between(r, 0.35, 0.7) + (i % 3 === 0 ? 1.9 : 0))
  const ew = expWeights.reduce((a, b) => a + b, 0)
  const iw = incWeights.reduce((a, b) => a + b, 0)
  const monthly = MONTHS.map((month, i) => ({
    month,
    income: roundTo((totalIncome * incWeights[i]) / iw, 10_000),
    expenses: roundTo((totalExpenses * expWeights[i]) / ew, 10_000),
  }))

  const incomeBySource = INCOME_SOURCES.map(([name, share]) => ({
    name,
    value: roundTo(totalIncome * share * between(r, 0.9, 1.1), 10_000),
  }))

  const govAllocated = roundTo(annualBudget * 0.58, 100_000)
  const q4Factor = pick(r, [0, 0.5, 1])
  const tranchePct = [1, 1, 1, q4Factor]
  const govTranches: GovTranche[] = ['Q1', 'Q2', 'Q3', 'Q4'].map((quarter, i) => {
    const allocated = roundTo(govAllocated / 4, 100_000)
    const received = roundTo(allocated * tranchePct[i], 100_000)
    const statuses: GovTranche['reportStatus'][] = ['Approved', 'Approved', pick(r, ['Submitted', 'Under Review', 'Approved']), 'Due']
    return {
      quarter,
      allocated,
      received,
      dateReceived: received > 0 ? `2026-${String(i * 3 + 1).padStart(2, '0')}-${String(8 + Math.floor(r() * 12)).padStart(2, '0')}` : null,
      reportStatus: statuses[i],
      reportDue: ['2026-04-15', '2026-07-15', '2026-10-15', '2027-01-15'][i],
    }
  })
  const govReceived = govTranches.reduce((a, b) => a + b.received, 0)
  const govSpent = roundTo(govReceived * between(r, 0.78, 0.95), 10_000)

  const govPurposes: [string, number][] = [
    ['National team preparation', 0.34],
    ['League & competition operations', 0.28],
    ['Youth & grassroots development', 0.18],
    ['Equipment & infrastructure', 0.12],
    ['Coaches & referee training', 0.08],
  ]
  const govUtilization = govPurposes.map(([purpose, share]) => {
    const allocated = roundTo(govReceived * share, 10_000)
    return { purpose, allocated, spent: roundTo(allocated * between(r, 0.7, 1.02), 10_000) }
  })

  const expenseTemplates: [string, string, number, number, string][] = [
    ['Competitions & Leagues', `Referee & match officials allowances — ${fed.league}`, 1.2e6, 4.5e6, 'Bank of Kigali — Operations'],
    ['Competitions & Leagues', `Venue hire — ${fed.venue}`, 1.5e6, 5e6, 'Bank of Kigali — Operations'],
    ['National Team Preparation', 'National team camp — accommodation & meals', 6e6, 16e6, 'BNR — Government Funds'],
    ['National Team Preparation', 'Air tickets — delegation to continental qualifiers', 8e6, 22e6, 'BNR — Government Funds'],
    ['Administration & Salaries', 'Staff salaries — monthly payroll', 7.5e6, 11e6, 'Bank of Kigali — Operations'],
    ['Administration & Salaries', 'RSSB pension & medical contributions', 1.1e6, 1.9e6, 'Bank of Kigali — Operations'],
    ['Administration & Salaries', 'Utilities & internet — Remera HQ', 0.25e6, 0.6e6, 'Petty Cash'],
    ['Equipment & Facilities', `Purchase of ${fed.sport.toLowerCase()} equipment for clubs`, 3e6, 9e6, 'BNR — Government Funds'],
    ['Development & Grassroots', 'School league grants — Eastern Province', 2e6, 6e6, 'BNR — Government Funds'],
    ['Training & Capacity Building', 'Coaching course Level 1 — facilitator fees', 1.2e6, 3.5e6, 'Bank of Kigali — Operations'],
    ['Governance & Audit', 'External audit — interim review fees', 2.5e6, 4.5e6, 'Bank of Kigali — Operations'],
  ]
  const incomeTemplates: [string, string, number, number, string][] = [
    ['MINISPORTS Grant', 'MINISPORTS quarterly grant — Q4 tranche', 50e6, 70e6, 'BNR — Government Funds'],
    ['Sponsorship', 'Sponsorship instalment — MTN Rwanda', 8e6, 20e6, 'Bank of Kigali — Operations'],
    ['Sponsorship', 'Visit Rwanda partnership — Q4', 6e6, 14e6, 'Bank of Kigali — Operations'],
    ['Membership Fees', 'Club affiliation fee', 0.6e6, 1.5e6, 'Bank of Kigali — Operations'],
    ['Gate & Event Revenue', `Gate collections — ${fed.league}`, 1.5e6, 6e6, 'Bank of Kigali — Operations'],
    ['International Federation', `${fed.intlBody} development grant`, 10e6, 25e6, 'Bank of Kigali — Operations'],
  ]

  const transactions: Transaction[] = []
  for (let i = 0; i < 32; i++) {
    const isIncome = i % 4 === 0 || r() < 0.12
    const tpl = isIncome ? pick(r, incomeTemplates) : pick(r, expenseTemplates)
    const day = 22 - Math.floor(i * 0.7)
    const month = day > 0 ? 12 : 11
    const d = day > 0 ? day : 30 + day
    let description = tpl[1]
    if (tpl[0] === 'Membership Fees') description = `${tpl[1]} — ${pick(r, fed.clubs)}`
    const scaleAmt = tpl[0] === 'MINISPORTS Grant' ? s * 1.4 : s
    transactions.push({
      id: `${fed.short}-TX-2026-${String(480 - i).padStart(4, '0')}`,
      date: `2026-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      type: isIncome ? 'Income' : 'Expense',
      category: tpl[0],
      description,
      amount: roundTo(between(r, tpl[2], tpl[3]) * scaleAmt, 1000),
      account: tpl[4],
      status: i < 4 ? 'Pending' : i < 14 ? 'Posted' : 'Reconciled',
      recordedBy: pick(r, STAFF.slice(0, 3)),
    })
  }

  const procurementTemplates: [string, string, string[], number][] = [
    ['Supply of match equipment (balls, nets, kits)', 'Equipment & Facilities', ['Kigali Sports Supplies Ltd', 'Umurava Trading Co.', 'Sportsland Rwanda'], 14e6],
    ['National team hotel accommodation — 14-day camp', 'National Team Preparation', ['Park Inn by Radisson Kigali', 'Hotel des Mille Collines', 'Lemigo Hotel'], 22e6],
    ['Air tickets for continental championship delegation', 'National Team Preparation', ['RwandAir Corporate Sales', 'Kenya Airways via Travel Hub', 'Ethiopian Airlines Agency'], 31e6],
    ['Printing of competition materials & accreditation', 'Competitions & Leagues', ['Rwanda Print Hub', 'Imprimerie de Kigali', 'Kigali Graphics Ltd'], 4.2e6],
    ['Medical supplies & physiotherapy equipment', 'National Team Preparation', ['Abacus Pharma', 'MediQuip Rwanda', 'King Faisal Medical Supplies'], 6.5e6],
    ['Transport services for league match officials', 'Competitions & Leagues', ['Volcano Express', 'Ritco Ltd', 'Kigali Coach Services'], 9.8e6],
  ]
  const statuses: ProcurementStatus[] = ['Pending Approval', 'Under Evaluation', 'Approved', 'Pending Approval', 'Rejected', 'Approved']
  const procurement: ProcurementRequest[] = procurementTemplates.map(([title, budgetLine, vendors, est], i) => {
    const estimate = roundTo(est * s, 10_000)
    const nonCompliantIdx = r() < 0.6 ? Math.floor(r() * 3) : -1
    return {
      id: `${fed.short}-PR-2026-${String(61 - i).padStart(3, '0')}`,
      title,
      budgetLine,
      requester: pick(r, ['Eric Niyonzima', 'Diane Mukamana', 'Olivier Mugisha', 'Grace Uwimana']),
      dateRequested: `2026-12-${String(18 - i * 2).padStart(2, '0')}`,
      estimate,
      status: statuses[i],
      quotations: vendors.map((vendor, j) => ({
        vendor,
        amount: roundTo(estimate * between(r, 0.86, 1.14), 1000),
        deliveryDays: Math.round(between(r, 5, 30)),
        compliant: j !== nonCompliantIdx,
        note: j === nonCompliantIdx ? 'Missing RRA tax clearance certificate' : pick(r, ['Meets all specifications', 'Includes 12-month warranty', 'Local supplier, VAT registered', 'Free delivery within Kigali']),
      })),
    }
  })

  const paidFactors = [1, 1, 0.5, 1, 0, 0.75, 1, 0]
  const membership: ClubMembership[] = fed.clubs.map((club, i) => {
    const division = i < 5 ? 'Division 1' : 'Division 2'
    const players = Math.round(between(r, 18, 34))
    const affiliationFee = roundTo((division === 'Division 1' ? 1_200_000 : 600_000) * Math.sqrt(s), 10_000)
    const licenseFees = players * roundTo(25_000 * Math.sqrt(s), 1000)
    const total = affiliationFee + licenseFees
    const pf = paidFactors[(i + fed.seed) % paidFactors.length]
    return {
      id: `${fed.short}-CL-${String(i + 1).padStart(2, '0')}`,
      club,
      division,
      players,
      affiliationFee,
      licenseFees,
      paid: roundTo(total * pf, 1000),
      lastPayment: pf > 0 ? `2026-${String(3 + Math.floor(r() * 9)).padStart(2, '0')}-${String(1 + Math.floor(r() * 27)).padStart(2, '0')}` : null,
    }
  })

  const auditTemplates: [string, string, string, string, AuditEntry['severity']][] = [
    ['Jean Claude Habimana', 'Treasurer/Accountant', 'Posted transaction', 'Ledger', 'Info'],
    ['Patrick Nshimiyimana', 'Approver', 'Approved procurement request', 'Procurement', 'Info'],
    ['Jean Claude Habimana', 'Treasurer/Accountant', 'Modified budget line', 'Budget', 'Warning'],
    ['Claudine Ingabire', 'Federation Leader', 'Exported financial report (PDF)', 'Reports', 'Info'],
    ['Unknown', '—', 'Failed login attempt (3x)', 'Authentication', 'High'],
    ['Aline Uwase', 'Treasurer/Accountant', 'Submitted government funds report', 'Government Funds', 'Info'],
    ['Patrick Nshimiyimana', 'Approver', 'Rejected quotation', 'Procurement', 'Warning'],
    ['Aline Uwase', 'Treasurer/Accountant', 'Recorded membership payment', 'Membership', 'Info'],
    ['System Admin', 'Administrator', 'Changed user role assignment', 'User Management', 'High'],
    ['Eric Niyonzima', 'Requester', 'Created procurement request', 'Procurement', 'Info'],
    ['Jean Claude Habimana', 'Treasurer/Accountant', 'Reversed transaction', 'Ledger', 'Warning'],
  ]
  const audit: AuditEntry[] = []
  for (let i = 0; i < 22; i++) {
    const [user, role, action, entity, severity] = pick(r, auditTemplates)
    const day = 23 - Math.floor(i / 2)
    const hour = 8 + Math.floor(r() * 9)
    const min = Math.floor(r() * 60)
    const ref =
      entity === 'Ledger'
        ? pick(r, transactions).id
        : entity === 'Procurement'
          ? pick(r, procurement).id
          : entity === 'Budget'
            ? pick(r, budgetLines).category
            : entity === 'Membership'
              ? pick(r, fed.clubs)
              : entity === 'Government Funds'
                ? 'Q3 utilisation report'
                : entity === 'Reports'
                  ? 'Monthly statement — November'
                  : entity === 'Authentication'
                    ? 'treasurer account'
                    : 'Requester → Approver'
    audit.push({
      id: `${fed.short}-AU-${String(9000 - i)}`,
      fedId: fed.id,
      timestamp: `2026-12-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
      user,
      role,
      action,
      entity,
      details: ref,
      ip: `41.186.${Math.floor(r() * 200) + 10}.${Math.floor(r() * 250) + 1}`,
      severity,
      hash: Math.floor(r() * 0xffffffff).toString(16).padStart(8, '0'),
    })
  }

  const totalRev = totalIncome
  const data: FederationData = {
    federation: fed,
    annualBudget,
    openingBalance,
    totalIncome: totalRev,
    totalExpenses,
    cashBalance: openingBalance + totalRev - totalExpenses,
    govAllocated,
    govReceived,
    govSpent,
    monthly,
    incomeBySource,
    budgetLines,
    transactions,
    procurement,
    membership,
    govTranches,
    govUtilization,
    audit,
    complianceScore: Math.round(between(r, 72, 96)),
  }
  cache.set(id, data)
  return data
}

export function formatRWF(n: number) {
  return `RWF ${Math.round(n).toLocaleString('en-US')}`
}

export function formatCompact(n: number) {
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B`
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(1)}M`
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(0)}K`
  return `${sign}${abs}`
}

export function clubDue(m: ClubMembership) {
  return m.affiliationFee + m.licenseFees
}

export function clubStatus(m: ClubMembership): 'Paid' | 'Partial' | 'Overdue' {
  const due = clubDue(m)
  if (m.paid >= due) return 'Paid'
  if (m.paid > 0) return 'Partial'
  return 'Overdue'
}

export function pct(part: number, whole: number) {
  return whole === 0 ? 0 : (part / whole) * 100
}

export function formatDate(d: string) {
  const [y, m, day] = d.split(' ')[0].split('-')
  return `${day} ${MONTHS[Number(m) - 1]} ${y}`
}
