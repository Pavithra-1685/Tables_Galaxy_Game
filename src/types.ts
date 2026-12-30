export const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const

export type TableNumber = (typeof TABLES)[number]
export type Mode = 'learn' | 'practice' | 'quiz'
export type SessionMode = Exclude<Mode, 'learn'>
export type Familiarity = 'unseen' | 'unfamiliar' | 'learning' | 'familiar' | 'mastered'
export type SelectionReason = 'new' | 'weak' | 'due' | 'reinforce' | 'retry'

export interface Question {
  id: string
  factorA: number
  factorB: number
  answer: number
  /** Why the adaptive model selected this question. */
  reason: SelectionReason
  /** Familiarity level at the moment the question was generated. */
  familiarity: Familiarity
}

export interface AnswerRecord {
  question: Question
  given: number | null
  correct: boolean
  timedOut: boolean
  /** Time from question display to answer, in milliseconds. */
  responseMs: number
  familiarityAtAsk: Familiarity
  reason: SelectionReason
}

export interface SessionResult {
  mode: SessionMode
  tables: number[]
  answers: AnswerRecord[]
  correct: number
  total: number
  bestStreak: number
  stars: number
  elapsedSeconds: number
}

export interface TableStat {
  bestScore: number
  stars: number
  sessions: number
}

export interface Progress {
  tables: Record<number, TableStat>
  totalSessions: number
  totalCorrect: number
  totalAnswered: number
}

/** Memory of a single canonical multiplication fact (commutative: 3x7 == 7x3). */
export interface FactMemory {
  key: string
  a: number
  b: number
  attempts: number
  correct: number
  consecutiveCorrect: number
  lapses: number
  lastSeenAt: number
  lastCorrectAt: number | null
  /** SM-2-like ease factor, 1.3 - 3.0. */
  ease: number
  /** Spaced-repetition stability (days) used by the forgetting curve. */
  stabilityDays: number
  /** Next scheduled review time (ms epoch). */
  dueAt: number
  /** Average time to answer (ms). */
  avgResponseMs: number
  /** Whether each factor order (a×b and b×a) has been seen. */
  seenOrders: { forward: boolean; reverse: boolean }
  history: Array<{ at: number; correct: boolean; timedOut: boolean; responseMs: number }>
}

export interface SessionSummary {
  id: string
  at: number
  mode: SessionMode
  tables: number[]
  total: number
  correct: number
  stars: number
  elapsedSeconds: number
  unfamiliarCount: number
  familiarCount: number
  newFactsCount: number
  levelUps: number
  avgResponseMs: number
  answers: AnswerRecord[]
}

export interface LearningState {
  memories: Record<string, FactMemory>
  sessions: SessionSummary[]
  progress: Progress
}

export interface SessionConfig {
  mode: SessionMode
  tables: number[]
  /** Snapshot of progress at mission start; selection refreshes after every answer. */
  memories: Record<string, FactMemory>
  questionCount: number
}
