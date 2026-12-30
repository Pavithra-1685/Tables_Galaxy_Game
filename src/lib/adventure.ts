import { OP_LABEL, OP_SYMBOL, OPERATIONS } from '../types'
import type {
  AnswerRecord,
  FactMemory,
  Familiarity,
  LearningState,
  LevelOperation,
  LevelSpec,
  Operation,
  Question,
  SelectionReason,
  SessionResult,
  SessionSummary,
} from '../types'
export { OP_LABEL, OP_SYMBOL, OPERATIONS }

export const DAY_MS = 86_400_000
export const LEVELS_PER_PLANET = 5
export const PLANET_COUNT = 8
export const TOTAL_LEVELS = PLANET_COUNT * LEVELS_PER_PLANET
export const QUESTIONS_PER_LEVEL = 6

const FAMILIARITY_RANK: Record<Familiarity, number> = {
  unseen: 0,
  unfamiliar: 1,
  learning: 2,
  familiar: 3,
  mastered: 4,
}
export const FAMILIAR_LEVELS: Familiarity[] = ['familiar', 'mastered']
export const PRACTICE_LEVELS: Familiarity[] = ['unseen', 'unfamiliar', 'learning']

export interface PlanetSpec {
  index: number
  name: string
  icon: string
  opLabel: string
}

export const PLANETS: PlanetSpec[] = [
  { index: 0, name: 'Candy Start', icon: '🍬', opLabel: 'Addition' },
  { index: 1, name: 'Fizzy Reef', icon: '🫧', opLabel: 'Subtraction' },
  { index: 2, name: 'Sugar Spire', icon: '🧁', opLabel: 'Multiplication' },
  { index: 3, name: 'Caramel Core', icon: '🍮', opLabel: 'Division' },
  { index: 4, name: 'Mint Moon', icon: '🌙', opLabel: '+ and −' },
  { index: 5, name: 'Berry Belt', icon: '🍓', opLabel: '× and ÷' },
  { index: 6, name: 'Honey Comet', icon: '☄️', opLabel: 'All four' },
  { index: 7, name: 'Starlight Peak', icon: '⭐', opLabel: 'All four · big numbers' },
]

const MAX_BY_PLANET = [10, 12, 12, 12, 20, 25, 40, 60]

function opsForPlanet(planet: number): Operation[] {
  switch (planet) {
    case 0: return ['add']
    case 1: return ['sub']
    case 2: return ['mul']
    case 3: return ['div']
    case 4: return ['add', 'sub']
    case 5: return ['mul', 'div']
    default: return OPERATIONS
  }
}

/** Deterministic level config: 8 planets × 5 levels, ramping operand sizes. */
export function levelSpec(id: number): LevelSpec {
  const safeId = Math.min(TOTAL_LEVELS, Math.max(1, Math.floor(id)))
  const planet = Math.floor((safeId - 1) / LEVELS_PER_PLANET)
  const step = (safeId - 1) % LEVELS_PER_PLANET
  const baseMax = MAX_BY_PLANET[planet]
  const max = Math.min(99, Math.round(baseMax * (0.6 + step * 0.1)))
  const ops = opsForPlanet(planet)
  const op = planet <= 3 ? ops[0] : 'mix'
  return {
    id: safeId,
    planet,
    name: `${PLANETS[planet].name} · Level ${step + 1}`,
    op,
    min: 1,
    max: Math.max(4, max),
    count: QUESTIONS_PER_LEVEL,
  }
}

