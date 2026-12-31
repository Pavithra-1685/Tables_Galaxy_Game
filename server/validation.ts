export interface StoredState {
  memories: Record<string, unknown>
  levels: Record<string, unknown>
  sessions: unknown[]
}

export function validateLearningState(input: unknown): StoredState | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const raw = input as Record<string, unknown>
  if (!raw.memories || typeof raw.memories !== 'object' || Array.isArray(raw.memories)) return null
  if (!raw.levels || typeof raw.levels !== 'object' || Array.isArray(raw.levels)) return null
  if (!Array.isArray(raw.sessions) || raw.sessions.length > 500) return null
  return {
    memories: raw.memories as Record<string, unknown>,
    levels: raw.levels as Record<string, unknown>,
    sessions: raw.sessions,
  }
}

export function emptyState(): StoredState {
  return { memories: {}, levels: {}, sessions: [] }
}
