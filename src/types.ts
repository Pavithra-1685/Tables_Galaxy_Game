export const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const

export type TableNumber = (typeof TABLES)[number]
export type Mode = 'learn' | 'practice' | 'quiz'
export type SessionMode = Exclude<Mode, 'learn'>

export interface Question {
  id: string
  factorA: number
  factorB: number
  answer: number
  choices: number[]
}

export interface AnswerRecord {
  question: Question
  given: number | null
  correct: boolean
  timedOut: boolean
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
  /** Best percentage score achieved in a single-table session (0-100). */
  bestScore: number
  /** Best star rating achieved in a single-table session (0-3). */
  stars: number
  /** Number of completed single-table sessions. */
  sessions: number
}

export interface Progress {
  tables: Record<number, TableStat>
  totalSessions: number
  totalCorrect: number
  totalAnswered: number
}

export interface SessionConfig {
  tables: number[]
  mode: SessionMode
  questionCount: number
  timed: boolean
}