export function levelPlanet(id: number): number {
  return Math.floor((Math.min(TOTAL_LEVELS, Math.max(1, id)) - 1) / LEVELS_PER_PLANET)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Canonical key so equivalent facts share one memory record. */
export function factKey(op: Operation, a: number, b: number): string {
  if (op === 'add' || op === 'mul') return `${op}:${Math.min(a, b)}|${Math.max(a, b)}`
  if (op === 'sub') return `sub:${Math.max(a, b)}|${Math.min(a, b)}`
  return `div:${a}|${b}`
}

export function parseFactKey(key: string): { op: Operation; a: number; b: number } {
  const [op, nums] = key.split(':') as [Operation, string]
  const [a, b] = nums.split('|').map(Number)
  return { op, a, b }
}

export function formatFact(op: Operation, a: number, b: number): string {
  return `${a} ${OP_SYMBOL[op]} ${b}`
}

export function createFactMemory(op: Operation, a: number, b: number): FactMemory {
  return {
    key: factKey(op, a, b),
    op,
    a,
    b,
    attempts: 0,
    correct: 0,
    consecutiveCorrect: 0,
    lapses: 0,
    lastSeenAt: 0,
    ease: 2.5,
    stabilityDays: 0.15,
    dueAt: 0,
    avgResponseMs: 0,
    history: [],
  }
}

export function getMemory(
  memories: Record<string, FactMemory>,
  op: Operation,
  a: number,
  b: number,
): FactMemory {
  const key = factKey(op, a, b)
  return memories[key] ?? createFactMemory(op, a, b)
}

/** Forgetting curve: chance of recall after `elapsedDays`. */
export function retentionProbability(mem: FactMemory, now: number): number {
  if (mem.attempts === 0) return 0
  const elapsedDays = Math.max(0, (now - mem.lastSeenAt) / DAY_MS)
  return clamp(Math.exp((-Math.LN2 * elapsedDays) / Math.max(0.05, mem.stabilityDays)), 0, 1)
}

export function classifyFamiliarity(mem: FactMemory, now: number): Familiarity {
  if (mem.attempts === 0) return 'unseen'
  const accuracy = mem.correct / mem.attempts
  const recall = retentionProbability(mem, now)
  if (mem.consecutiveCorrect >= 5 && accuracy >= 0.9 && mem.attempts >= 5 && recall >= 0.45) {
    return 'mastered'
  }
  if (mem.consecutiveCorrect >= 3 && accuracy >= 0.75 && recall >= 0.35) return 'familiar'
  if (mem.consecutiveCorrect >= 2 || accuracy >= 0.6) return 'learning'
  return 'unfamiliar'
}

export function difficultyScore(mem: FactMemory): number {
  if (mem.attempts === 0) return 0.85
  const accuracy = mem.correct / mem.attempts
  return clamp(
    0.12 + mem.lapses * 0.16 + (2.8 - mem.ease) * 0.24 + (1 - accuracy) * 0.28,
    0,
    1,
  )
}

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
  return base[level] + forgetting + due + difficultyScore(mem) * 0.08
}

export function classifyReason(mem: FactMemory, now: number): SelectionReason {
  const level = classifyFamiliarity(mem, now)
  if (level === 'unseen') return 'new'
  if (mem.dueAt <= now || retentionProbability(mem, now) < 0.5) return 'due'
  if (PRACTICE_LEVELS.includes(level)) return 'weak'
  return 'reinforce'
}

export const REASON_LABELS: Record<SelectionReason, string> = {
  new: 'New fact',
  weak: 'Needs practice',
  due: 'Due review',
  retry: 'Quick retry',
  reinforce: 'Keep sharp',
}

export const FAMILIARITY_LABELS: Record<Familiarity, string> = {
  unseen: 'Unseen',
  unfamiliar: 'Unfamiliar',
  learning: 'Learning',
  familiar: 'Familiar',
  mastered: 'Mastered',
}

export interface Candidate {
  op: Operation
  a: number
  b: number
  answer: number
  key: string
}

function answerFor(op: Operation, a: number, b: number): number {
  switch (op) {
    case 'add': return a + b
    case 'sub': return Math.max(a, b) - Math.min(a, b)
    case 'mul': return a * b
    case 'div': return b > 0 ? a / b : 0
  }
}

function makeCandidate(op: Operation, a: number, b: number): Candidate {
  const normA = op === 'sub' ? Math.max(a, b) : op === 'div' ? a * b : a
  const normB = op === 'sub' ? Math.min(a, b) : b
  return { op, a: normA, b: normB, answer: answerFor(op, normA, normB), key: factKey(op, normA, normB) }
}

