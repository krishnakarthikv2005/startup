'use client'

import { useState, useRef } from 'react'
import { cn } from '@/lib/utils'
import { RoleSwitcher, type Role } from './components/RoleSwitcher'
import { ChallengeGrid, DEFAULT_CHALLENGES, type Challenge } from './components/ChallengeGrid'
import { MilestoneTracker } from './components/MilestoneTracker'
import { PostChallengeModal, type NewChallenge } from './components/PostChallengeModal'
import { GeminiAssistant } from './components/GeminiAssistant'
import {
  Search, Brain, FlaskConical, ShieldCheck, Globe2,
  ArrowRight, Bell, BarChart3, Layers, CheckCircle2,
  TrendingUp, IndianRupee,
} from 'lucide-react'

const PILLARS = [
  {
    icon: <Brain size={20} />,
    label: 'Identify',
    sub: 'AI Matching',
    color: 'from-indigo-600 to-violet-600',
    glow: 'shadow-indigo-500/25',
    desc: 'Gemini embeddings match startups to challenges with semantic scoring',
  },
  {
    icon: <FlaskConical size={20} />,
    label: 'Pilot',
    sub: 'Sandbox PoC',
    color: 'from-sky-600 to-cyan-600',
    glow: 'shadow-sky-500/25',
    desc: 'Time-boxed sandbox pilots with milestone-gated government review',
  },
  {
    icon: <ShieldCheck size={20} />,
    label: 'Procure',
    sub: 'Milestone Escrow',
    color: 'from-amber-600 to-orange-600',
    glow: 'shadow-amber-500/25',
    desc: 'Smart escrow releases funds only on verified milestone approval',
  },
  {
    icon: <Globe2 size={20} />,
    label: 'Scale',
    sub: 'National Catalog',
    color: 'from-emerald-600 to-teal-600',
    glow: 'shadow-emerald-500/25',
    desc: 'Successful pilots enter a pre-vetted catalog for national replication',
  },
]

// Static milestone data mirroring MilestoneTracker (used as AI context)
const BBMP_MILESTONES = [
  { phase: 'Phase 1', name: 'Prototype Development & Lab Validation', amount: '₹18L', dueDate: '15 Jul 2025', status: 'paid' },
  { phase: 'Phase 2', name: 'Field Sensor Integration — 10 Vehicles', amount: '₹24L', dueDate: '30 Sep 2025', status: 'review' },
  { phase: 'Phase 3', name: 'Full Deployment & Citizen Complaint Integration', amount: '₹33L', dueDate: '28 Feb 2026', status: 'pending' },
]

