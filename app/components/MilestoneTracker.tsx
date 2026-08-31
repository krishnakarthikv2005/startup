'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  CheckCircle2, Clock4, FileText, IndianRupee,
  Loader2, ShieldCheck,
} from 'lucide-react'

type MilestoneStatus = 'paid' | 'review' | 'pending' | 'disbursed'

interface Milestone {
  id: string
  phase: string
  name: string
  amount: string
  amountLakhs: number
  dueDate: string
  status: MilestoneStatus
  description: string
  proofUrl?: string
  approvedBy?: string
}

const INITIAL_MILESTONES: Milestone[] = [
  {
    id: 'm1',
    phase: 'Phase 1',
    name: 'Prototype Development & Lab Validation',
    amount: '₹18L',
    amountLakhs: 18,
    dueDate: '15 Jul 2025',
    status: 'paid',
    description:
      'AI model trained on 12,000+ pothole images. Edge inference tested on 3 BBMP vehicles. Accuracy: 96.2% F1 score.',
    proofUrl: 'prototype-validation-report.pdf',
    approvedBy: 'Shri Ramesh Kumar, BBMP IT Cell',
  },
  {
    id: 'm2',
    phase: 'Phase 2',
    name: 'Field Sensor Integration — 10 Vehicles',
    amount: '₹24L',
    amountLakhs: 24,
    dueDate: '30 Sep 2025',
    status: 'review',
    description:
      'Deployed on 10 municipal vehicles across Zones 3 & 5. 847 potholes catalogued. Dashboard reporting live. Sensor uptime: 98.4%.',
    proofUrl: 'field-deployment-metrics.pdf',
  },
  {
    id: 'm3',
    phase: 'Phase 3',
    name: 'Full Deployment & Citizen Complaint Integration',
    amount: '₹33L',
    amountLakhs: 33,
    dueDate: '28 Feb 2026',
    status: 'pending',
    description:
      'Expand to all 50 vehicles. Integrate with BBMP Sahaaya portal for citizen-facing pothole tracking and SLA monitoring.',
  },
]

const STATUS_CONFIG: Record<MilestoneStatus, {
  label: string
  icon: React.ReactNode
  pill: string
  spineBg: string
  spineBorder: string
  cardBg: string
  cardBorder: string
}> = {
  paid: {
    label: 'Completed & Paid',
    icon: <CheckCircle2 size={14} />,
    pill: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    spineBg: 'bg-emerald-500/20',
    spineBorder: 'border-emerald-500',
    cardBg: 'bg-emerald-500/5',
    cardBorder: 'border-emerald-500/25',
  },
  disbursed: {
    label: 'Disbursed ✓',
    icon: <CheckCircle2 size={14} />,
    pill: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
    spineBg: 'bg-teal-500/20',
    spineBorder: 'border-teal-500',
    cardBg: 'bg-teal-500/5',
    cardBorder: 'border-teal-500/25',
  },
  review: {
    label: 'Under Govt Review',
    icon: <ShieldCheck size={14} />,
    pill: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    spineBg: 'bg-amber-500/20',
    spineBorder: 'border-amber-500',
    cardBg: 'bg-amber-500/5',
    cardBorder: 'border-amber-500/30 ring-1 ring-amber-500/15',
  },
  pending: {
    label: 'Pending Submission',
    icon: <Clock4 size={14} />,
    pill: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
    spineBg: 'bg-white/5',
    spineBorder: 'border-white/20',
    cardBg: 'bg-white/[0.03]',
    cardBorder: 'border-white/8',
  },
}

