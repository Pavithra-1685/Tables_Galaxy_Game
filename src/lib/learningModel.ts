import { buildQuestion } from './questions'
import { TABLES } from '../types'
import type {
  AnswerRecord,
  Familiarity,
  FactMemory,
  LearningState,
  Question,
  SelectionReason,
  SessionResult,
  SessionSummary,
} from '../types'

export const DAY_MS = 86_400_000
const FAMILIARITY_RANK: Record<Familiarity, number> = {
  unseen: 0,
  unfamiliar: 1,
  learning: 2,
  familiar: 3,
  mastered: 4,
}

const FAMILIAR_LEVELS: Familiarity[] = ['familiar', 'mastered']
const PRACTICE_LEVELS: Familiarity[] = ['unseen', 'unfamiliar', 'learning']

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Canonical key so `3 × 7` and `7 × 3` share one memory record. */
export function factKey(a: number, b: number): string {
  return `${Math.min(a, b)}x${Math.max(a, b)}`
}

export function formatFact(key: string): string {
  const [a, b] = key.split('x').map(Number)
  return `${a} × ${b}`
}

/** All 77 canonical facts for tables 2-12 × factors 1-12. */
export function allFactKeys(tables: readonly number[] = TABLES): string[] {
  const keys = new Set<string>()
  for (const table of tables) {
    for (let n = 1; n <= 12; n++) keys.add(factKey(table, n))
  }
  return [...keys]
}

export const TOTAL_FACTS = allFactKeys().length

export function createFactMemory(a: number, b: number): FactMemory {
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  return {
    key: factKey(a, b),
    a: lo,
    b: hi,
    attempts: 0,
    correct: 0,
    consecutiveCorrect: 0,
    lapses: 0,
    lastSeenAt: 0,
    lastCorrectAt: null,
    ease: 2.5,
    stabilityDays: 0.15,
    dueAt: 0,
    avgResponseMs: 0,
    seenOrders: { forward: false, reverse: false },
    history: [],
  }
}

export function getMemory(
  memories: Record<string, FactMemory>,
  key: string,
): FactMemory {
  const [a, b] = key.split('x').map(Number)
  return memories[key] ?? createFactMemory(a, b)
}

/**
 * Forgetting curve: probability of recalling a fact after `elapsedDays`,
 * given its stability (interval at which recall stays around 85-90%).
 */
export function retentionProbability(mem: FactMemory, now: number): number {
  if (mem.attempts === 0) return 0
  const elapsedDays = Math.max(0, (now - mem.lastSeenAt) / DAY_MS)
  return clamp(Math.exp((-Math.LN2 * elapsedDays) / Math.max(0.05, mem.stabilityDays)), 0, 1)
}

/**
 * Explainable familiarity levels:
 * - unseen: never practised
 * - unfamiliar: < 60% accuracy or fewer than 2 correct in a row
 * - learning: 2+ in a row / >= 60% accuracy, not yet reliable
 * - familiar: 3+ in a row, >= 75% accuracy, still retrievable
 * - mastered: 5+ in a row, >= 90% accuracy, stable over time
 */
export function classifyFamiliarity(mem: FactMemory, now: number): Familiarity {
  if (mem.attempts === 0) return 'unseen'
  const accuracy = mem.correct / mem.attempts
  const recall = retentionProbability(mem, now)

  if (mem.consecutiveCorrect >= 5 && accuracy >= 0.9 && mem.attempts >= 5 && recall >= 0.45) {
    return 'mastered'
  }
  if (mem.consecutiveCorrect >= 3 && accuracy >= 0.75 && recall >= 0.35) {
    return 'familiar'
  }
  if (mem.consecutiveCorrect >= 2 || accuracy >= 0.6) return 'learning'
  return 'unfamiliar'
}

/** Lower ease, more lapses and lower accuracy make a fact harder. */
export function difficultyScore(mem: FactMemory): number {
  if (mem.attempts === 0) return 0.85
  const accuracy = mem.correct / mem.attempts
  return clamp(
    0.12 + mem.lapses * 0.16 + (2.8 - mem.ease) * 0.24 + (1 - accuracy) * 0.28,
    0,
    1,
  )
}

