export type RoleId = 'treasurer' | 'requester' | 'approver' | 'leader' | 'club' | 'minisports' | 'auditor'

export type Screen =
  | 'dashboard'
  | 'transactions'
  | 'budgets'
  | 'procurement'
  | 'membership'
  | 'government'
  | 'national'
  | 'audit'

export interface Permissions {
  recordTransaction: boolean
  approve: boolean
  createRequest: boolean
  editBudget: boolean
  approveBudget: boolean
  recordFees: boolean
  payOwnFees: boolean
  submitReport: boolean
  flag: boolean
  export: boolean
  allFederations: boolean
}

export interface Role {
  id: RoleId
  label: string
  user: string
  email: string
  scope: string
  description: string
  screens: Screen[]
  defaultScreen: Screen
  permissions: Permissions
}

const none: Permissions = {
  recordTransaction: false,
  approve: false,
  createRequest: false,
  editBudget: false,
  approveBudget: false,
  recordFees: false,
  payOwnFees: false,
  submitReport: false,
  flag: false,
  export: false,
  allFederations: false,
}

export const roles: Role[] = [
  {
    id: 'treasurer',
    label: 'Treasurer/Accountant',
    user: 'Jean Claude Habimana',
    email: 'jc.habimana@federation.rw',
    scope: 'Federation',
    description: 'Records transactions, manages the ledger, budgets, fees and government fund reports.',
    screens: ['dashboard', 'transactions', 'budgets', 'procurement', 'membership', 'government', 'audit'],
    defaultScreen: 'dashboard',
    permissions: { ...none, recordTransaction: true, editBudget: true, recordFees: true, submitReport: true, export: true },
  },
  {
    id: 'requester',
    label: 'Requester',
    user: 'Eric Niyonzima',
    email: 'e.niyonzima@federation.rw',
    scope: 'Department',
    description: 'Raises procurement and payment requests against approved budget lines.',
    screens: ['dashboard', 'procurement', 'budgets'],
    defaultScreen: 'dashboard',
    permissions: { ...none, createRequest: true },
  },
  {
    id: 'approver',
    label: 'Approver',
    user: 'Patrick Nshimiyimana',
    email: 'p.nshimiyimana@federation.rw',
    scope: 'Federation',
    description: 'Reviews quotations and approves or rejects procurement and payment requests.',
    screens: ['dashboard', 'procurement', 'transactions', 'budgets'],
    defaultScreen: 'dashboard',
    permissions: { ...none, approve: true, export: true },
  },
  {
    id: 'leader',
    label: 'Federation Leader',
    user: 'Claudine Ingabire',
    email: 'president@federation.rw',
    scope: 'Federation',
    description: 'Oversees financial performance, approves annual budgets and signs off reports.',
    screens: ['dashboard', 'transactions', 'budgets', 'procurement', 'membership', 'government', 'audit'],
    defaultScreen: 'dashboard',
    permissions: { ...none, approve: true, approveBudget: true, submitReport: true, export: true },
  },
  {
    id: 'club',
    label: 'Club Administrator',
    user: 'Olivier Mugisha',
    email: 'admin@club.rw',
    scope: 'Club',
    description: 'Views club obligations and pays affiliation and player licence fees.',
    screens: ['dashboard', 'membership'],
    defaultScreen: 'dashboard',
    permissions: { ...none, payOwnFees: true },
  },
  {
    id: 'minisports',
    label: 'MINISPORTS Finance Viewer',
    user: 'Grace Uwimana',
    email: 'g.uwimana@minisports.gov.rw',
    scope: 'National — all federations',
    description: 'Monitors all federations, government fund utilisation and reporting compliance.',
    screens: ['national', 'dashboard', 'budgets', 'government', 'audit'],
    defaultScreen: 'national',
    permissions: { ...none, export: true, allFederations: true },
  },
  {
    id: 'auditor',
    label: 'Auditor',
    user: 'Emmanuel Ndayisaba',
    email: 'e.ndayisaba@audit.gov.rw',
    scope: 'Federation (read-only)',
    description: 'Read-only access to ledgers, procurement and the immutable audit trail.',
    screens: ['dashboard', 'audit', 'transactions', 'procurement', 'government', 'budgets'],
    defaultScreen: 'dashboard',
    permissions: { ...none, flag: true, export: true },
  },
]

export const getRole = (id: RoleId) => roles.find((r) => r.id === id) ?? roles[0]

export const screenLabels: Record<Screen, string> = {
  dashboard: 'Finance Dashboard',
  transactions: 'Transactions & Ledger',
  budgets: 'Budgets & Variance',
  procurement: 'Procurement',
  membership: 'Membership Fees',
  government: 'Government Funds',
  national: 'National Dashboard',
  audit: 'Audit Trail',
}
