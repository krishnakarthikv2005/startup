/**
 * Cosine similarity and vector ranking utilities for semantic startup matching
 */

/**
 * Compute cosine similarity between two vectors (range: -1 to 1)
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error(`Vector dimension mismatch: ${vecA.length} vs ${vecB.length}`)
  }

  let dot = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  if (denom === 0) return 0
  return dot / denom
}

/**
 * Convert cosine similarity (-1 to 1) to a 0-100 match score
 */
export function similarityToScore(similarity: number): number {
  return Math.round(((similarity + 1) / 2) * 100)
}

export interface RankedItem<T> {
  item: T
  similarity: number
  score: number
}

/**
 * Rank a list of items by their vector similarity to a query vector
 * Returns sorted descending by similarity
 */
export function rankByVector<T>(
  queryVec: number[],
  items: Array<{ embedding: number[]; data: T }>,
  topK: number = 3
): RankedItem<T>[] {
  const ranked = items
    .map(({ embedding, data }) => {
      const similarity = cosineSimilarity(queryVec, embedding)
      return {
        item: data,
        similarity,
        score: similarityToScore(similarity),
      }
    })
    .sort((a, b) => b.similarity - a.similarity)

  return ranked.slice(0, topK)
}

/**
 * Parse a pgvector string like "[0.1,0.2,...]" into a number array
 */
export function parseVectorString(vectorStr: string): number[] {
  try {
    const cleaned = vectorStr.replace(/^\[/, '').replace(/\]$/, '')
    return cleaned.split(',').map(Number)
  } catch {
    return []
  }
}
