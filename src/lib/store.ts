import { emptyLearningState } from './adventure'
import type { LearningState } from '../types'

const STORAGE_KEY = 'tables-galaxy-adventure-v3'

export function loadLearningState(): LearningState {
  if (typeof window === 'undefined') return emptyLearningState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LearningState>
      return {
        memories: parsed.memories && typeof parsed.memories === 'object' ? parsed.memories : {},
        levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      }
    }
  } catch {
    // Fall through to a fresh state if storage is corrupt.
  }
  return emptyLearningState()
}

export function saveLearningState(state: LearningState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage errors (private browsing / quota).
  }
}

export function clearLearningState(): LearningState {
  const fresh = emptyLearningState()
  saveLearningState(fresh)
  return fresh
}