export default function DashboardPage() {
  const [role, setRole] = useState<Role>('govt')
  const [challenges, setChallenges] = useState<Challenge[]>(DEFAULT_CHALLENGES)
  const [searchQuery, setSearchQuery] = useState('')
  const [postModalOpen, setPostModalOpen] = useState(false)
  const [pitchToast, setPitchToast] = useState(false)
  const [pitchResult, setPitchResult] = useState<{ score: number; reason: string } | null>(null)
  const [escrowDisbursed, setEscrowDisbursed] = useState(470)
  const searchRef = useRef<HTMLInputElement>(null)

  const handleNewChallenge = (ch: NewChallenge) => {
    setChallenges(prev => [{ ...ch, status: 'Newly Posted' } as Challenge, ...prev])
  }

  const handlePitchSuccess = (score: number, reason: string) => {
    setPitchResult({ score, reason })
    setPitchToast(true)
    setTimeout(() => setPitchToast(false), 8000)
  }

  const handleEscrowRelease = (amountLakhs: number) => {
    setEscrowDisbursed(prev => prev + amountLakhs)
  }

  // Filter challenges by search query (title, dept, tags, location, description)
  const filteredChallenges = searchQuery.trim()
    ? challenges.filter(ch => {
        const q = searchQuery.toLowerCase()
        return (
          ch.title.toLowerCase().includes(q) ||
          ch.dept.toLowerCase().includes(q) ||
          ch.location.toLowerCase().includes(q) ||
          ch.description.toLowerCase().includes(q) ||
          ch.tags.some(t => t.toLowerCase().includes(q)) ||
          ch.status.toLowerCase().includes(q)
        )
      })
    : challenges

  const activeChallengesCount = String(47 + (challenges.length - DEFAULT_CHALLENGES.length))
  const escrowDisplay = escrowDisbursed >= 100
    ? `₹${(escrowDisbursed / 100).toFixed(1)}Cr`
    : `₹${escrowDisbursed}L`

  const STATS = [
    { label: 'Active Challenges', value: activeChallengesCount, delta: '+8 this month', icon: <Layers size={16} />, color: 'text-indigo-400' },
    { label: 'Startups Registered', value: '1,240', delta: '+94 this week', icon: <TrendingUp size={16} />, color: 'text-emerald-400' },
    { label: 'Pilots Running', value: '23', delta: '3 in final phase', icon: <BarChart3 size={16} />, color: 'text-sky-400' },
    { label: 'Escrow Disbursed', value: escrowDisplay, delta: 'Across 18 pilots', icon: <IndianRupee size={16} />, color: 'text-amber-400' },
  ]

  return (
    <div className="min-h-screen bg-[#080c14] text-white font-sans">
      {/* Ambient gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[120px]" />
        <div className="absolute -top-20 right-0 w-[500px] h-[500px] bg-violet-900/15 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-emerald-900/10 rounded-full blur-[120px]" />
      </div>

      {/* Top Nav */}
      <header className="sticky top-0 z-50 border-b border-white/8 bg-[#080c14]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <CheckCircle2 size={16} className="text-white" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-white">InnovateGov</div>
              <div className="text-[10px] text-slate-500 font-medium tracking-wide">PUBLIC PROCUREMENT PLATFORM</div>
            </div>
          </div>

          <div className="hidden md:flex flex-1 max-w-xs items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 focus-within:border-indigo-500/50 focus-within:bg-white/8 transition-all">
            <Search size={13} className="text-slate-500 flex-shrink-0" />
            <input
              ref={searchRef}
              id="challenge-search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Escape' && setSearchQuery('')}
              placeholder="Search challenges, tags, departments…"
              className="flex-1 bg-transparent text-xs text-white placeholder-slate-600 outline-none"
              aria-label="Search challenges"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); searchRef.current?.focus() }}
                className="text-slate-500 hover:text-white transition-colors text-xs font-bold ml-1"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <RoleSwitcher role={role} onChange={setRole} />
            <button className="relative p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all">
              <Bell size={16} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-500" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-12 relative">
        {/* Pitch success toast */}
        {pitchToast && (
          <div className="fixed bottom-6 right-6 z-[200] flex items-start gap-3 px-5 py-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm shadow-2xl shadow-emerald-900/30 backdrop-blur-xl max-w-sm animate-in slide-in-from-bottom-4 duration-300">
            <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-emerald-400" />
            <div>
              <div className="font-bold text-emerald-200 mb-0.5">Proposal Submitted!</div>
              <div className="text-emerald-400/80 text-xs">
                AI match score: <span className="font-bold text-emerald-300">{pitchResult?.score ?? 0}%</span>
                {pitchResult && pitchResult.score >= 85 && ' — You\'re in the top 3 for this challenge.'}
              </div>
              {pitchResult?.reason && (
                <div className="text-emerald-500/70 text-[11px] mt-1.5 leading-relaxed line-clamp-3">
                  {pitchResult.reason}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hero banner */}
        <section className="rounded-2xl bg-gradient-to-br from-indigo-600/20 via-violet-600/10 to-transparent border border-indigo-500/20 p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMwLS42LjQtMSAxLTFzMSAuNCAxIDEtLjQgMS0xIDEtMS0uNC0xLTF6IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIi8+PC9nPjwvc3ZnPg==')] opacity-50" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs text-indigo-300 bg-indigo-500/15 border border-indigo-500/25 px-3 py-1 rounded-full mb-3 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                {role === 'govt' ? 'Govt Officer Dashboard' : 'Startup Founder Dashboard'}
              </div>
              <h1 className="text-3xl font-extrabold text-white leading-tight">
                {role === 'govt' ? 'Streamline Public Procurement' : 'Win Government Contracts with AI'}
              </h1>
              <p className="text-slate-400 mt-2 max-w-lg text-sm leading-relaxed">
                {role === 'govt'
                  ? 'Post challenges, let AI surface the best startups, run time-boxed pilots with milestone-gated escrow, and scale winners nationally.'
                  : 'Discover open government challenges matched to your profile. Submit pitches, track milestones, and get paid on approval.'}
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                id="post-challenge-btn"
                onClick={() => role === 'govt' && setPostModalOpen(true)}
                className={cn(
                  'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 shadow-lg active:scale-95',
                  role === 'govt'
                    ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                )}
              >
                {role === 'govt' ? 'Post New Challenge' : 'Browse All Challenges'}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* 4-Pillar Banner */}
        <section>
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Platform Lifecycle</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {PILLARS.map((p, i) => (
              <div key={p.label} className="relative group">
                {i < PILLARS.length - 1 && (
                  <div className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 hidden md:block">
                    <ArrowRight size={14} className="text-slate-600" />
                  </div>
                )}
                <div className={cn(
                  'rounded-2xl p-5 border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-all duration-300 hover:border-white/20 group-hover:shadow-xl',
                  `group-hover:${p.glow}`
                )}>
                  <div className={cn('w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-white mb-3 shadow-lg', p.color, p.glow)}>
                    {p.icon}
                  </div>
                  <div className="text-base font-bold text-white">{p.label}</div>
                  <div className="text-xs text-slate-400 font-semibold mt-0.5 mb-2">{p.sub}</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/[0.03] border border-white/10 p-5 hover:border-white/20 transition-all duration-200">
              <div className={cn('mb-2', s.color)}>{s.icon}</div>
              <div className="text-2xl font-bold text-white transition-all duration-500">{s.value}</div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">{s.label}</div>
              <div className="text-[11px] text-slate-600 mt-1">{s.delta}</div>
            </div>
          ))}
        </div>

        {/* ✨ Gemini AI Advisor — fully functional chatbot with live dashboard context */}
        <GeminiAssistant
          challenges={challenges}
          milestones={BBMP_MILESTONES}
          pilotName="AI Pothole Detection PoC · BBMP Bengaluru"
          pilotTotalBudget="₹75L"
          pilotDisbursed="₹18L"
          stats={{
            activeChallenges: activeChallengesCount,
            startupsRegistered: '1,240',
            pilotsRunning: '23',
            escrowDisbursed: escrowDisplay,
          }}
        />

        {/* Challenge Grid */}
        <ChallengeGrid
          role={role}
          challenges={filteredChallenges}
          onPitchSuccess={handlePitchSuccess}
          searchQuery={searchQuery}
        />

        {/* Milestone Tracker */}
        <MilestoneTracker onEscrowRelease={handleEscrowRelease} />

        <div className="h-8" />
      </main>

      {/* Post Challenge Modal */}
      <PostChallengeModal
        open={postModalOpen}
        onClose={() => setPostModalOpen(false)}
        onSubmit={handleNewChallenge}
      />
    </div>
  )
}