/** Higher score = more urgent to show next. Unseen and weak facts dominate. */
export function priorityScore(mem: FactMemory, now: number): number {
  const level = classifyFamiliarity(mem, now)
  const base: Record<Familiarity, number> = {
    unseen: 0.95,
    unfamiliar: 0.88,
    learning: 0.66,
    familiar: 0.34,
    mastered: 0.16,
  }
  const forgetting = level === 'unseen' ? 0 : (1 - retentionProbability(mem, now)) * 0.28
  const due = mem.attempts > 0 && mem.dueAt <= now ? 0.12 : 0
  const oneOrderOnly =
    mem.attempts > 0 && (mem.seenOrders.forward !== mem.seenOrders.reverse) ? 0.05 : 0
  return base[level] + forgetting + due + oneOrderOnly + difficultyScore(mem) * 0.08
}

export function classifyReason(mem: FactMemory, now: number): SelectionReason {
  const level = classifyFamiliarity(mem, now)
  if (level === 'unseen') return 'new'
  if (mem.dueAt <= now || retentionProbability(mem, now) < 0.5) return 'due'
  if (PRACTICE_LEVELS.includes(level)) return 'weak'
  return 'reinforce'
}

function poolForTables(tables: readonly number[]): string[] {
  const selected = tables.length > 0 ? tables : TABLES
  return allFactKeys(selected)
}

/**
 * Choose questions for a mission. Roughly 75% are new, weak, or due facts;
 * the rest are familiar facts shown for spaced reinforcement.
 * Each canonical fact appears at most once per mission.
 */
export function selectAdaptiveQuestions(
  memories: Record<string, FactMemory>,
  tables: readonly number[],
  count: number,
  now: number = Date.now(),
  rng: () => number = Math.random,
): Question[] {
  const pool = poolForTables(tables).map((key) => {
    const mem = getMemory(memories, key)
    return {
      key,
      mem,
      familiarity: classifyFamiliarity(mem, now),
      reason: classifyReason(mem, now),
      priority: priorityScore(mem, now) + rng() * 0.06,
    }
  })

  pool.sort((x, y) => y.priority - x.priority)

  const focusCapacity = Math.ceil(count * 0.75)
  const focus = pool.filter((item) => !FAMILIAR_LEVELS.includes(item.familiarity))
  const reinforce = pool.filter((item) => FAMILIAR_LEVELS.includes(item.familiarity))

  const chosen = focus.slice(0, focusCapacity)
  for (const item of [...reinforce, ...focus.slice(focusCapacity)]) {
    if (chosen.length >= count) break
    if (!chosen.includes(item)) chosen.push(item)
  }

  // Cap familiar reinforcements to at most 2 in a row by interleaving.
  let familiarRun = 0
  for (let i = 0; i < chosen.length; i++) {
    const isFamiliar = FAMILIAR_LEVELS.includes(chosen[i].familiarity)
    familiarRun = isFamiliar ? familiarRun + 1 : 0
    if (isFamiliar && familiarRun > 2) {
      const swapIndex = chosen.findIndex(
        (item, j) => j > i && !FAMILIAR_LEVELS.includes(item.familiarity),
      )
      if (swapIndex !== -1) {
        ;[chosen[i], chosen[swapIndex]] = [chosen[swapIndex], chosen[i]]
        familiarRun = 0
      }
    }
  }

  const questions: Question[] = chosen.slice(0, count).map((item, i) => {
    const { mem } = item
    // Prefer whichever factor order the child has not practised yet.
    const flip =
      mem.seenOrders.forward && !mem.seenOrders.reverse
        ? true
        : mem.seenOrders.reverse && !mem.seenOrders.forward
          ? false
          : rng() < 0.35
    const factorA = flip ? mem.b : mem.a
    const factorB = flip ? mem.a : mem.b
    return {
      ...buildQuestion(factorA, factorB, `q-${i}-${item.key}`, rng),
      reason: item.reason,
      familiarity: item.familiarity,
    }
  })

  // If a small planet has fewer facts than requested, repeat high-priority facts
  // in the opposite factor order so every question slot is still useful.
  let extra = 0
  while (questions.length < count && chosen.length > 0) {
    const source = chosen[extra % chosen.length]
    const flipped = questions.some(
      (q) => q.factorA === source.mem.a && q.factorB === source.mem.b,
    )
    const factorA = flipped ? source.mem.b : source.mem.a
    const factorB = flipped ? source.mem.a : source.mem.b
    questions.push({
      ...buildQuestion(factorA, factorB, `q-extra-${extra}-${source.key}`, rng),
      reason: source.reason,
      familiarity: source.familiarity,
    })
    extra++
  }

  return questions
}

