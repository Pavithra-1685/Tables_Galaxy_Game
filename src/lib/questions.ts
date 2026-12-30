import { TABLES } from '../types'
import type { Question } from '../types'

/** Fisher-Yates shuffle that doesn't mutate the input array. */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Build 4 multiple-choice options: the answer plus 3 believable near-misses. */
export function createChoices(
  answer: number,
  factorA: number,
  factorB: number,
  rng: () => number = Math.random,
): number[] {
  const distractors = [
    answer + factorA,
    answer - factorA,
    answer + factorB,
    answer - factorB,
    answer + 1,
    answer - 1,
    answer + 2,
    answer - 2,
    answer + 10,
    answer - 10,
    factorA * (factorB + 1),
    factorA * Math.max(1, factorB - 1),
  ]

  const unique = new Set<number>()
  for (const candidate of shuffle(distractors, rng)) {
    if (candidate > 0 && candidate !== answer) {
      unique.add(candidate)
    }
    if (unique.size === 3) break
  }

  // Fallback for very small answers where few distinct positive distractors exist.
  let filler = 1
  while (unique.size < 3) {
    if (filler !== answer) unique.add(filler)
    filler++
  }

  return shuffle([answer, ...unique], rng)
}

/** Generate one question with shuffled answer choices. */
export function buildQuestion(
  factorA: number,
  factorB: number,
  id: string,
  rng: () => number = Math.random,
): Question {
  const answer = factorA * factorB
  return {
    id,
    factorA,
    factorB,
    answer,
    choices: createChoices(answer, factorA, factorB, rng),
    reason: 'reinforce',
    familiarity: 'unseen',
  }
}

/**
 * Generate a set of unique multiplication questions from the chosen tables.
 * Factors 1-12 are used, and ~30% of questions flip the factor order so
 * children practise both `3 x 7` and `7 x 3`.
 */
export function generateQuestions(
  tables: readonly number[],
  count: number,
  rng: () => number = Math.random,
): Question[] {
  const selected = tables.length > 0 ? [...new Set(tables)] : [...TABLES]
  const pairs: Array<[number, number]> = []

  for (const table of selected) {
    for (let n = 1; n <= 12; n++) {
      pairs.push([table, n])
    }
  }

  const questions: Question[] = []
  let pool = shuffle(pairs, rng)
  let cursor = 0

  while (questions.length < count) {
    if (cursor >= pool.length) {
      pool = shuffle(pairs, rng)
      cursor = 0
    }

    const [table, n] = pool[cursor++]
    const flip = rng() < 0.3
    const factorA = flip ? n : table
    const factorB = flip ? table : n
    questions.push(buildQuestion(factorA, factorB, `q-${questions.length}`, rng))
  }

  return questions
}

/** 3 stars at 90%+, 2 at 70%+, 1 at 50%+, otherwise 0. */
export function starsForScore(percent: number): number {
  if (percent >= 90) return 3
  if (percent >= 70) return 2
  if (percent >= 50) return 1
  return 0
}
