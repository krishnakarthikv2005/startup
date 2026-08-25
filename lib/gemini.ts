import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GEMINI_API_KEY || ''

let genAI: GoogleGenerativeAI | null = null

function getClient(): GoogleGenerativeAI {
  if (!genAI) {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set in environment variables')
    }
    genAI = new GoogleGenerativeAI(apiKey)
  }
  return genAI
}

/**
 * Generate a text embedding vector using Gemini text-embedding-004
 * Falls back to a deterministic mock when no API key is set
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!apiKey) {
    // Deterministic mock embedding based on text hash (for dev without API key)
    return generateMockEmbedding(text)
  }

  try {
    const client = getClient()
    const embeddingModel = client.getGenerativeModel({ model: 'text-embedding-004' })
    const result = await embeddingModel.embedContent(text)
    return result.embedding.values
  } catch (error) {
    console.warn('Gemini embedding failed, using mock:', error)
    return generateMockEmbedding(text)
  }
}

/**
 * Use Gemini Flash to evaluate a startup proposal against a challenge
 * Returns a structured match analysis
 */
export async function evaluateMatch(
  challengeText: string,
  proposalText: string,
  startupDomains: string[],
  trlLevel: string
): Promise<{ score: number; reason: string }> {
  if (!apiKey) {
    // Mock evaluation
    const score = 60 + Math.floor(Math.random() * 35)
    return {
      score,
      reason: `Mock evaluation: Startup domains (${startupDomains.join(', ')}) show ${score > 80 ? 'strong' : 'moderate'} alignment with the challenge requirements. TRL ${trlLevel} indicates readiness for pilot deployment.`,
    }
  }

  try {
    const client = getClient()
    const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `You are an expert government procurement evaluator for an Indian startup-government pilot program.

Challenge: ${challengeText}

Startup Proposal: ${proposalText}
Startup Domains: ${startupDomains.join(', ')}
Technology Readiness Level: ${trlLevel}

Evaluate the startup's fit for this government challenge and provide:
1. A match score from 0-100 (100 = perfect match)
2. A 2-3 sentence reason explaining the score

Respond in this exact JSON format:
{"score": <number>, "reason": "<string>"}`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return {
        score: Math.min(100, Math.max(0, Number(parsed.score))),
        reason: String(parsed.reason),
      }
    }

    throw new Error('Invalid JSON response from Gemini')
  } catch (error) {
    console.warn('Gemini match evaluation failed:', error)
    return {
      score: 70,
      reason: 'AI evaluation unavailable. Manual review recommended.',
    }
  }
}

/**
 * Summarize a problem statement into a concise RFP summary
 */
export async function summarizeProblemStatement(text: string): Promise<string> {
  if (!apiKey) {
    return text.slice(0, 200) + (text.length > 200 ? '...' : '')
  }

  try {
    const client = getClient()
    const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `Summarize the following government challenge problem statement into a crisp 2-3 sentence overview suitable for a startup innovation catalog. Be specific about the problem domain, impact, and expected outcome.

Problem Statement:
${text}

Summary:`

    const result = await model.generateContent(prompt)
    return result.response.text().trim()
  } catch (error) {
    console.warn('Gemini summarization failed:', error)
    return text.slice(0, 300) + (text.length > 300 ? '...' : '')
  }
}

// ─── Mock Embedding (deterministic, no API key needed) ────────────────────────

function generateMockEmbedding(text: string): number[] {
  const dims = 768
  const seed = hashString(text)
  const rng = seededRandom(seed)
  const vec = Array.from({ length: dims }, () => rng() * 2 - 1)
  // Normalize
  const magnitude = Math.sqrt(vec.reduce((s, v) => s + v * v, 0))
  return vec.map(v => v / magnitude)
}

function hashString(str: string): number {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i)
  }
  return Math.abs(hash)
}

function seededRandom(seed: number) {
  let s = seed
  return function () {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}