/** Update one fact's memory using a completed answer. */
export function updateMemoryWithAnswer(
  memories: Record<string, FactMemory>,
  record: AnswerRecord,
  now: number = Date.now(),
): Record<string, FactMemory> {
  const key = factKey(record.question.factorA, record.question.factorB)
  const prev = getMemory(memories, key)
  const forward = record.question.factorA <= record.question.factorB
  const mem: FactMemory = {
    ...prev,
    seenOrders: {
      forward: prev.seenOrders.forward || forward,
      reverse: prev.seenOrders.reverse || !forward,
    },
    attempts: prev.attempts + 1,
    lastSeenAt: now,
    avgResponseMs:
      prev.attempts === 0
        ? record.responseMs
        : Math.round((prev.avgResponseMs * prev.attempts + record.responseMs) / (prev.attempts + 1)),
    history: [
      ...prev.history,
      { at: now, correct: record.correct, timedOut: record.timedOut, responseMs: record.responseMs },
    ].slice(-12),
  }

  if (record.correct) {
    mem.correct += 1
    mem.consecutiveCorrect += 1
    mem.lastCorrectAt = now
    mem.stabilityDays = clamp(
      Math.max(0.2, prev.stabilityDays * prev.ease * (1 + 0.1 * Math.min(mem.consecutiveCorrect, 6))),
      0.2,
      60,
    )
    mem.ease = clamp(prev.ease + (record.responseMs <= 6000 ? 0.08 : 0.02), 1.3, 3.0)
    mem.dueAt = now + mem.stabilityDays * DAY_MS
  } else {
    mem.consecutiveCorrect = 0
    mem.lapses += 1
    mem.ease = clamp(prev.ease - 0.2, 1.3, 3.0)
    mem.stabilityDays = 0.15
    // Re-show missed facts soon rather than waiting a full day.
    mem.dueAt = now + 2 * 60_000
  }

  return { ...memories, [key]: mem }
}

export function applyAnswersToMemories(
  memories: Record<string, FactMemory>,
  answers: readonly AnswerRecord[],
  now: number = Date.now(),
): Record<string, FactMemory> {
  return answers.reduce((acc, answer) => updateMemoryWithAnswer(acc, answer, now), memories)
}

export function buildSessionSummary(
  result: SessionResult,
  before: Record<string, FactMemory>,
  after: Record<string, FactMemory>,
  now: number = Date.now(),
): SessionSummary {
  const unfamiliarCount = result.answers.filter((a) =>
    PRACTICE_LEVELS.includes(a.familiarityAtAsk),
  ).length
  const newFactsCount = new Set(
    result.answers
      .filter((a) => a.reason === 'new' || (before[factKey(a.question.factorA, a.question.factorB)]?.attempts ?? 0) === 0)
      .map((a) => factKey(a.question.factorA, a.question.factorB)),
  ).size
  const touchedKeys = new Set(
    result.answers.map((a) => factKey(a.question.factorA, a.question.factorB)),
  )
  let levelUps = 0
  for (const key of touchedKeys) {
    const prev = getMemory(before, key)
    const next = after[key]
    if (
      FAMILIARITY_RANK[classifyFamiliarity(next, now)] >
      FAMILIARITY_RANK[classifyFamiliarity(prev, now)]
    ) {
      levelUps += 1
    }
  }
  const avgResponseMs = result.answers.length
    ? Math.round(
        result.answers.reduce((sum, a) => sum + a.responseMs, 0) / result.answers.length,
      )
    : 0

  return {
    id: `session-${now}-${Math.random().toString(36).slice(2, 7)}`,
    at: now,
    mode: result.mode,
    tables: result.tables,
    total: result.total,
    correct: result.correct,
    stars: result.stars,
    elapsedSeconds: result.elapsedSeconds,
    unfamiliarCount,
    familiarCount: result.total - unfamiliarCount,
    newFactsCount,
    levelUps,
    avgResponseMs,
    answers: result.answers,
  }
}