function seededRng(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

/** Deterministic pool of candidate facts for a level or an operation drill. */
export function candidatePool(
  op: LevelOperation,
  min: number,
  max: number,
  limit = 48,
  seed = 1,
): Candidate[] {
  const rng = seededRng(seed * 7919 + min * 131 + max * 17)
  const ops: Operation[] = op === 'mix' ? OPERATIONS : [op]
  const out = new Map<string, Candidate>()
  let guard = 0
  while (out.size < limit && guard < limit * 12) {
    guard++
    const current = ops[Math.floor(rng() * ops.length)]
    const lo = Math.max(1, min)
    const hi = Math.max(lo + 1, max)
    const rand = (low: number, high: number) => low + Math.floor(rng() * (high - low + 1))
    let c: Candidate
    switch (current) {
      case 'add':
        c = makeCandidate('add', rand(lo, hi), rand(lo, hi))
        break
      case 'sub': {
        const a = rand(lo, hi)
        c = makeCandidate('sub', a, rand(1, a))
        break
      }
      case 'mul':
        c = makeCandidate('mul', rand(lo, Math.min(hi, 20)), rand(1, Math.min(hi, 12)))
        break
      case 'div': {
        const divisor = rand(1, Math.min(hi, 12))
        const quotient = rand(1, Math.min(hi, 15))
        const dividend = divisor * quotient
        c = { op: 'div', a: dividend, b: divisor, answer: quotient, key: factKey('div', dividend, divisor) }
        break
      }
    }
    if (c.answer >= 0 && c.answer <= 2000) out.set(c.key, c)
  }
  return [...out.values()]
}

export function poolForLevel(spec: LevelSpec): Candidate[] {
  return candidatePool(spec.op, spec.min, spec.max, 56, spec.id)
}

export function poolForTrainer(op: Operation, a: number, b: number): Candidate[] {
  const lo = Math.max(1, Math.min(a, b) - 4)
  const hi = Math.max(lo + 4, Math.max(a, b) + 4)
  const nearby = candidatePool(op, lo, hi, 40, a * 31 + b * 7 + OPERATIONS.indexOf(op))
  const seed = makeCandidate(op, a, b)
  return [seed, ...nearby.filter((c) => c.key !== seed.key)]
}

export interface RetryItem {
  key: string
  op: Operation
  a: number
  b: number
  dueAtAnswer: number
}

export function updateRetryQueue(
  queue: readonly RetryItem[],
  question: Question,
  correct: boolean,
  answeredCount: number,
  delay = 3,
): RetryItem[] {
  const key = factKey(question.op, question.a, question.b)
  const kept = queue.filter((item) => item.key !== key && item.dueAtAnswer >= answeredCount - 6)
  if (correct) return kept
  return [
    ...kept,
    {
      key,
      op: question.op,
      a: question.a,
      b: question.b,
      dueAtAnswer: answeredCount + delay,
    },
  ]
}

export interface SelectionContext {
  memories: Record<string, FactMemory>
  pool: readonly Candidate[]
  seenKeys: ReadonlySet<string>
  retryQueue: readonly RetryItem[]
  answeredCount: number
  recentAccuracy: number
  familiarRun: number
  lastKey?: string
  now?: number
  levelId: number | null
}

/** Choose the next question from live progress after every answer. */
export function selectNextQuestion(
  ctx: SelectionContext,
  rng: () => number = Math.random,
): Question {
  const now = ctx.now ?? Date.now()
  const id = `q-${ctx.answeredCount}-${Math.random().toString(36).slice(2, 7)}`

  const dueRetries = ctx.retryQueue.filter(
    (item) => item.dueAtAnswer <= ctx.answeredCount && item.key !== ctx.lastKey,
  )
  if (dueRetries.length > 0 && rng() < 0.9) {
    const retry = dueRetries[Math.floor(rng() * dueRetries.length)]
    const mem = getMemory(ctx.memories, retry.op, retry.a, retry.b)
    return {
      id,
      op: retry.op,
      a: retry.a,
      b: retry.b,
      answer: answerFor(retry.op, retry.a, retry.b),
      reason: 'retry',
      familiarity: classifyFamiliarity(mem, now),
      levelId: ctx.levelId,
    }
  }

  const candidates = ctx.pool
    .filter((c) => c.key !== ctx.lastKey)
    .map((c) => {
      const mem = getMemory(ctx.memories, c.op, c.a, c.b)
      const familiarity = classifyFamiliarity(mem, now)
      return {
        ...c,
        familiarity,
        reason: classifyReason(mem, now),
        priority: priorityScore(mem, now) + rng() * 0.06,
      }
    })

  const fresh = candidates.filter((c) => !ctx.seenKeys.has(c.key))
  const available = fresh.length > 0 ? fresh : candidates
  const focus = available.filter((c) => !FAMILIAR_LEVELS.includes(c.familiarity))
  const reinforce = available.filter((c) => FAMILIAR_LEVELS.includes(c.familiarity))
  const focusShare = ctx.recentAccuracy >= 0.8 ? 0.9 : ctx.recentAccuracy < 0.5 ? 0.65 : 0.78
  const wantFocus = ctx.familiarRun >= 2 || rng() < focusShare
  const group = wantFocus ? (focus.length ? focus : reinforce) : reinforce.length ? reinforce : focus
  const top = [...group].sort((x, y) => y.priority - x.priority).slice(0, 5)
  const chosen = top[Math.floor(rng() * top.length)] ?? candidates[0]

  return {
    id,
    op: chosen.op,
    a: chosen.a,
    b: chosen.b,
    answer: chosen.answer,
    reason: chosen.reason,
    familiarity: chosen.familiarity,
    levelId: ctx.levelId,
  }
}

export function questionCue(q: Question): string {
  const label = formatFact(q.op, q.a, q.b)
  switch (q.reason) {
    case 'new': return `🌟 New fact: ${label}`
    case 'weak': return `💪 Let's strengthen ${label}`
    case 'due': return `⏰ Time to review ${label}`
    case 'retry': return `🔁 Quick retry: ${label}`
    case 'reinforce': return `⭐ Keep ${label} sharp`
  }
}

export function starsForScore(percent: number): number {
  if (percent >= 100) return 3
  if (percent >= 66) return 2
  if (percent >= 34) return 1
  return 0
}

/** Update one fact's memory from an answer. */
export function updateMemoryWithAnswer(
  memories: Record<string, FactMemory>,
  record: AnswerRecord,
  now: number = Date.now(),
): Record<string, FactMemory> {
  const { op, a, b } = record.question
  const key = factKey(op, a, b)
  const prev = getMemory(memories, op, a, b)
  const mem: FactMemory = {
    ...prev,
    attempts: prev.attempts + 1,
    lastSeenAt: now,
    avgResponseMs:
      prev.attempts === 0
        ? record.responseMs
        : Math.round((prev.avgResponseMs * prev.attempts + record.responseMs) / (prev.attempts + 1)),
    history: [...prev.history, { at: now, correct: record.correct, responseMs: record.responseMs }].slice(-12),
  }

  if (record.correct) {
    mem.correct += 1
    mem.consecutiveCorrect += 1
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
    mem.dueAt = now + 2 * 60_000
  }

  return { ...memories, [key]: mem }
}

export function emptyLearningState(): LearningState {
  return { memories: {}, levels: {}, sessions: [] }
}

export function totalStars(state: LearningState): number {
  return Object.values(state.levels).reduce((sum, rec) => sum + rec.stars, 0)
}

export function isLevelUnlocked(state: LearningState, id: number): boolean {
  return id <= 1 || (state.levels[id - 1]?.stars ?? 0) >= 1
}

export function currentLevel(state: LearningState): number {
  for (let id = 1; id <= TOTAL_LEVELS; id++) {
    if (isLevelUnlocked(state, id) && (state.levels[id]?.stars ?? 0) === 0) return id
  }
  return Math.min(TOTAL_LEVELS, Math.max(...Object.keys(state.levels).map(Number), 0) + 1)
}

export function recordSession(
  state: LearningState,
  result: SessionResult,
  now: number = Date.now(),
): LearningState {
  let memories = state.memories
  for (const record of result.answers) {
    memories = updateMemoryWithAnswer(memories, record, now)
  }

  const touched = new Set(result.answers.map((a) => factKey(a.question.op, a.question.a, a.question.b)))
  let levelUps = 0
  for (const key of touched) {
    const { op, a, b } = parseFactKey(key)
    const before = getMemory(state.memories, op, a, b)
    const after = memories[key]
    if (after && FAMILIARITY_RANK[classifyFamiliarity(after, now)] > FAMILIARITY_RANK[classifyFamiliarity(before, now)]) {
      levelUps++
    }
  }

  const avgResponseMs = result.answers.length
    ? Math.round(result.answers.reduce((sum, a) => sum + a.responseMs, 0) / result.answers.length)
    : 0
  const finalized = result.finalized !== false
  const summary: SessionSummary = {
    id: `run-${now}-${Math.random().toString(36).slice(2, 7)}`,
    at: now,
    completed: finalized,
    mode: result.mode,
    levelId: result.levelId,
    op: result.op,
    total: result.total,
    correct: result.correct,
    stars: finalized ? result.stars : 0,
    elapsedSeconds: result.elapsedSeconds,
    unfamiliarCount: result.answers.filter((a) => PRACTICE_LEVELS.includes(a.familiarityAtAsk)).length,
    levelUps,
    avgResponseMs,
    answers: result.answers,
  }

  const levels = { ...state.levels }
  if (finalized && result.mode === 'level' && result.levelId !== null) {
    const prev = levels[result.levelId] ?? { stars: 0, bestScore: 0, attempts: 0 }
    const percent = result.total ? Math.round((result.correct / result.total) * 100) : 0
    levels[result.levelId] = {
      stars: Math.max(prev.stars, result.stars),
      bestScore: Math.max(prev.bestScore, percent),
      attempts: prev.attempts + 1,
    }
  }

  return {
    memories,
    levels,
    sessions: [...state.sessions, summary].slice(-100),
  }
}

// ---------------------------------------------------------------------------
// Analytics for parents / teachers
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
  op: Operation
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
}

