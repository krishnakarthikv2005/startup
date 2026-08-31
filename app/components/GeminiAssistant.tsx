'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import {
  Sparkles, Send, Bot, User, Loader2,
  ChevronDown, ChevronUp, RotateCcw, Zap,
} from 'lucide-react'
import type { Challenge } from './ChallengeGrid'

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Message {
  role: 'user' | 'assistant'
  text: string
}

interface MilestoneContext {
  phase: string
  name: string
  amount: string
  dueDate: string
  status: string
}

export interface GeminiAssistantProps {
  challenges: Challenge[]
  milestones?: MilestoneContext[]
  pilotName?: string
  pilotTotalBudget?: string
  pilotDisbursed?: string
  stats?: {
    activeChallenges: string
    startupsRegistered: string
    pilotsRunning: string
    escrowDisbursed: string
  }
}

// ─── Suggested prompts based on real data ──────────────────────────────────────

const SUGGESTED_PROMPTS = [
  'Which challenge has the highest AI match?',
  'List all active challenges with budgets',
  'What is the current pilot milestone status?',
  'Which challenge is best for a smart mobility startup?',
]

// ─── Gemini badge ──────────────────────────────────────────────────────────────

const GEMINI_BADGE = (
  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-gradient-to-r from-violet-500/20 to-blue-500/20 border border-violet-500/30 text-violet-300">
    <Sparkles size={9} />
    Gemini
  </span>
)

// ─── Component ─────────────────────────────────────────────────────────────────

export function GeminiAssistant({
  challenges,
  milestones = [],
  pilotName = 'AI Pothole Detection PoC · BBMP Bengaluru',
  pilotTotalBudget = '₹75L',
  pilotDisbursed = '₹18L',
  stats = {
    activeChallenges: '47',
    startupsRegistered: '1,240',
    pilotsRunning: '23',
    escrowDisbursed: '₹4.7Cr',
  },
}: GeminiAssistantProps) {
  const [open, setOpen] = useState(true)
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Hi! I'm your Gemini AI Advisor. I have live access to ${challenges.length} active challenges, pilot milestones, and platform stats. Ask me anything — like "Which challenge has the highest AI match?" or "What is the escrow amount?"`,
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Build context object from live props
  const buildContext = () => ({
    challenges: challenges.map(c => ({
      title: c.title,
      dept: c.dept,
      location: c.location,
      budget: c.budget,
      duration: c.duration,
      matchScore: c.matchScore,
      status: c.status,
      proposals: c.proposals,
      tags: c.tags,
      description: c.description,
    })),
    milestones,
    pilotName,
    pilotTotalBudget,
    pilotDisbursed,
    stats,
  })

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return
    const trimmed = text.trim()
    // Snapshot history BEFORE state update to avoid duplication
    const historySnapshot = messages.map(m => ({ role: m.role, text: m.text }))
    setMessages(prev => [...prev, { role: 'user', text: trimmed }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          context: buildContext(),
        }),
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setMessages(prev => [
        ...prev,
        { role: 'assistant', text: data.reply || 'No response received.' },
      ])
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: 'Sorry, I ran into an error connecting to Gemini. Please try again.',
        },
      ])
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const resetChat = () => {
    setMessages([
      {
        role: 'assistant',
        text: `Hi! I'm your Gemini AI Advisor. I have live access to ${challenges.length} active challenges, pilot milestones, and platform stats. Ask me anything!`,
      },
    ])
    setInput('')
  }

  return (
    <section id="gemini-assistant">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Sparkles size={15} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">AI Advisor</h2>
              {GEMINI_BADGE}
            </div>
            <p className="text-[11px] text-slate-500">
              Powered by Google Gemini · Live dashboard data · {challenges.length} challenges loaded
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetChat}
            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/8 transition-all"
            title="Clear chat"
            aria-label="Clear chat history"
          >
            <RotateCcw size={13} />
          </button>
          <button
            onClick={() => setOpen(o => !o)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/8 transition-all"
            aria-label={open ? 'Collapse chat' : 'Expand chat'}
          >
            {open ? <><ChevronUp size={13} /> Collapse</> : <><ChevronDown size={13} /> Expand</>}
          </button>
        </div>
      </div>

      {open && (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0d0f1f] to-[#080c14] overflow-hidden shadow-2xl">

          {/* Message area */}
          <div className="h-80 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn('flex gap-2.5 items-start', msg.role === 'user' ? 'flex-row-reverse' : '')}
              >
                {/* Avatar */}
                <div
                  className={cn(
                    'flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center',
                    msg.role === 'assistant'
                      ? 'bg-gradient-to-br from-violet-500 to-blue-600 shadow-md shadow-violet-500/30'
                      : 'bg-white/10 border border-white/15'
                  )}
                >
                  {msg.role === 'assistant'
                    ? <Bot size={13} className="text-white" />
                    : <User size={13} className="text-slate-300" />}
                </div>

                {/* Bubble */}
                <div
                  className={cn(
                    'max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line',
                    msg.role === 'assistant'
                      ? 'bg-white/[0.06] border border-white/10 text-slate-200 rounded-tl-sm'
                      : 'bg-indigo-600/80 border border-indigo-500/40 text-white rounded-tr-sm'
                  )}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-2.5 items-start">
                <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-md shadow-violet-500/30">
                  <Bot size={13} className="text-white" />
                </div>
                <div className="px-3.5 py-3 rounded-2xl rounded-tl-sm bg-white/[0.06] border border-white/10 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggested prompts — shown only at start */}
          {messages.length <= 1 && (
            <div className="px-4 pb-3 flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map(p => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  disabled={loading}
                  className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-300 hover:bg-violet-500/20 hover:border-violet-500/40 transition-all disabled:opacity-40"
                >
                  <Zap size={10} />
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Input bar */}
          <div className="border-t border-white/8 p-3 flex items-center gap-3 bg-white/[0.02]">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 focus-within:border-violet-500/50 focus-within:bg-white/8 transition-all">
              <Sparkles size={12} className="text-violet-400 flex-shrink-0" />
              <input
                ref={inputRef}
                id="gemini-chat-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about challenges, budgets, match scores, milestones…"
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 outline-none"
                disabled={loading}
                aria-label="Chat input"
              />
            </div>
            <button
              id="gemini-send-btn"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-all shadow-lg shadow-violet-500/30 active:scale-95 flex-shrink-0"
              aria-label="Send message"
            >
              {loading
                ? <Loader2 size={14} className="text-white animate-spin" />
                : <Send size={14} className="text-white" />}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
