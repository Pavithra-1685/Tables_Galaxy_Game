import { describe, expect, it } from 'vitest'
import { TABLES } from '../types'
import { buildQuestion, createChoices, generateQuestions, starsForScore } from './questions'

/** Deterministic pseudo-random generator for repeatable tests. */
function seededRng(seed: number): () => number {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}

describe('createChoices', () => {
  it('returns four unique positive choices including the answer', () => {
    const choices = createChoices(42, 6, 7, seededRng(1))
    expect(choices).toHaveLength(4)
    expect(new Set(choices).size).toBe(4)
    expect(choices).toContain(42)
    expect(choices.every((n) => n > 0)).toBe(true)
  })
})

describe('buildQuestion', () => {
  it('computes the product and matching choices', () => {
    const question = buildQuestion(7, 8, 'q-0', seededRng(3))
    expect(question.answer).toBe(56)
    expect(question.choices).toContain(56)
  })
})

describe('generateQuestions', () => {
  it('generates the requested number of unique questions', () => {
    const questions = generateQuestions([2, 3], 10, seededRng(7))
    expect(questions).toHaveLength(10)
    const ids = new Set(questions.map((q) => `${q.factorA}x${q.factorB}`))
    expect(ids.size).toBe(10)
    for (const q of questions) {
      expect(q.answer).toBe(q.factorA * q.factorB)
      expect(q.choices).toContain(q.answer)
      expect(q.factorB).toBeGreaterThanOrEqual(1)
      expect(q.factorB).toBeLessThanOrEqual(12)
    }
  })

  it('handles counts larger than the available unique pairs', () => {
    expect(generateQuestions([2], 20, seededRng(9))).toHaveLength(20)
  })

  it('defaults to all tables when none are selected', () => {
    const questions = generateQuestions([], 5, seededRng(11))
    expect(questions).toHaveLength(5)
    const tables = new Set(questions.map((q) => q.factorA === 1 ? q.factorB : q.factorA))
    for (const table of tables) expect(TABLES).toContain(table as (typeof TABLES)[number])
  })
})

describe('starsForScore', () => {
  it('awards stars by accuracy threshold', () => {
    expect(starsForScore(100)).toBe(3)
    expect(starsForScore(90)).toBe(3)
    expect(starsForScore(89)).toBe(2)
    expect(starsForScore(70)).toBe(2)
    expect(starsForScore(50)).toBe(1)
    expect(starsForScore(0)).toBe(0)
  })
})
