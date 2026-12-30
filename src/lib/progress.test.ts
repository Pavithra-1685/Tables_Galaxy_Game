import { describe, expect, it } from 'vitest'
import type { SessionResult } from '../types'
import { emptyProgress, withResult } from './progress'

function makeResult(correct: number, total: number, tables: number[], stars: number): SessionResult {
  return {
    mode: 'quiz',
    tables,
    answers: [],
    correct,
    total,
    bestStreak: 3,
    stars,
    elapsedSeconds: 30,
  }
}

describe('withResult', () => {
  it('tracks best score and stars for single-table sessions', () => {
    const first = withResult(emptyProgress(), makeResult(6, 10, [3], 1))
    expect(first.tables[3]).toEqual({ bestScore: 60, stars: 1, sessions: 1 })

    const second = withResult(first, makeResult(10, 10, [3], 3))
    expect(second.tables[3]).toEqual({ bestScore: 100, stars: 3, sessions: 2 })

    // A weaker attempt must not lower the best score or stars.
    const third = withResult(second, makeResult(2, 10, [3], 0))
    expect(third.tables[3]).toEqual({ bestScore: 100, stars: 3, sessions: 3 })
    expect(third.totalSessions).toBe(3)
  })

  it('updates global totals for mixed-table sessions without per-table stats', () => {
    const next = withResult(emptyProgress(), makeResult(4, 5, [2, 3, 4], 2))
    expect(next.tables).toEqual({})
    expect(next.totalSessions).toBe(1)
    expect(next.totalCorrect).toBe(4)
    expect(next.totalAnswered).toBe(5)
  })
})
