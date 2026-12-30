import type { Familiarity, Question, SelectionReason } from '../types'

/** Build a recall question (no answer options — the child enters the product). */
export function buildQuestion(
  factorA: number,
  factorB: number,
  id: string,
  reason: SelectionReason = 'reinforce',
  familiarity: Familiarity = 'unseen',
): Question {
  return {
    id,
    factorA,
    factorB,
    answer: factorA * factorB,
    reason,
    familiarity,
  }
}

/** Star rating for a completed mission. */
export function starsForScore(percent: number): number {
  if (percent >= 90) return 3
  if (percent >= 70) return 2
  if (percent >= 50) return 1
  return 0
}
