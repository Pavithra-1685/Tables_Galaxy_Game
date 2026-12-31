export type NavKey = 'home' | 'map' | 'profile' | 'analytics'
export type Operation = 'add' | 'sub' | 'mul' | 'div'
export type LevelOperation = Operation | 'mix'
export type Familiarity = 'unseen' | 'unfamiliar' | 'learning' | 'familiar' | 'mastered'
export type SelectionReason = 'new' | 'weak' | 'due' | 'reinforce' | 'retry'

export const OPERATIONS: Operation[] = ['add', 'sub', 'mul', 'div']
export const OP_SYMBOL: Record<Operation, string> = {
  add: '+',
  sub: '−',
  mul: '×',
  div: '÷',
}
export const OP_LABEL: Record<Operation, string> = {
  add: 'Addition',
  sub: 'Subtraction',
  mul: 'Multiplication',
  div: 'Division',
}

export interface Question {
  id: string
  op: Operation
  a: number
  b: number
  answer: number
  reason: SelectionReason
  familiarity: Familiarity
  levelId: number | null
}

export interface AnswerRecord {
  question: Question
  given: number | null
  correct: boolean
  responseMs: number
  familiarityAtAsk: Familiarity
  reason: SelectionReason
}

export interface FactMemory {
  key: string
  op: Operation
  a: number
  b: number
  attempts: number
  correct: number
  consecutiveCorrect: number
  lapses: number
  lastSeenAt: number
  ease: number
  stabilityDays: number
  dueAt: number
  avgResponseMs: number
  history: Array<{ at: number; correct: boolean; responseMs: number }>
}

export interface LevelSpec {
  id: number
  planet: number
  name: string
  op: LevelOperation
  min: number
  max: number
  count: number
}

export interface LevelRecord {
  stars: number
  bestScore: number
  attempts: number
}

export interface SessionSummary {
  id: string
  at: number
  completed: boolean
  mode: 'level' | 'trainer'
  levelId: number | null
  op: LevelOperation
  total: number
  correct: number
  stars: number
  elapsedSeconds: number
  unfamiliarCount: number
  levelUps: number
  avgResponseMs: number
  answers: AnswerRecord[]
}

export interface LearningState {
  memories: Record<string, FactMemory>
  levels: Record<number, LevelRecord>
  sessions: SessionSummary[]
}

export interface SessionResult {
  /** False when a mission is abandoned mid-way; memories still get saved. */
  finalized?: boolean
  mode: 'level' | 'trainer'
  levelId: number | null
  op: LevelOperation
  answers: AnswerRecord[]
  correct: number
  total: number
  bestStreak: number
  stars: number
  elapsedSeconds: number
}

export interface SessionConfig {
  mode: 'level' | 'trainer'
  levelId: number | null
  op: LevelOperation
  count: number
  /** Snapshot of progress at mission start; selection refreshes after every answer. */
  memories: Record<string, FactMemory>
  /** Optional first question, used by the "train any numbers" drill. */
  seed?: Question
}
