import type { Progress, SessionResult, TableStat } from '../types'

const STORAGE_KEY = 'tables-galaxy-progress-v1'

export function emptyProgress(): Progress {
  return {
    tables: {},
    totalSessions: 0,
    totalCorrect: 0,
    totalAnswered: 0,
  }
}

export function emptyTableStat(): TableStat {
  return { bestScore: 0, stars: 0, sessions: 0 }
}

export function loadProgress(): Progress {
  if (typeof window === 'undefined') return emptyProgress()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Partial<Progress>
    return {
      tables: parsed.tables && typeof parsed.tables === 'object' ? parsed.tables : {},
      totalSessions: Number(parsed.totalSessions) || 0,
      totalCorrect: Number(parsed.totalCorrect) || 0,
      totalAnswered: Number(parsed.totalAnswered) || 0,
    }
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(progress: Progress): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Storage may be unavailable (private mode / quota); progress stays in memory.
  }
}

export function clearProgress(): Progress {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors.
    }
  }
  return emptyProgress()
}

/**
 * Merge a completed session into saved progress.
 * Per-table best scores and stars are tracked for single-table sessions so
 * they accurately reflect mastery of that table.
 */
export function withResult(progress: Progress, result: SessionResult): Progress {
  const tables = { ...progress.tables }
  const percent = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  if (result.tables.length === 1) {
    const table = result.tables[0]
    const prev = tables[table] ?? emptyTableStat()
    tables[table] = {
      bestScore: Math.max(prev.bestScore, percent),
      stars: Math.max(prev.stars, result.stars),
      sessions: prev.sessions + 1,
    }
  }

  return {
    tables,
    totalSessions: progress.totalSessions + 1,
    totalCorrect: progress.totalCorrect + result.correct,
    totalAnswered: progress.totalAnswered + result.total,
  }
}
