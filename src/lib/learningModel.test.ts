import { describe, expect, it } from 'vitest'
import {
  TOTAL_FACTS,
  allFactKeys,
  buildAnalytics,
  buildForecast,
  classifyFamiliarity,
  classifyReason,
  createFactMemory,
  emptyLearningState,
  factKey,
  recordSession,
  relatedFacts,
  retentionProbability,
  selectNextQuestion,
  simulateMission,
  updateMemoryWithAnswer,
  updateRetryQueue,
} from './learningModel'
import { emptyProgress } from './progress'
import { buildQuestion } from './questions'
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
  return buildQuestion(a, b, `q-${a}-${b}`, 'new', 'unseen')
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

describe('online adaptive selection', () => {
  const baseCtx = (overrides: Partial<Parameters<typeof selectNextQuestion>[0]> = {}) => ({
    memories: {},
    tables: [2],
    seenKeys: new Set<string>(),
    retryQueue: [],
    answeredCount: 0,
    recentAccuracy: 1,
    familiarRun: 0,
    now: NOW,
    ...overrides,
  })

  it('prioritises unseen and weak facts over mastered ones', () => {
    const memories: Record<string, FactMemory> = {}
    for (const b of [2, 3, 4, 5]) {
      memories[`2x${b}`] = memoryAfter(`2x${b}`, Array(6).fill(true))
    }
    const rng = seededRng(5)
    const seenKeys = new Set<string>()
    const questions: Question[] = []
    for (let i = 0; i < 10; i++) {
      const q = selectNextQuestion(baseCtx({ memories, seenKeys, answeredCount: i }), rng)
      questions.push(q)
      seenKeys.add(factKey(q.factorA, q.factorB))
    }
    expect(questions.filter((q) => q.reason !== 'reinforce').length).toBeGreaterThanOrEqual(8)
    expect(questions.filter((q) => q.factorA === 2 && q.factorB <= 5).length).toBeLessThanOrEqual(3)
  })

  it('only picks facts belonging to the selected tables and avoids immediate repeats', () => {
    const rng = seededRng(3)
    const seenKeys = new Set<string>()
    let lastKey: string | undefined
    for (let i = 0; i < 12; i++) {
      const q = selectNextQuestion(baseCtx({ tables: [5], seenKeys, answeredCount: i, lastKey }), rng)
      expect(q.factorA === 5 || q.factorB === 5).toBe(true)
      const key = factKey(q.factorA, q.factorB)
      expect(key).not.toBe(lastKey)
      if (i > 0) expect(seenKeys.has(key)).toBe(false)
      seenKeys.add(key)
      lastKey = key
    }
  })

  it('queues a missed fact and re-asks it after a few questions', () => {
    const missed = buildQuestion(6, 2, 'q-miss', 'new', 'unseen')
    let queue = updateRetryQueue([], missed, false, 1)
    expect(queue).toHaveLength(1)
    expect(queue[0]).toMatchObject({ key: '2x6', factorA: 6, factorB: 2, dueAtAnswer: 4 })

    // Not due yet: selection picks a different fact.
    const early = selectNextQuestion(baseCtx({ retryQueue: queue, answeredCount: 2 }), seededRng(7))
    expect(factKey(early.factorA, early.factorB)).not.toBe('2x6')

    const retry = selectNextQuestion(baseCtx({ retryQueue: queue, answeredCount: 4 }), seededRng(7))
    expect(retry.reason).toBe('retry')
    expect([retry.factorA, retry.factorB]).toEqual([6, 2])

    // Answering it correctly clears the retry.
    queue = updateRetryQueue(queue, retry, true, 5)
    expect(queue).toHaveLength(0)
  })

  it('adapts simulated mission questions using outcomes from earlier in the mission', () => {
    const memories: Record<string, FactMemory> = {
      '2x6': memoryAfter('2x6', [false, false]),
    }
    const rng = seededRng(11)
    const first = simulateMission(memories, [2], 8, NOW, rng)
    expect(first.questions).toHaveLength(8)
    const missed = first.questions.find((q) => q.reason === 'retry')
    expect(missed).toBeDefined()
    expect(first.memories['2x6'].attempts).toBeGreaterThanOrEqual(2)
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
