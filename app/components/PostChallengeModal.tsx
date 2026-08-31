'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { X, Building2, FileText, IndianRupee, Clock, Tag, Loader2, CheckCircle2 } from 'lucide-react'

const DOMAINS = [
  'Smart City', 'HealthTech', 'Cleantech', 'AgriTech', 'Urban Mobility',
  'Water Management', 'Energy Grid', 'Education', 'Waste Management', 'Cybersecurity',
]

export interface NewChallenge {
  id: string
  dept: string
  title: string
  domain: string
  budget: string
  duration: string
  description: string
  status: 'Newly Posted'
  matchScore: number
  tags: string[]
  location: string
  proposals: number
}

interface PostChallengeModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (challenge: NewChallenge) => void
}

export function PostChallengeModal({ open, onClose, onSubmit }: PostChallengeModalProps) {
  const [form, setForm] = useState({
    dept: '',
    title: '',
    domain: '',
    budget: '',
    duration: '',
    description: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Partial<typeof form>>({})
  const firstInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setTimeout(() => firstInputRef.current?.focus(), 100)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const validate = () => {
    const e: Partial<typeof form> = {}
    if (!form.dept.trim()) e.dept = 'Required'
    if (!form.title.trim()) e.title = 'Required'
    if (!form.domain) e.domain = 'Required'
    if (!form.budget.trim()) e.budget = 'Required'
    if (!form.duration.trim()) e.duration = 'Required'
    if (form.description.trim().length < 30) e.description = 'Min 30 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1200))
    const newChallenge: NewChallenge = {
      id: `c-${Date.now()}`,
      dept: form.dept,
      title: form.title,
      domain: form.domain,
      budget: `₹${form.budget}`,
      duration: `${form.duration} days`,
      description: form.description,
      status: 'Newly Posted',
      matchScore: Math.floor(Math.random() * 15) + 80,
      tags: [form.domain, 'GovTech'],
      location: 'India',
      proposals: 0,
    }
    onSubmit(newChallenge)
    setSubmitting(false)
    setForm({ dept: '', title: '', domain: '', budget: '', duration: '', description: '' })
    setErrors({})
    onClose()
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-challenge-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0e1422] border border-white/12 shadow-2xl shadow-black/50 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-white/8 bg-[#0e1422]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Building2 size={15} className="text-white" />
            </div>
            <div>
              <h2 id="post-challenge-title" className="text-sm font-bold text-white">Post New Challenge</h2>
              <p className="text-[11px] text-slate-500">Govt Officer · InnovateGov</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/8 transition-all"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Dept + Title */}
          <div className="grid grid-cols-1 gap-4">
            <Field
              label="Department Name"
              icon={<Building2 size={13} />}
              error={errors.dept}
            >
              <input
                ref={firstInputRef}
                value={form.dept}
                onChange={e => setForm(f => ({ ...f, dept: e.target.value }))}
                placeholder="e.g. Greater Chennai Corporation"
                className={inputCls(!!errors.dept)}
              />
            </Field>

            <Field label="Challenge Title" icon={<FileText size={13} />} error={errors.title}>
              <input
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Smart Traffic Signal Optimisation"
                className={inputCls(!!errors.title)}
              />
            </Field>
          </div>

          {/* Domain */}
          <Field label="Domain" icon={<Tag size={13} />} error={errors.domain}>
            <select
              value={form.domain}
              onChange={e => setForm(f => ({ ...f, domain: e.target.value }))}
              className={cn(inputCls(!!errors.domain), 'appearance-none')}
            >
              <option value="">Select domain…</option>
              {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>

          {/* Budget + Duration */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Budget (INR Lakhs)" icon={<IndianRupee size={13} />} error={errors.budget}>
              <input
                type="number"
                min="1"
                value={form.budget}
                onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                placeholder="e.g. 240"
                className={inputCls(!!errors.budget)}
              />
            </Field>
            <Field label="Pilot Duration (Days)" icon={<Clock size={13} />} error={errors.duration}>
              <input
                type="number"
                min="1"
                value={form.duration}
                onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
                placeholder="e.g. 180"
                className={inputCls(!!errors.duration)}
              />
            </Field>
          </div>

          {/* Description */}
          <Field label="Problem Description" icon={<FileText size={13} />} error={errors.description}>
            <textarea
              rows={4}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Describe the problem statement, expected outcomes, and success metrics…"
              className={cn(inputCls(!!errors.description), 'resize-none')}
            />
          </Field>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm font-medium hover:bg-white/5 hover:text-white transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold transition-all shadow-lg shadow-indigo-600/30 active:scale-95"
            >
              {submitting ? (
                <><Loader2 size={14} className="animate-spin" /> Publishing…</>
              ) : (
                <><CheckCircle2 size={14} /> Publish Challenge</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, icon, error, children }: {
  label: string
  icon: React.ReactNode
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 mb-1.5">
        <span className="text-indigo-400">{icon}</span>
        {label}
        {error && <span className="ml-auto text-red-400 font-normal">{error}</span>}
      </label>
      {children}
    </div>
  )
}

function inputCls(hasError: boolean) {
  return cn(
    'w-full px-3 py-2.5 rounded-xl bg-white/5 border text-sm text-white placeholder-slate-600 outline-none transition-all duration-200',
    'focus:bg-white/8 focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30',
    hasError ? 'border-red-500/50' : 'border-white/10 hover:border-white/20'
  )
}
