import { describe, expect, it } from 'vitest'
import {
  DAY_MS,
  PLANETS,
  PRACTICE_LEVELS,
  TOTAL_LEVELS,
  buildAnalytics,
  candidatePool,
  classifyFamiliarity,
  currentLevel,
  emptyLearningState,
  factKey,
  getMemory,
  isLevelUnlocked,
  levelSpec,
  poolForLevel,
  poolForTrainer,
  recordSession,
  retentionProbability,
  selectNextQuestion,
  starsForScore,
  updateRetryQueue,
} from './adventure'
import type { AnswerRecord, Question, SessionResult } from '../types'

function makeQuestion(op: Question['op'], a: number, b: number, answer: number): Question {
  return {
    id: `${op}-${a}-${b}`,
    op,
    a,
    b,
    answer,
    reason: 'new',
    familiarity: 'unseen',
    levelId: null,
  }
}

function makeResult(levelId: number, answers: Array<[Question, number]>): SessionResult {
  const records: AnswerRecord[] = answers.map(([question, given], i) => ({
    question,
    given,
    correct: given === question.answer,
    responseMs: 1000 + i * 100,
    familiarityAtAsk: question.familiarity,
    reason: question.reason,
  }))
  const correct = records.filter((r) => r.correct).length
  const percent = Math.round((correct / records.length) * 100)
  return {
    mode: 'level',
    levelId,
    op: levelSpec(levelId).op,
    answers: records,
    correct,
    total: records.length,
    bestStreak: 3,
    stars: starsForScore(percent),
    elapsedSeconds: 30,
  }
}

describe('adventure levels', () => {
  it('has 8 planets and 40 deterministic levels with increasing operand sizes', () => {
    expect(PLANETS).toHaveLength(8)
    expect(TOTAL_LEVELS).toBe(40)
    const l1 = levelSpec(1)
    const l5 = levelSpec(5)
    expect(l1.op).toBe('add')
    expect(l5.op).toBe('add')
    expect(l5.max).toBeGreaterThan(l1.max)
    expect(levelSpec(6).op).toBe('sub')
    expect(levelSpec(11).op).toBe('mul')
    expect(levelSpec(16).op).toBe('div')
    expect(levelSpec(21).op).toBe('mix')
    expect(levelSpec(40).planet).toBe(7)
    expect(levelSpec(1)).toEqual(levelSpec(1))
  })

  it('produces valid questions for every level', () => {
    for (let id = 1; id <= TOTAL_LEVELS; id++) {
      const pool = poolForLevel(levelSpec(id))
      expect(pool.length).toBeGreaterThan(10)
      for (const c of pool) {
        expect(Number.isInteger(c.answer)).toBe(true)
        expect(c.answer).toBeGreaterThanOrEqual(0)
        if (c.op === 'div') expect(c.a % c.b).toBe(0)
        if (c.op === 'sub') expect(c.a).toBeGreaterThanOrEqual(c.b)
      }
    }
  })

  it('starts with only level 1 unlocked and unlocks on 1 star', () => {
    let state = emptyLearningState()
    expect(currentLevel(state)).toBe(1)
    expect(isLevelUnlocked(state, 2)).toBe(false)

    const failed = makeResult(1, [
      [makeQuestion('add', 2, 2, 4), 5],
      [makeQuestion('add', 3, 2, 5), 5],
      [makeQuestion('add', 4, 2, 6), 0],
      [makeQuestion('add', 5, 2, 7), 0],
      [makeQuestion('add', 6, 2, 8), 0],
      [makeQuestion('add', 7, 2, 9), 0],
    ])
    expect(failed.stars).toBe(0)
    state = recordSession(state, failed)
    expect(isLevelUnlocked(state, 2)).toBe(false)

    const passed = makeResult(1, [
      [makeQuestion('add', 2, 2, 4), 4],
      [makeQuestion('add', 3, 2, 5), 5],
      [makeQuestion('add', 4, 2, 6), 6],
      [makeQuestion('add', 5, 2, 7), 7],
      [makeQuestion('add', 6, 2, 8), 8],
      [makeQuestion('add', 7, 2, 9), 9],
    ])
    state = recordSession(state, passed)
    expect(state.levels[1].stars).toBe(3)
    expect(isLevelUnlocked(state, 2)).toBe(true)
    expect(currentLevel(state)).toBe(2)
  })
})

