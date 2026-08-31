'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { type Role } from './RoleSwitcher'
import { SubmitPitchModal } from './SubmitPitchModal'
import { IndianRupee, Clock, Zap, TrendingUp, CheckCircle2, Sparkles, Search } from 'lucide-react'

export interface Challenge {
  id: string
  title: string
  dept: string
  location: string
  budget: string
  duration: string
  matchScore: number
  tags: string[]
  description: string
  status: string
  proposals: number
}

export const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: 'c1',
    title: 'Chennai Smart Mobility — Real-Time Bus Bunching AI',
    dept: 'Greater Chennai Corporation',
    location: 'Chennai, Tamil Nadu',
    budget: '₹2.4 Cr',
    duration: '9 months',
    matchScore: 94,
    tags: ['AI/ML', 'IoT', 'Mobility'],
    description:
      "Deploy a predictive AI model on CUMTA's bus fleet to eliminate bunching, improve headways, and reduce commuter wait time by 40% across 26 high-frequency corridors.",
    status: 'Open',
    proposals: 7,
  },
  {
    id: 'c2',
    title: 'TN Water Board — Non-Revenue Water Leak Monitoring',
    dept: 'Tamil Nadu Water Supply & Drainage Board',
    location: 'Pan-TN (12 Districts)',
    budget: '₹1.8 Cr',
    duration: '12 months',
    matchScore: 87,
    tags: ['IoT', 'Sensors', 'Infrastructure'],
    description:
      'Acoustic sensor network + ML anomaly detection to identify sub-surface pipe leaks in real-time, targeting a 30% reduction in non-revenue water losses across 12 districts.',
    status: 'Open',
    proposals: 5,
  },
  {
    id: 'c3',
    title: 'TANGEDCO Microgrid Optimisation — DER Balancing Engine',
    dept: 'Tamil Nadu Generation & Distribution Corp.',
    location: 'Coimbatore & Salem',
    budget: '₹3.1 Cr',
    duration: '6 months',
    matchScore: 79,
    tags: ['Energy Tech', 'ML', 'Grid'],
    description:
      'Build a distributed-energy-resource balancing engine to manage solar + storage microgrids in 2 pilot towns, reducing grid dependency by 35% and cutting peak load fees.',
    status: 'Evaluating',
    proposals: 12,
  },
]

const scoreColor = (s: number) =>
  s >= 90 ? 'text-emerald-400' : s >= 80 ? 'text-yellow-400' : 'text-orange-400'

const scoreRingColor = (s: number) =>
  s >= 90 ? 'stroke-emerald-400' : s >= 80 ? 'stroke-yellow-400' : 'stroke-orange-400'

function ScoreDial({ score }: { score: number }) {
  const r = 20
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  return (
    <div className="relative flex items-center justify-center w-16 h-16">
      <svg className="absolute inset-0 -rotate-90" width="64" height="64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
        <circle
          cx="32" cy="32" r={r} fill="none" strokeWidth="5"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          className={cn('transition-all duration-700', scoreRingColor(score))}
        />
      </svg>
      <span className={cn('text-sm font-bold', scoreColor(score))}>{score}%</span>
    </div>
  )
}

interface ChallengeGridProps {
  role: Role
  challenges: Challenge[]
  onPitchSuccess: (score: number, reason: string) => void
  searchQuery?: string
}