function MilestoneCard({
  milestone,
  isLast,
  onApprove,
  approving,
}: {
  milestone: Milestone
  isLast: boolean
  onApprove: (id: string, amountLakhs: number) => void
  approving: string | null
}) {
  const cfg = STATUS_CONFIG[milestone.status]
  const isApprovable = milestone.status === 'review'
  const isApproving = approving === milestone.id

  return (
    <div className="flex gap-4">
      {/* Timeline spine */}
      <div className="flex flex-col items-center">
        <div className={cn(
          'w-9 h-9 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-all duration-500 text-white',
          cfg.spineBg, cfg.spineBorder,
          milestone.status === 'pending' ? 'text-slate-500' : ''
        )}>
          {cfg.icon}
        </div>
        {!isLast && <div className="w-px flex-1 mt-1 bg-white/10 min-h-[20px]" />}
      </div>

      {/* Card */}
      <div className={cn(
        'flex-1 rounded-2xl border p-5 mb-5 transition-all duration-500',
        cfg.cardBg, cfg.cardBorder
      )}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">{milestone.phase}</span>
              <span className={cn('flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border', cfg.pill)}>
                {cfg.icon}
                {cfg.label}
              </span>
            </div>
            <h4 className="text-sm font-bold text-white">{milestone.name}</h4>
          </div>
          <div className="flex-shrink-0 text-right">
            <div className="flex items-center gap-1 text-white font-bold text-base">
              <IndianRupee size={13} className="text-indigo-400" />
              {milestone.amount}
            </div>
            <div className="text-[11px] text-slate-500">Due {milestone.dueDate}</div>
          </div>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-3">{milestone.description}</p>

        {milestone.proofUrl && (
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
            <FileText size={12} />
            <span className="underline underline-offset-2 cursor-pointer hover:text-slate-300 transition-colors">
              {milestone.proofUrl}
            </span>
          </div>
        )}

        {milestone.approvedBy && (
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-500/80">
            <CheckCircle2 size={11} />
            Approved by {milestone.approvedBy}
          </div>
        )}

        {/* Approve button for 'review' milestones */}
        {isApprovable && (
          <button
            id="approve-milestone-btn"
            onClick={() => onApprove(milestone.id, milestone.amountLakhs)}
            disabled={isApproving}
            className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-semibold transition-all duration-200 shadow-lg shadow-orange-900/30 active:scale-95"
          >
            {isApproving ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                Processing Escrow Release…
              </>
            ) : (
              <>
                <ShieldCheck size={13} />
                Verify & Release Milestone Payout ({milestone.amount})
              </>
            )}
          </button>
        )}

        {/* Disbursed confirmation */}
        {milestone.status === 'disbursed' && (
          <div className="mt-3 flex items-center gap-2 text-xs text-teal-400 bg-teal-500/10 border border-teal-500/20 px-3 py-2 rounded-xl">
            <CheckCircle2 size={12} />
            Escrow released · Ledger entry #TXN-{milestone.id.toUpperCase()}-{Date.now().toString().slice(-6)} created
          </div>
        )}
      </div>
    </div>
  )
}

interface MilestoneTrackerProps {
  onEscrowRelease: (amountLakhs: number) => void
}

export function MilestoneTracker({ onEscrowRelease }: MilestoneTrackerProps) {
  const [milestones, setMilestones] = useState<Milestone[]>(INITIAL_MILESTONES)
  const [approving, setApproving] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const handleApprove = async (id: string, amountLakhs: number) => {
    setApproving(id)
    await new Promise(r => setTimeout(r, 1800))
    setMilestones(prev =>
      prev.map(m => m.id === id ? { ...m, status: 'disbursed' as MilestoneStatus, approvedBy: 'You (Govt Officer)' } : m)
    )
    setApproving(null)
    onEscrowRelease(amountLakhs)
    setToast(`✅ ₹${amountLakhs}L escrow released · Ledger #TXN-${id.toUpperCase()}-${Date.now().toString().slice(-6)} created`)
    setTimeout(() => setToast(null), 6000)
  }

  const totalBudget = milestones.reduce((s, m) => s + m.amountLakhs, 0)
  const paidBudget = milestones
    .filter(m => m.status === 'paid' || m.status === 'disbursed')
    .reduce((s, m) => s + m.amountLakhs, 0)
  const paidPct = Math.round((paidBudget / totalBudget) * 100)

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Active Pilot — Milestone Tracker</h2>
          <p className="text-slate-400 text-sm mt-0.5">
            AI Pothole Detection PoC · BBMP Bengaluru · Contract #BBMP-IT-2025-0012
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 mb-1">Escrow Disbursed</div>
          <div className="flex items-center gap-1 justify-end">
            <span className="text-lg font-bold text-white transition-all duration-500">₹{paidBudget}L</span>
            <span className="text-slate-500 text-sm">/ ₹{totalBudget}L</span>
          </div>
          <div className="w-32 h-1.5 rounded-full bg-white/10 mt-1.5 ml-auto overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
              style={{ width: `${paidPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-sm animate-in slide-in-from-top-2 duration-300">
          <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0" />
          {toast}
        </div>
      )}

      <div className="rounded-2xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 p-6">
        {milestones.map((m, i) => (
          <MilestoneCard
            key={m.id}
            milestone={m}
            isLast={i === milestones.length - 1}
            onApprove={handleApprove}
            approving={approving}
          />
        ))}
      </div>
    </section>
  )
}