export interface AnalyticsSnapshot {
  totals: {
    answered: number
    accuracy: number
    sessions: number
    seenFacts: number
    unfamiliarFacts: number
    masteredFacts: number
    avgResponseMs: number
    totalLevelUps: number
    stars: number
    levelsCleared: number
  }
  byOperation: Record<Operation, { answered: number; accuracy: number; seen: number; unfamiliar: number; mastered: number }>
  distribution: Record<Familiarity, number>
  trend: TrendPoint[]
  facts: FactAnalytics[]
}

export function buildAnalytics(state: LearningState, now: number = Date.now()): AnalyticsSnapshot {
  const records = Object.values(state.memories).filter((m) => m.attempts > 0)
  const distribution: Record<Familiarity, number> = {
    unseen: 0, unfamiliar: 0, learning: 0, familiar: 0, mastered: 0,
  }
  const byOperation: AnalyticsSnapshot['byOperation'] = {
    add: { answered: 0, accuracy: 0, seen: 0, unfamiliar: 0, mastered: 0 },
    sub: { answered: 0, accuracy: 0, seen: 0, unfamiliar: 0, mastered: 0 },
    mul: { answered: 0, accuracy: 0, seen: 0, unfamiliar: 0, mastered: 0 },
    div: { answered: 0, accuracy: 0, seen: 0, unfamiliar: 0, mastered: 0 },
  }

  const facts: FactAnalytics[] = records.map((mem) => {
    const familiarity = classifyFamiliarity(mem, now)
    distribution[familiarity]++
    const bucket = byOperation[mem.op]
    bucket.seen++
    bucket.answered += mem.attempts
    bucket.accuracy += mem.correct
    if (PRACTICE_LEVELS.includes(familiarity)) bucket.unfamiliar++
    if (familiarity === 'mastered') bucket.mastered++
    return {
      key: mem.key,
      op: mem.op,
      label: formatFact(mem.op, mem.a, mem.b),
      familiarity,
      reason: classifyReason(mem, now),
      attempts: mem.attempts,
      accuracy: Math.round((mem.correct / mem.attempts) * 100),
      streak: mem.consecutiveCorrect,
      retention: Math.round(retentionProbability(mem, now) * 100),
      priority: Math.round(priorityScore(mem, now) * 100),
      dueAt: mem.dueAt,
      avgResponseMs: mem.avgResponseMs,
    }
  })
  facts.sort((x, y) => y.priority - x.priority || x.label.localeCompare(y.label))
  for (const op of OPERATIONS) {
    const b = byOperation[op]
    b.accuracy = b.answered ? Math.round((b.accuracy / b.answered) * 100) : 0
  }

  const trend: TrendPoint[] = state.sessions.map((s, i) => {
    const unfamiliar = s.answers.filter((a) => PRACTICE_LEVELS.includes(a.familiarityAtAsk))
    const familiar = s.answers.filter((a) => !PRACTICE_LEVELS.includes(a.familiarityAtAsk))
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

  const totalAnswered = state.sessions.reduce((sum, s) => sum + s.total, 0)
  const totalCorrect = state.sessions.reduce((sum, s) => sum + s.correct, 0)
  return {
    totals: {
      answered: totalAnswered,
      accuracy: totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0,
      sessions: state.sessions.length,
      seenFacts: records.length,
      unfamiliarFacts: distribution.unfamiliar + distribution.learning,
      masteredFacts: distribution.mastered,
      avgResponseMs: state.sessions.length
        ? Math.round(state.sessions.reduce((sum, s) => sum + s.avgResponseMs, 0) / state.sessions.length)
        : 0,
      totalLevelUps: state.sessions.reduce((sum, s) => sum + s.levelUps, 0),
      stars: totalStars(state),
      levelsCleared: Object.values(state.levels).filter((l) => l.stars >= 1).length,
    },
    byOperation,
    distribution,
    trend,
    facts,
  }
}

/** Simulate one run with the same online selector (used for forecasts). */
export function simulateMission(
  pool: readonly Candidate[],
  memories: Record<string, FactMemory>,
  count: number,
  levelId: number | null,
  now: number,
  rng: () => number,
): Question[] {
  let simMemories = memories
  let simRetryQueue: RetryItem[] = []
  const seenKeys = new Set<string>()
  const questions: Question[] = []
  const recent: boolean[] = []
  let familiarRun = 0
  let lastKey: string | undefined

  for (let i = 0; i < count; i++) {
    const q = selectNextQuestion(
      {
        memories: simMemories,
        pool,
        seenKeys,
        retryQueue: simRetryQueue,
        answeredCount: i,
        recentAccuracy: recent.length ? recent.filter(Boolean).length / recent.length : 1,
        familiarRun,
        lastKey,
        now,
        levelId,
      },
      rng,
    )
    questions.push(q)
    const key = factKey(q.op, q.a, q.b)
    seenKeys.add(key)
    lastKey = key
    familiarRun = FAMILIAR_LEVELS.includes(q.familiarity) ? familiarRun + 1 : 0
    const mem = getMemory(simMemories, q.op, q.a, q.b)
    const p = mem.attempts === 0 ? 0.6 : retentionProbability(mem, now)
    const correct = rng() < p
    recent.push(correct)
    const record: AnswerRecord = {
      question: q,
      given: correct ? q.answer : q.answer + 1,
      correct,
      responseMs: correct ? 3500 : 7000,
      familiarityAtAsk: q.familiarity,
      reason: q.reason,
    }
    simMemories = updateMemoryWithAnswer(simMemories, record, now)
    simRetryQueue = updateRetryQueue(simRetryQueue, q, correct, i + 1)
  }
  return questions
}

export function describeOperation(op: LevelOperation): string {
  return op === 'mix' ? 'Mixed operations' : OP_LABEL[op as Operation]
}
