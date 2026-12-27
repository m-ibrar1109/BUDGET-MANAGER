import { categories } from '../data/categories'
// (no type imports needed)

export interface CategorizationResult {
  category: string // category id
  confidence: number // 0 - 1
  matched: string | null // matched keyword, for display
}

/**
 * Smart auto-categorizer.
 *
 * Rules:
 *  - Normalized keywords are matched against the lowercased title/note using
 *    word-boundary-aware substring matching (so "cafe" won't match "cafeteria"
 *    unless explicitly intended; longer phrases win via longest-match-first).
 *  - The category with the highest summed keyword score wins.
 *  - Confidence scales with how specific and how many distinct keywords matched.
 *  - If nothing matches, falls back to "other" with low confidence.
 */
export function categorizeTransaction(
  text: string,
  options: { minConfidence?: number } = {},
): CategorizationResult {
  const { minConfidence = 0.34 } = options
  const input = text.toLowerCase()

  if (!input.trim()) {
    return { category: 'other', confidence: 0.1, matched: null }
  }

  const candidates: { category: string; score: number; matched: string | null }[] = []
  let bestScore = 0

  for (const category of categories) {
    let categoryScore = 0
    let matched: string | null = null
    let matches = 0

    // Longest first so multi-word phrases take priority.
    const keywords = [...category.keywords].sort((a, b) => b.length - a.length)

    for (const keyword of keywords) {
      if (keyword.length === 0) continue
      if (matchesKeyword(input, keyword)) {
        // Longer keyword = more specific = higher weight.
        const weight = Math.min(1, keyword.length / 12)
        categoryScore += weight
        matches += 1
        if (!matched || keyword.length > matched.length) matched = keyword
      }
    }

    if (matches > 0) {
      // Sum of weights, capped for diminishing returns on many hits.
      const score = Math.min(1.2, categoryScore + Math.log2(1 + matches) * 0.25)
      bestScore = Math.max(bestScore, score)
      candidates.push({ category: category.id, score, matched })
    }
  }

  if (candidates.length === 0) {
    return { category: 'other', confidence: 0.05, matched: null }
  }

  // Winner is highest score; tie-break toward earlier definition (Food, Transport...).
  candidates.sort((a, b) => b.score - a.score)
  const winner = candidates[0]

  // Confidence: 0.5 at minimal score, up to 0.99 for strong matches.
  const confidence = Math.min(
    0.99,
    0.5 + winner.score * 0.45,
  )

  if (confidence < minConfidence) {
    return { category: 'other', confidence, matched: winner.matched }
  }

  return { category: winner.category, confidence, matched: winner.matched }
}

/**
 * Word-boundary-aware matching. Matches if the keyword appears as a whole
 * phrase inside the text, allowing adjacent punctuation.
 */
function matchesKeyword(input: string, keyword: string): boolean {
  if (keyword.length === 0) return false

  // Direct substring handles multi-word keywords naturally.
  const idx = input.indexOf(keyword)
  if (idx === -1) return false

  const before = idx > 0 ? input[idx - 1] : ' '
  const after = idx + keyword.length < input.length ? input[idx + keyword.length] : ' '

  // Word boundary: previous/next char must not be a letter, digit, or underscore.
  const isWordChar = (ch: string) => /[a-z0-9_]/.test(ch)
  if (isWordChar(before) || isWordChar(after)) {
    // Allow hyphenated tokens like "check-up" but reject "cafe" inside "cafeteria".
    // Check if the keyword is part of a compound that should still match, e.g.
    // "mobile recharge" inside "mobile recharge card" — after char is space, fine.
    return false
  }
  return true
}

export function getSuggestedCategory(
  title: string,
  note?: string,
): CategorizationResult {
  return categorizeTransaction(`${title} ${note ?? ''}`)
}