/** Merge a completed mission into the full learning state. */
export function recordSession(
  state: LearningState,
  result: SessionResult,
  now: number = Date.now(),
): LearningState {
  const memories = applyAnswersToMemories(state.memories, result.answers, now)
  const summary = buildSessionSummary(result, state.memories, memories, now)
  const percent = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  const progress = { ...state.progress }
  if (result.tables.length === 1) {
    const table = result.tables[0]
    const prev = progress.tables[table] ?? { bestScore: 0, stars: 0, sessions: 0 }
    progress.tables = {
      ...progress.tables,
      [table]: {
        bestScore: Math.max(prev.bestScore, percent),
        stars: Math.max(prev.stars, result.stars),
        sessions: prev.sessions + 1,
      },
    }
  }
  progress.totalSessions += 1
  progress.totalCorrect += result.correct
  progress.totalAnswered += result.total

  return {
    memories,
    sessions: [...state.sessions, summary].slice(-100),
    progress,
  }
}

// ---------------------------------------------------------------------------
// Analytics & forecasting
// ---------------------------------------------------------------------------

export interface TrendPoint {
  session: number
  at: number
  accuracy: number
  unfamiliarAccuracy: number
  familiarAccuracy: number
  unfamiliarShare: number
  levelUps: number
  avgResponseMs: number
}

export interface FactAnalytics {
  key: string
  label: string
  familiarity: Familiarity
  reason: SelectionReason
  attempts: number
  accuracy: number
  streak: number
  retention: number
  priority: number
  dueAt: number
  avgResponseMs: number
  bothOrdersSeen: boolean
}

export interface AnalyticsSnapshot {
  totals: {
    answered: number
    accuracy: number
    sessions: number
    seenFacts: number
    totalFacts: number
    unfamiliarFacts: number
    masteredFacts: number
    avgResponseMs: number
    totalLevelUps: number
  }
  distribution: Record<Familiarity, number>
  trend: TrendPoint[]
  facts: FactAnalytics[]
}

export function buildAnalytics(
  state: LearningState,
  now: number = Date.now(),
): AnalyticsSnapshot {
  const allKeys = allFactKeys()
  const distribution: Record<Familiarity, number> = {
    unseen: 0,
    unfamiliar: 0,
    learning: 0,
    familiar: 0,
    mastered: 0,
  }

  const facts: FactAnalytics[] = allKeys.map((key) => {
    const mem = getMemory(state.memories, key)
    const familiarity = classifyFamiliarity(mem, now)
    distribution[familiarity] += 1
    return {
      key,
      label: formatFact(key),
      familiarity,
      reason: classifyReason(mem, now),
      attempts: mem.attempts,
      accuracy: mem.attempts ? Math.round((mem.correct / mem.attempts) * 100) : 0,
      streak: mem.consecutiveCorrect,
      retention: Math.round(retentionProbability(mem, now) * 100),
      priority: Math.round(priorityScore(mem, now) * 100),
      dueAt: mem.dueAt,
      avgResponseMs: mem.avgResponseMs,
      bothOrdersSeen: mem.seenOrders.forward && mem.seenOrders.reverse,
    }
  })

  facts.sort((x, y) => y.priority - x.priority || x.label.localeCompare(y.label))

  const trend: TrendPoint[] = state.sessions.map((s, i) => {
    const unfamiliar = s.answers.filter((a) => PRACTICE_LEVELS.includes(a.familiarityAtAsk))
    const familiar = s.answers.filter((a) => FAMILIAR_LEVELS.includes(a.familiarityAtAsk))
    return {
      session: i + 1,
      at: s.at,
      accuracy: s.total ? Math.round((s.correct / s.total) * 100) : 0,
      unfamiliarAccuracy: unfamiliar.length
        ? Math.round((unfamiliar.filter((a) => a.correct).length / unfamiliar.length) * 100)
        : 0,
      familiarAccuracy: familiar.length
        ? Math.round((familiar.filter((a) => a.correct).length / familiar.length) * 100)
        : 0,
      unfamiliarShare: s.total ? Math.round((s.unfamiliarCount / s.total) * 100) : 0,
      levelUps: s.levelUps,
      avgResponseMs: s.avgResponseMs,
    }
  })

  const seenFacts = allKeys.length - distribution.unseen
  const totalAnswered = state.progress.totalAnswered
  const avgResponseMs = state.sessions.length
    ? Math.round(
        state.sessions.reduce((sum, s) => sum + s.avgResponseMs, 0) / state.sessions.length,
      )
    : 0

  return {
    totals: {
      answered: totalAnswered,
      accuracy: totalAnswered
        ? Math.round((state.progress.totalCorrect / totalAnswered) * 100)
        : 0,
      sessions: state.sessions.length,
      seenFacts,
      totalFacts: allKeys.length,
      unfamiliarFacts: distribution.unfamiliar + distribution.learning,
      masteredFacts: distribution.mastered,
      avgResponseMs,
      totalLevelUps: state.sessions.reduce((sum, s) => sum + s.levelUps, 0),
    },
    distribution,
    trend,
    facts,
  }
}

