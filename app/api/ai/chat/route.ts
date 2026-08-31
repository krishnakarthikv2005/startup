import { NextRequest } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GEMINI_API_KEY || ''

// ─── Build dynamic system prompt from real project data ────────────────────────
function buildSystemPrompt(context: AppContext): string {
  const challengeList = context.challenges
    .map(
      (c, i) =>
        `  ${i + 1}. "${c.title}" — Dept: ${c.dept}, Location: ${c.location}, Budget: ${c.budget}, Duration: ${c.duration}, AI Match: ${c.matchScore}%, Status: ${c.status}, Proposals: ${c.proposals}, Tags: ${c.tags.join(', ')}\n     Description: ${c.description}`
    )
    .join('\n')

  const milestoneList = context.milestones
    .map(
      (m) =>
        `  - ${m.phase} "${m.name}": Amount ${m.amount}, Due ${m.dueDate}, Status: ${m.status}`
    )
    .join('\n')

  return `You are an AI Advisor for InnovateGov — India's startup-government public procurement platform.
You have access to the LIVE dashboard data shown below. Use it to answer questions accurately and concisely.
Always be conversational and support follow-up questions using prior context.
Keep answers to 2-4 sentences unless a detailed breakdown is requested.
Use ₹ for Indian Rupees. Reference DPIIT, TRL levels, GeM portal, Startup India where relevant.

═══ LIVE PLATFORM DATA ═══

PLATFORM STATS:
- Active Challenges: ${context.stats.activeChallenges}
- Startups Registered: ${context.stats.startupsRegistered}
- Pilots Running: ${context.stats.pilotsRunning}
- Escrow Disbursed: ${context.stats.escrowDisbursed}

ACTIVE GOVERNMENT CHALLENGES (${context.challenges.length} total):
${challengeList}

ACTIVE PILOT — Milestone Tracker:
Pilot: ${context.pilotName}
Total Budget: ${context.pilotTotalBudget} | Disbursed: ${context.pilotDisbursed}
Milestones:
${milestoneList}

═══ HOW TO USE THIS PLATFORM ═══
- Govt Officers: Post challenges → AI surfaces best-matched startups → Run time-boxed pilots → Milestone escrow releases funds
- Startups: Browse AI-matched challenges → Submit pitch (DPIIT number required) → Track milestones → Get paid on approval
- AI Matching: Gemini embeddings compare startup domain/TRL/pitch against challenge requirements; score ≥ 80% = strong match
- Escrow: Funds locked at pilot start, released only after govt officer approves each milestone
- DPIIT Recognition: Apply at startupindia.gov.in; takes 2-3 weeks; required to pitch on InnovateGov
- TRL Levels: TRL 1 (research) to TRL 9 (production-ready); govt pilots typically need TRL 5-7`
}

interface ChallengeContext {
  title: string
  dept: string
  location: string
  budget: string
  duration: string
  matchScore: number
  status: string
  proposals: number
  tags: string[]
  description: string
}

interface MilestoneContext {
  phase: string
  name: string
  amount: string
  dueDate: string
  status: string
}

interface AppContext {
  challenges: ChallengeContext[]
  milestones: MilestoneContext[]
  pilotName: string
  pilotTotalBudget: string
  pilotDisbursed: string
  stats: {
    activeChallenges: string
    startupsRegistered: string
    pilotsRunning: string
    escrowDisbursed: string
  }
}

