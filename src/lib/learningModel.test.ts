import { describe, expect, it } from 'vitest'
import {
  TOTAL_FACTS,
  allFactKeys,
  buildAnalytics,
  buildForecast,
  classifyFamiliarity,
  classifyReason,
  createFactMemory,
  factKey,
  relatedFacts,
  recordSession,
  retentionProbability,
  selectAdaptiveQuestions,
  updateMemoryWithAnswer,
} from './learningModel'
import { emptyProgress } from './progress'
import { emptyLearningState } from './learningModel'
import type { AnswerRecord, FactMemory, Question, SessionResult } from '../types'

const NOW = 1_800_000_000_000
const DAY = 86_400_000

function seededRng(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

function makeQuestion(a: number, b: number): Question {
  return {
    id: `q-${a}-${b}`,
    factorA: a,
    factorB: b,
    answer: a * b,
    choices: [a * b, a * b + 1, a * b + 2, a * b + 3],
    reason: 'new',
    familiarity: 'unseen',
  }
}

function makeAnswer(a: number, b: number, correct: boolean, responseMs = 3000): AnswerRecord {
  const question = makeQuestion(a, b)
  return {
    question,
    given: correct ? question.answer : question.answer + 1,
    correct,
    timedOut: false,
    responseMs,
    familiarityAtAsk: 'unseen',
    reason: 'new',
  }
}

function memoryAfter(key: string, results: boolean[], at = NOW): FactMemory {
  const [a, b] = key.split('x').map(Number)
  let mem = createFactMemory(a, b)
  results.forEach((correct, i) => {
    mem = updateMemoryWithAnswer(
      { [key]: mem },
      makeAnswer(a, b, correct),
      at + i * 6000,
    )[key]
  })
  return mem
}

describe('canonical fact memory', () => {
  it('treats reversed factor orders as the same fact', () => {
    expect(factKey(3, 7)).toBe('3x7')
    expect(factKey(7, 3)).toBe('3x7')
    expect(allFactKeys()).toHaveLength(TOTAL_FACTS)
    expect(TOTAL_FACTS).toBe(77)
  })

  it('tracks which factor order was practised', () => {
    let mem = updateMemoryWithAnswer({}, makeAnswer(3, 7, true), NOW)['3x7']
    expect(mem.seenOrders).toEqual({ forward: true, reverse: false })
    mem = updateMemoryWithAnswer({ '3x7': mem }, makeAnswer(7, 3, true), NOW + 1000)['3x7']
    expect(mem.seenOrders).toEqual({ forward: true, reverse: true })
  })

  it('builds familiarity from streaks and accuracy', () => {
    expect(classifyFamiliarity(createFactMemory(3, 7), NOW)).toBe('unseen')
    expect(classifyFamiliarity(memoryAfter('3x7', [false, true]), NOW)).toBe('unfamiliar')
    expect(classifyFamiliarity(memoryAfter('3x7', [true, true]), NOW)).toBe('learning')
    expect(classifyFamiliarity(memoryAfter('3x7', [true, true, true, true]), NOW)).toBe('familiar')
    expect(classifyFamiliarity(memoryAfter('3x7', Array(6).fill(true)), NOW)).toBe('mastered')
  })

  it('decays retention over time and resets stability on a lapse', () => {
    const learned = memoryAfter('3x7', [true, true, true], NOW)
    expect(retentionProbability(learned, NOW + DAY)).toBeLessThan(retentionProbability(learned, NOW))
    const lapsed = updateMemoryWithAnswer({ '3x7': learned }, makeAnswer(3, 7, false), NOW + DAY)['3x7']
    expect(lapsed.stabilityDays).toBeLessThan(learned.stabilityDays)
    expect(lapsed.dueAt - (NOW + DAY)).toBeLessThan(5 * 60_000)
    expect(classifyReason(lapsed, lapsed.dueAt)).toBe('due')
  })
})

describe('adaptive question selection', () => {
  it('prioritises unseen and weak facts over mastered ones', () => {
    const memories: Record<string, FactMemory> = {}
    // Make 2x2..2x5 mastered, leave 2x6..2x12 unseen.
    for (const b of [2, 3, 4, 5]) {
      memories[`2x${b}`] = memoryAfter(`2x${b}`, Array(6).fill(true))
    }
    const questions = selectAdaptiveQuestions(memories, [2], 10, NOW, seededRng(5))
    expect(questions).toHaveLength(10)
    const focus = questions.filter((q) => q.reason !== 'reinforce')
    expect(focus.length).toBeGreaterThanOrEqual(8)
    const masteredShown = questions.filter((q) => q.factorA === 2 && q.factorB <= 5)
    expect(masteredShown.length).toBeLessThanOrEqual(3)
  })

  it('never repeats a canonical fact within a mission', () => {
    const questions = selectAdaptiveQuestions({}, [2, 3], 15, NOW, seededRng(9))
    const keys = questions.map((q) => factKey(q.factorA, q.factorB))
    expect(new Set(keys).size).toBe(keys.length)
    for (const q of questions) {
      expect(q.choices).toContain(q.answer)
      expect(q.reason).toBe('new')
    }
  })

  it('only picks facts belonging to the selected tables', () => {
    const questions = selectAdaptiveQuestions({}, [5], 10, NOW, seededRng(3))
    expect(questions.every((q) => q.factorA === 5 || q.factorB === 5)).toBe(true)
  })
})

describe('session recording and analytics', () => {
  it('updates memories, progress, and level-ups', () => {
    const state = emptyLearningState(emptyProgress())
    const answers = [makeAnswer(3, 7, true), makeAnswer(3, 7, true), makeAnswer(4, 8, false)]
    const result: SessionResult = {
      mode: 'practice',
      tables: [3, 4],
      answers,
      correct: 2,
      total: 3,
      bestStreak: 2,
      stars: 2,
      elapsedSeconds: 40,
    }
    const next = recordSession(state, result, NOW)
    expect(next.memories['3x7'].attempts).toBe(2)
    expect(next.memories['4x8'].lapses).toBe(1)
    expect(next.sessions).toHaveLength(1)
    expect(next.sessions[0].newFactsCount).toBe(2)
    expect(next.sessions[0].levelUps).toBe(2)
    expect(next.progress.totalAnswered).toBe(3)

    const analytics = buildAnalytics(next, NOW)
    expect(Object.values(analytics.distribution).reduce((a, b) => a + b, 0)).toBe(TOTAL_FACTS)
    expect(analytics.trend).toHaveLength(1)
    expect(analytics.trend[0].accuracy).toBe(67)
    expect(analytics.totals.seenFacts).toBe(2)
  })
})

describe('forecast', () => {
  it('lists overdue facts, new facts, related facts, and three simulated missions', () => {
    const memories: Record<string, FactMemory> = {}
    memories['3x7'] = memoryAfter('3x7', [false, false], NOW - 3 * DAY)
    const forecast = buildForecast(memories, [3], NOW, 8)
    expect(forecast.dueNow.some((item) => item.key === '3x7')).toBe(true)
    expect(forecast.newQueue.length).toBeGreaterThan(0)
    expect(forecast.relatedForWeak.some((g) => g.weak === '3 × 7')).toBe(true)
    expect(forecast.predictedMissions).toHaveLength(3)
    expect(relatedFacts('3x7')).toContain('3x8')
    expect(forecast.upcomingByDay).toHaveLength(7)
  })
})
