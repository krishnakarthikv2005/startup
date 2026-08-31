import { NextRequest } from 'next/server'
import { evaluateMatch } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { challengeText, proposalText, startupDomains, trlLevel } = body

    if (!challengeText || !proposalText) {
      return Response.json(
        { error: 'challengeText and proposalText are required' },
        { status: 400 }
      )
    }

    const result = await evaluateMatch(
      challengeText,
      proposalText,
      startupDomains ?? [],
      trlLevel ?? 'TRL_5'
    )

    return Response.json(result)
  } catch (error) {
    console.error('AI match route error:', error)
    return Response.json(
      { score: 70, reason: 'AI evaluation temporarily unavailable. Manual review recommended.' },
      { status: 200 }
    )
  }
}
