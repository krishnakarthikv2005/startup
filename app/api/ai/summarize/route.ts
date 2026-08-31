import { NextRequest } from 'next/server'
import { summarizeProblemStatement } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text } = body

    if (!text || typeof text !== 'string') {
      return Response.json({ error: 'text is required' }, { status: 400 })
    }

    const summary = await summarizeProblemStatement(text)
    return Response.json({ summary })
  } catch (error) {
    console.error('AI summarize route error:', error)
    return Response.json(
      { error: 'Summarization failed' },
      { status: 500 }
    )
  }
}