export interface ForecastItem {
  key: string
  label: string
  reason: SelectionReason | 'related'
  note: string
  probability: number
}

export interface ForecastSnapshot {
  dueNow: ForecastItem[]
  upcomingByDay: Array<{ dayOffset: number; label: string; items: ForecastItem[] }>
  newQueue: ForecastItem[]
  relatedForWeak: Array<{ weak: string; related: ForecastItem[] }>
  predictedMissions: Array<{
    mission: number
    expectedAccuracy: number
    items: ForecastItem[]
  }>
}

function seededRng(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

/** Facts adjacent or doubling-related to a weak fact. */
export function relatedFacts(key: string): string[] {
  const [a, b] = key.split('x').map(Number)
  const candidates = [
    factKey(a, b + 1),
    factKey(a, b - 1),
    factKey(a + 1, b),
    factKey(a - 1, b),
    factKey(2, b),
    factKey(a, 2),
  ]
  const valid = new Set<string>()
  for (const candidate of candidates) {
    const [lo, hi] = candidate.split('x').map(Number)
    if (lo >= 1 && hi <= 12 && lo <= hi && !(lo === 1 && hi === 1)) valid.add(candidate)
  }
  valid.delete(key)
  return [...valid]
}

/**
 * Look ahead from the current memory state: what is due now, what will be
 * scheduled over the next week, which new facts come next, and a deterministic
 * simulation of 3 upcoming missions (assuming one mission per day).
 */
export function buildForecast(
  memories: Record<string, FactMemory>,
  tables: readonly number[],
  now: number = Date.now(),
  questionsPerMission = 10,
): ForecastSnapshot {
  const pool = poolForTables(tables)
  const annotated = pool.map((key) => {
    const mem = getMemory(memories, key)
    return {
      key,
      mem,
      familiarity: classifyFamiliarity(mem, now),
      priority: priorityScore(mem, now),
      retention: retentionProbability(mem, now),
      reason: classifyReason(mem, now),
    }
  })

  const dueNow = annotated
    .filter(
      (item) =>
        item.mem.attempts > 0 &&
        (item.mem.dueAt <= now + 10 * 60_000 || item.retention < 0.55),
    )
    .sort((x, y) => y.priority - x.priority)
    .slice(0, 8)
    .map((item) => ({
      key: item.key,
      label: formatFact(item.key),
      reason: item.reason,
      probability: Math.round((1 - item.retention) * 100),
      note:
        item.mem.dueAt <= now
          ? 'Review due now'
          : item.mem.dueAt <= now + 10 * 60_000
            ? 'Retry soon after a miss'
            : `Recall risk (${Math.round(item.retention * 100)}%)`,
    }))

  const upcomingByDay = Array.from({ length: 7 }, (_, i) => {
    const dayOffset = i + 1
    const items = annotated
      .filter(
        (item) =>
          item.mem.dueAt > now + dayOffset * DAY_MS &&
          item.mem.dueAt <= now + (dayOffset + 1) * DAY_MS,
      )
      .sort((x, y) => y.priority - x.priority)
      .slice(0, 6)
      .map((item) => ({
        key: item.key,
        label: formatFact(item.key),
        reason: item.reason as SelectionReason | 'related',
        probability: Math.round((1 - item.retention) * 100),
        note: 'Scheduled review',
      }))
    return {
      dayOffset,
      label: dayOffset === 1 ? 'Tomorrow' : `Day ${dayOffset}`,
      items,
    }
  })

  // New facts: smaller/neighbouring factors first (zone of proximal development).
  const newQueue = annotated
    .filter((item) => item.familiarity === 'unseen')
    .sort((x, y) => x.mem.b - y.mem.b || x.mem.a - y.mem.a)
    .slice(0, 8)
    .map((item) => ({
      key: item.key,
      label: formatFact(item.key),
      reason: 'new' as const,
      probability: 100,
      note: 'Next new fact',
    }))

  const relatedForWeak = annotated
    .filter((item) => PRACTICE_LEVELS.includes(item.familiarity))
    .sort((x, y) => y.priority - x.priority)
    .slice(0, 3)
    .map((item) => ({
      weak: formatFact(item.key),
      related: relatedFacts(item.key)
        .filter((key) => pool.includes(key))
        .slice(0, 4)
        .map((key) => {
          const mem = getMemory(memories, key)
          return {
            key,
            label: formatFact(key),
            reason: 'related' as const,
            probability: mem.attempts === 0 ? 70 : Math.round((1 - retentionProbability(mem, now)) * 100),
            note: 'Builds fluency around a weak fact',
          }
        }),
    }))

  // Simulate the adaptive selector forward to preview likely mission questions.
  const rng = seededRng(now % 1_000_000)
  let simMemories = { ...memories }
  let simNow = now
  const predictedMissions = Array.from({ length: 3 }, (_, i) => {
    const questions = selectAdaptiveQuestions(simMemories, tables, questionsPerMission, simNow, rng)
    const expectedAccuracy = Math.round(
      (questions.reduce((sum, q) => {
        const mem = getMemory(simMemories, factKey(q.factorA, q.factorB))
        return sum + (mem.attempts === 0 ? 0.55 : retentionProbability(mem, simNow))
      }, 0) /
        Math.max(1, questions.length)) *
        100,
    )
    const items: ForecastItem[] = questions.slice(0, 6).map((q) => ({
      key: factKey(q.factorA, q.factorB),
      label: `${q.factorA} × ${q.factorB}`,
      reason: q.reason,
      probability: (() => {
        const mem = getMemory(simMemories, factKey(q.factorA, q.factorB))
        return mem.attempts === 0 ? 100 : Math.round((1 - retentionProbability(mem, simNow)) * 100)
      })(),
      note: REASON_LABELS[q.reason],
    }))

    // Simulate likely outcomes to make mission 2 and 3 reflect adaptation.
    for (const q of questions) {
      const key = factKey(q.factorA, q.factorB)
      const mem = getMemory(simMemories, key)
      const p = mem.attempts === 0 ? 0.6 : retentionProbability(mem, simNow)
      const correct = rng() < p
      simMemories = updateMemoryWithAnswer(
        simMemories,
        {
          question: q,
          given: correct ? q.answer : q.answer + 1,
          correct,
          timedOut: false,
          responseMs: correct ? 3500 : 7000,
          familiarityAtAsk: q.familiarity,
          reason: q.reason,
        },
        simNow,
      )
    }
    simNow += DAY_MS
    return { mission: i + 1, expectedAccuracy, items }
  })

  return { dueNow, upcomingByDay, newQueue, relatedForWeak, predictedMissions }
}

export const REASON_LABELS: Record<SelectionReason | 'related', string> = {
  new: 'New fact',
  weak: 'Needs practice',
  due: 'Due review',
  reinforce: 'Keep sharp',
  related: 'Related fact',
}

export const FAMILIARITY_LABELS: Record<Familiarity, string> = {
  unseen: 'Unseen',
  unfamiliar: 'Unfamiliar',
  learning: 'Learning',
  familiar: 'Familiar',
  mastered: 'Mastered',
}

/** Convenience initializer for a fresh learning state. */
export function emptyLearningState(progress: LearningState['progress']): LearningState {
  return { memories: {}, sessions: [], progress }
}
