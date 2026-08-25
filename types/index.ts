// Shared TypeScript types for InnovateGov

export type Role = 'GOVT_OFFICER' | 'STARTUP_FOUNDER' | 'ADMIN_AUDITOR'

export type ChallengeStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'UNDER_REVIEW'
  | 'PILOT_ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED'

export type ProposalStatus =
  | 'SUBMITTED'
  | 'SHORTLISTED'
  | 'REJECTED'
  | 'PILOT_APPROVED'

export type PilotStatus =
  | 'IN_PROGRESS'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'COMPLETED'
  | 'TERMINATED'

export type MilestoneStatus =
  | 'PENDING'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'FUNDS_RELEASED'

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

export type TRLLevel =
  | 'TRL_1' | 'TRL_2' | 'TRL_3' | 'TRL_4' | 'TRL_5'
  | 'TRL_6' | 'TRL_7' | 'TRL_8' | 'TRL_9'

export interface UserSession {
  id: string
  name: string
  email: string
  role: Role
  image?: string
}

export interface ChallengeCard {
  id: string
  title: string
  domain: string
  status: ChallengeStatus
  budgetCapInr: number
  pilotDurationDays: number
  deadline?: string | null
  tags: string[]
  department: {
    departmentName: string
    ministry: string
    jurisdiction: string
  }
  _count?: {
    proposals: number
  }
}

export interface StartupMatchResult {
  startupId: string
  startupName: string
  dpiitId: string
  domains: string[]
  trlLevel: TRLLevel
  matchScore: number
  matchReason: string
  logoUrl?: string | null
}

export interface MilestoneWithPilot {
  id: string
  milestoneName: string
  description?: string | null
  dueDate: string
  amountInr: number
  status: MilestoneStatus
  proofUrl?: string | null
  proofNotes?: string | null
  feedback?: string | null
  submittedAt?: string | null
  reviewedAt?: string | null
  fundsReleasedAt?: string | null
  sortOrder: number
}

export interface PilotDetail {
  id: string
  status: PilotStatus
  totalBudgetInr: number
  releasedInr: number
  startDate: string
  endDate?: string | null
  githubRepoUrl?: string | null
  demoUrl?: string | null
  finalReportUrl?: string | null
  milestones: MilestoneWithPilot[]
  proposal: {
    challenge: {
      title: string
      domain: string
    }
    startup: {
      startupName: string
      dpiitId: string
    }
  }
}

export interface EscrowEntry {
  id: string
  transactionType: 'FUND_LOCK' | 'MILESTONE_RELEASE' | 'REFUND'
  amountInr: number
  description?: string | null
  authorizedBy?: string | null
  txHash?: string | null
  createdAt: string
  milestone?: { milestoneName: string } | null
}

export interface CatalogItem {
  id: string
  solutionName: string
  summary: string
  domain: string
  tags: string[]
  cloneCount: number
  featuredAt?: string | null
  createdAt: string
  pilot: {
    proposal: {
      startup: { startupName: string; logoUrl?: string | null }
      challenge: { department: { departmentName: string } }
    }
  }
}

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  OPEN: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  UNDER_REVIEW: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  PILOT_ACTIVE: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  COMPLETED: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  CANCELLED: 'bg-red-500/20 text-red-300 border-red-500/30',
  SUBMITTED: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  SHORTLISTED: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  REJECTED: 'bg-red-500/20 text-red-300 border-red-500/30',
  PILOT_APPROVED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  IN_PROGRESS: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  APPROVED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  TERMINATED: 'bg-red-500/20 text-red-300 border-red-500/30',
  PENDING: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  FUNDS_RELEASED: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  VERIFIED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
}

export const TRL_LABELS: Record<TRLLevel, string> = {
  TRL_1: 'TRL 1 — Basic Research',
  TRL_2: 'TRL 2 — Concept',
  TRL_3: 'TRL 3 — Proof of Concept',
  TRL_4: 'TRL 4 — Lab Validated',
  TRL_5: 'TRL 5 — Relevant Environment',
  TRL_6: 'TRL 6 — Demo Ready',
  TRL_7: 'TRL 7 — Prototype',
  TRL_8: 'TRL 8 — System Complete',
  TRL_9: 'TRL 9 — Production Ready',
}

export function formatInr(paise: number | bigint): string {
  const rupees = Number(paise) / 100
  if (rupees >= 10000000) return `₹${(rupees / 10000000).toFixed(1)}Cr`
  if (rupees >= 100000) return `₹${(rupees / 100000).toFixed(1)}L`
  if (rupees >= 1000) return `₹${(rupees / 1000).toFixed(1)}K`
  return `₹${rupees.toFixed(0)}`
}

export function generateTxHash(): string {
  return '0x' + Array.from({ length: 40 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('')
}