export function ChallengeGrid({ role, challenges, onPitchSuccess, searchQuery = '' }: ChallengeGridProps) {
  const [pitchModal, setPitchModal] = useState<{ open: boolean; challenge: Challenge | null }>({
    open: false,
    challenge: null,
  })

  const openPitch = (ch: Challenge) => setPitchModal({ open: true, challenge: ch })
  const closePitch = () => setPitchModal({ open: false, challenge: null })

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Active Government Challenges</h2>
          <p className="text-slate-400 text-sm mt-0.5">
            {role === 'govt'
              ? 'Challenges you have posted — ranked by proposal activity'
              : 'Open tenders matched to your startup profile via AI'}
          </p>
        </div>
        <span className={cn(
          'text-xs px-3 py-1 rounded-full font-medium border',
          searchQuery
            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
            : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25'
        )}>
          {searchQuery ? `${challenges.length} result${challenges.length !== 1 ? 's' : ''}` : `${challenges.length} Active`}
        </span>
      </div>

      {challenges.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
            <Search size={20} className="text-slate-600" />
          </div>
          <div className="text-white font-semibold mb-1">No challenges found</div>
          <div className="text-slate-500 text-sm mb-4">No results for <span className="text-slate-300">&quot;{searchQuery}&quot;</span></div>
          <div className="text-slate-600 text-xs">Try searching by title, department, tag, or location</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {challenges.map((ch) => (
          <div
            key={ch.id}
            className={cn(
              'group relative rounded-2xl border p-5 hover:shadow-lg transition-all duration-300 flex flex-col',
              ch.status === 'Newly Posted'
                ? 'bg-gradient-to-b from-indigo-500/10 to-white/[0.02] border-indigo-500/40 shadow-indigo-500/10'
                : 'bg-gradient-to-b from-white/[0.06] to-white/[0.02] border-white/10 hover:border-indigo-500/50 hover:shadow-indigo-500/10'
            )}
          >
            {/* Status + Score */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span
                    className={cn(
                      'text-xs font-semibold px-2.5 py-0.5 rounded-full border',
                      ch.status === 'Open'
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                        : ch.status === 'Newly Posted'
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 animate-pulse'
                        : 'bg-amber-500/15 text-amber-400 border-amber-500/25'
                    )}
                  >
                    {ch.status === 'Newly Posted' && <Sparkles size={10} className="inline mr-1" />}
                    {ch.status}
                  </span>
                  <span className="text-xs text-slate-500">{ch.proposals} proposals</span>
                </div>
                <h3 className="text-sm font-bold text-white leading-snug group-hover:text-indigo-200 transition-colors">
                  {ch.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{ch.dept}</p>
                <p className="text-xs text-slate-600">{ch.location}</p>
              </div>
              <div className="ml-3 flex-shrink-0 flex flex-col items-center gap-1">
                <ScoreDial score={ch.matchScore} />
                <span className="text-[10px] text-slate-500 text-center leading-tight">AI Match</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-1">{ch.description}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {ch.tags.map((t) => (
                <span key={t} className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 text-slate-400 border border-white/8">
                  {t}
                </span>
              ))}
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/8">
                <IndianRupee size={13} className="text-indigo-400" />
                <div>
                  <div className="text-[10px] text-slate-500">Pilot Budget</div>
                  <div className="text-xs font-bold text-white">{ch.budget}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/8">
                <Clock size={13} className="text-purple-400" />
                <div>
                  <div className="text-[10px] text-slate-500">Duration</div>
                  <div className="text-xs font-bold text-white">{ch.duration}</div>
                </div>
              </div>
            </div>

            {/* CTA */}
            {role === 'govt' ? (
              <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all duration-200 shadow-md shadow-indigo-600/30 hover:shadow-indigo-500/40 active:scale-95">
                <TrendingUp size={13} />
                Review Proposals
              </button>
            ) : (
              <button
                onClick={() => openPitch(ch)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all duration-200 shadow-md shadow-emerald-600/30 hover:shadow-emerald-500/40 active:scale-95"
              >
                <Zap size={13} />
                Submit Pilot Pitch
              </button>
            )}
          </div>
        ))}
      </div>
      )}

      {/* Pitch Modal */}
      <SubmitPitchModal
        open={pitchModal.open}
        onClose={closePitch}
        challengeTitle={pitchModal.challenge?.title ?? ''}
        challengeDescription={pitchModal.challenge?.description ?? ''}
        onSuccess={onPitchSuccess}
      />
    </section>
  )
}
