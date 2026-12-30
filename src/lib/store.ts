import { emptyLearningState } from './learningModel'
import { emptyProgress, loadProgress } from './progress'
import type { LearningState } from '../types'

const STORAGE_KEY = 'tables-galaxy-learning-v2'
const LEGACY_KEY = 'tables-galaxy-progress-v1'

export function loadLearningState(): LearningState {
  if (typeof window === 'undefined') return emptyLearningState(emptyProgress())
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LearningState>
      return {
        memories: parsed.memories && typeof parsed.memories === 'object' ? parsed.memories : {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        progress: parsed.progress ?? loadProgress(),
      }
    }
  } catch {
    // Fall through to a fresh state if storage is corrupt.
  }
  return emptyLearningState(loadProgress())
}

export function saveLearningState(state: LearningState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage may be unavailable (private mode / quota); keep state in memory.
  }
}

export function clearLearningState(): LearningState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
      window.localStorage.removeItem(LEGACY_KEY)
    } catch {
      // Ignore storage errors.
    }
  }
  return emptyLearningState(emptyProgress())
}
