import type { LearningState } from '../types'

const LEGACY_STORAGE_KEY = 'tables-galaxy-adventure-v3'

/**
 * One-time migration from the old browser-only storage into a newly created
 * student account. Reading removes the key so progress never leaks to a second
 * account on the same device.
 */
export function consumeLegacyState(): LearningState | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return undefined
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
    const parsed = JSON.parse(raw) as Partial<LearningState>
    return {
      memories: parsed.memories && typeof parsed.memories === 'object' ? parsed.memories : {},
      levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    }
  } catch {
    return undefined
  }
}