describe('per-fact memory and adaptive selection', () => {
  it('normalizes equivalent facts for each operation', () => {
    expect(factKey('add', 3, 7)).toBe(factKey('add', 7, 3))
    expect(factKey('mul', 3, 7)).toBe(factKey('mul', 7, 3))
    expect(factKey('sub', 3, 7)).toBe(factKey('sub', 7, 3))
    expect(factKey('div', 21, 7)).not.toBe(factKey('div', 7, 21))
  })

  it('tracks familiarity and forgetting over time', () => {
    const now = 1_700_000_000_000
    let state = emptyLearningState()
    const q = makeQuestion('mul', 6, 7, 42)
    for (let i = 0; i < 5; i++) {
      state = recordSession(state, makeResult(11, [[q, 42]]), now + i * 1000)
    }
    const { memories } = state
    const mem = getMemory(memories, 'mul', 7, 6)
    expect(mem.attempts).toBe(5)
    expect(classifyFamiliarity(mem, now + 5000)).toBe('mastered')
    expect(retentionProbability(mem, now + 5000)).toBeGreaterThan(0.4)
    expect(retentionProbability(mem, now + 180 * DAY_MS)).toBeLessThan(0.2)
  })

  it('focuses on weak facts and requeues mistakes', () => {
    const now = 1_700_000_000_000
    const easy = makeQuestion('add', 2, 3, 5)
    const hard = makeQuestion('div', 48, 6, 8)
    let memories = emptyLearningState().memories
    for (let i = 0; i < 5; i++) {
      memories = recordSession(
        { ...emptyLearningState(), memories },
        makeResult(16, [[easy, 5]]),
        now + i * 1000,
      ).memories
    }
    expect(classifyFamiliarity(getMemory(memories, 'add', 2, 3), now + 5000)).toBe('mastered')
    expect(classifyFamiliarity(getMemory(memories, 'div', 48, 6), now + 5000)).toBe('unseen')

    const pool = [
      { op: 'div' as const, a: 48, b: 6, answer: 8, key: factKey('div', 48, 6) },
      { op: 'add' as const, a: 2, b: 3, answer: 5, key: factKey('add', 2, 3) },
    ]
    const q = selectNextQuestion(
      {
        memories,
        pool,
        seenKeys: new Set(),
        retryQueue: [],
        answeredCount: 0,
        recentAccuracy: 1,
        familiarRun: 0,
        now: now + 5000,
        levelId: null,
      },
      () => 0.1,
    )
    expect(q.op).toBe('div')
    expect(q.a).toBe(48)

    let retryQueue = updateRetryQueue([], hard, false, 1)
    expect(retryQueue).toHaveLength(1)
    const retry = selectNextQuestion(
      {
        memories,
        pool: candidatePool('mix', 1, 12, 48, 3),
        seenKeys: new Set(),
        retryQueue,
        answeredCount: 4,
        recentAccuracy: 0.5,
        familiarRun: 0,
        now,
        levelId: null,
      },
      () => 0,
    )
    expect(retry.reason).toBe('retry')
    expect(`${retry.a} ${retry.op} ${retry.b}`).toBe('48 div 6')
    retryQueue = updateRetryQueue(retryQueue, hard, true, 5)
    expect(retryQueue).toHaveLength(0)
  })

  it('builds per-operation analytics and per-record memory', () => {
    const now = 1_700_000_000_000
    let state = emptyLearningState()
    state = recordSession(state, makeResult(1, [
      [makeQuestion('add', 4, 5, 9), 9],
      [makeQuestion('add', 6, 7, 13), 13],
    ]), now)
    state = recordSession(state, makeResult(16, [
      [makeQuestion('div', 48, 6, 8), 8],
      [makeQuestion('div', 36, 6, 6), 5],
    ]), now + 1000)

    const analytics = buildAnalytics(state, now + 2000)
    expect(analytics.totals.answered).toBe(4)
    expect(analytics.totals.accuracy).toBe(75)
    expect(analytics.byOperation.add.answered).toBe(2)
    expect(analytics.byOperation.add.accuracy).toBe(100)
    expect(analytics.byOperation.div.answered).toBe(2)
    expect(analytics.byOperation.div.accuracy).toBe(50)
    expect(analytics.byOperation.mul.answered).toBe(0)
    expect(analytics.facts).toHaveLength(4)
    expect(analytics.facts.some((f) => f.label === '48 ÷ 6')).toBe(true)
    expect(analytics.trend).toHaveLength(2)
    expect(PRACTICE_LEVELS).toContain('unfamiliar')
  })

  it('saves per-fact memory even when a mission is abandoned', () => {
    const now = 1_700_000_000_000
    let state = emptyLearningState()
    const partial = makeResult(1, [[makeQuestion('add', 9, 8, 17), 17]])
    state = recordSession(state, { ...partial, finalized: false }, now)
    expect(getMemory(state.memories, 'add', 9, 8).attempts).toBe(1)
    expect(state.levels[1]).toBeUndefined()
    expect(state.sessions[0].completed).toBe(false)
    expect(state.sessions[0].stars).toBe(0)
  })

  it('seeds any-numbers trainer with the chosen fact and nearby facts', () => {
    const pool = poolForTrainer('mul', 37, 14)
    expect(pool[0].a).toBe(37)
    expect(pool[0].b).toBe(14)
    expect(pool[0].answer).toBe(518)
    expect(pool.length).toBeGreaterThan(5)
  })
})