// ─── Fallback mock responses (used when no API key) ────────────────────────────
function getMockResponse(message: string, context: AppContext, prevReplies: number): string {
  const lower = message.toLowerCase()
  const challenges = context.challenges

  // Highest AI match
  if (lower.includes('highest') && (lower.includes('match') || lower.includes('score') || lower.includes('ai'))) {
    const top = [...challenges].sort((a, b) => b.matchScore - a.matchScore)[0]
    return `${top.title} has the highest AI match at ${top.matchScore}%, with a pilot budget of ${top.budget} and a duration of ${top.duration}.`
  }

  // Lowest AI match
  if (lower.includes('lowest') && lower.includes('match')) {
    const bottom = [...challenges].sort((a, b) => a.matchScore - b.matchScore)[0]
    return `${bottom.title} has the lowest AI match at ${bottom.matchScore}%, with a budget of ${bottom.budget}.`
  }

  // Budget questions for specific challenge
  const budgetMatch = challenges.find(c =>
    lower.includes(c.title.toLowerCase().split('—')[0].trim().toLowerCase().split(' ').slice(0, 3).join(' '))
    || lower.includes(c.dept.toLowerCase().split(' ').slice(0, 2).join(' '))
  )
  if (budgetMatch && (lower.includes('budget') || lower.includes('cost') || lower.includes('crore') || lower.includes('how much'))) {
    return `The pilot budget for "${budgetMatch.title}" is ${budgetMatch.budget} with a duration of ${budgetMatch.duration}.`
  }

  // IoT challenges
  if (lower.includes('iot')) {
    const iotChallenges = challenges.filter(c => c.tags.some(t => t.toLowerCase().includes('iot')))
    if (iotChallenges.length) {
      return `${iotChallenges.length} challenge(s) are tagged with IoT: ${iotChallenges.map(c => `"${c.title}" (${c.budget})`).join(', ')}.`
    }
  }

  // AI/ML challenges
  if (lower.includes('ai') || lower.includes('machine learning') || lower.includes('ml')) {
    const aiChallenges = challenges.filter(c => c.tags.some(t => t.toLowerCase().includes('ai') || t.toLowerCase().includes('ml')))
    if (aiChallenges.length) {
      return `${aiChallenges.length} challenge(s) involve AI/ML: ${aiChallenges.map(c => `"${c.title}" (${c.matchScore}% match)`).join(', ')}.`
    }
  }

  // Active challenges count
  if (lower.includes('how many') || (lower.includes('count') && lower.includes('challenge'))) {
    return `There are currently ${context.stats.activeChallenges} active government challenges on the platform. The dashboard is showing ${challenges.length} challenges.`
  }

  // Escrow / disbursed amount
  if (lower.includes('escrow') || lower.includes('disbursed') || lower.includes('disburs')) {
    return `Total escrow disbursed across all pilots is ${context.stats.escrowDisbursed}. The active BBMP pilot has disbursed ${context.pilotDisbursed} out of ${context.pilotTotalBudget} total budget.`
  }

  // Milestone / pilot status
  if (lower.includes('milestone') || lower.includes('pilot status') || lower.includes('phase')) {
    const review = context.milestones.filter(m => m.status === 'review')
    const paid = context.milestones.filter(m => m.status === 'paid' || m.status === 'disbursed')
    const pending = context.milestones.filter(m => m.status === 'pending')
    return `The active pilot (${context.pilotName}) has ${paid.length} completed milestone(s), ${review.length} under govt review, and ${pending.length} pending. ${review.length > 0 ? `"${review[0].name}" (${review[0].amount}) is currently awaiting your approval.` : ''}`
  }

  // Smart mobility / specific domain startup fit
  if (lower.includes('smart mobility') || lower.includes('mobility startup') || lower.includes('bus') || lower.includes('transit')) {
    const ch = challenges.find(c => c.title.toLowerCase().includes('mobility') || c.title.toLowerCase().includes('bus'))
    if (ch) return `"${ch.title}" is the best fit for a smart mobility startup — ${ch.matchScore}% AI match, budget ${ch.budget}, duration ${ch.duration}. It requires AI/ML + IoT expertise for real-time fleet prediction.`
  }

  // Energy / grid startup fit
  if (lower.includes('energy') || lower.includes('solar') || lower.includes('grid') || lower.includes('microgrid')) {
    const ch = challenges.find(c => c.title.toLowerCase().includes('tangedco') || c.title.toLowerCase().includes('microgrid') || c.tags.some(t => t.toLowerCase().includes('energy')))
    if (ch) return `"${ch.title}" suits an energy-tech startup — ${ch.matchScore}% AI match, budget ${ch.budget}. Requires DER balancing and solar+storage ML expertise at TRL 6+.`
  }

  // Water / IoT sensors
  if (lower.includes('water') || lower.includes('sensor') || lower.includes('leak')) {
    const ch = challenges.find(c => c.title.toLowerCase().includes('water') || c.tags.some(t => t.toLowerCase().includes('sensor')))
    if (ch) return `"${ch.title}" is ideal for IoT sensor startups — ${ch.matchScore}% AI match, budget ${ch.budget}, duration ${ch.duration}. Focus on acoustic leak detection and ML anomaly models.`
  }

  // All challenges summary
  if (lower.includes('list') || lower.includes('all challenge') || lower.includes('show challenge')) {
    return challenges.map((c, i) => `${i + 1}. ${c.title} — ${c.matchScore}% match, ${c.budget}, ${c.status}`).join('\n')
  }

  // DPIIT
  if (lower.includes('dpiit') || lower.includes('register') || lower.includes('recognition')) {
    return "DPIIT recognition is mandatory on InnovateGov. Apply at startupindia.gov.in — takes 2–3 weeks. Your DPIIT number unlocks tax benefits, GeM portal access, and the ability to pitch on InnovateGov."
  }

  // TRL
  if (lower.includes('trl') || lower.includes('technology readiness')) {
    return "TRL ranges from TRL 1 (basic research) to TRL 9 (production-ready). Government pilots on InnovateGov typically require TRL 5–7. Validate your solution in a relevant environment before applying."
  }

  // Apply / how to
  if (lower.includes('how') && (lower.includes('apply') || lower.includes('submit') || lower.includes('pitch'))) {
    return "Switch to Startup Founder View → browse challenge cards → click 'Submit Pilot Pitch' → enter your startup name, DPIIT number, and a 20+ character pitch summary. Gemini will compute your AI match score instantly on submission."
  }

  // Escrow process / milestone payment
  if (lower.includes('payment') || lower.includes('how') && lower.includes('escrow') || lower.includes('how') && lower.includes('pay')) {
    return "Milestone escrow works in 3 steps: (1) Startup submits proof of work, (2) Govt officer reviews and approves, (3) Escrow automatically releases the milestone amount to the startup. Each approved milestone creates a signed ledger entry."
  }

  const defaults = [
    `I have live access to ${challenges.length} active challenges, pilot milestones, and platform stats. Ask me anything — like "Which challenge has the highest AI match?" or "What is the escrow amount?"`,
    `There are ${context.stats.activeChallenges} active challenges and ${context.stats.startupsRegistered} registered startups on InnovateGov. What would you like to know more about?`,
    "I can answer questions about challenges, budgets, AI match scores, milestone status, escrow, or how to apply. Try asking something specific!",
  ]
  return defaults[prevReplies % defaults.length]
}

// ─── Route Handler ──────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, history = [], context } = body as {
      message: string
      history: { role: string; text: string }[]
      context: AppContext
    }

    if (!message || typeof message !== 'string') {
      return Response.json({ error: 'message is required' }, { status: 400 })
    }

    // Use smart mock if no API key
    if (!apiKey) {
      await new Promise(r => setTimeout(r, 500))
      const prevReplies = history.filter(h => h.role === 'assistant').length
      return Response.json({ reply: getMockResponse(message, context, prevReplies) })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: buildSystemPrompt(context),
    })

    // Gemini requires history to start with a 'user' turn
    const firstUserIdx = history.findIndex(h => h.role === 'user')
    const validHistory = firstUserIdx >= 0 ? history.slice(firstUserIdx) : []

    const chat = model.startChat({
      history: validHistory.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }],
      })),
    })

    const result = await chat.sendMessage(message)
    const reply = result.response.text().trim()

    return Response.json({ reply })
  } catch (error) {
    console.error('AI chat route error:', error)
    return Response.json(
      { reply: "I'm having trouble connecting to Gemini right now. Please try again in a moment." },
      { status: 200 }
    )
  }
}
