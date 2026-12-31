export type MochiMotion = 'fast' | 'slow' | 'stop'

const STORAGE_KEY = 'tg_mochi_motion'
const MODES: MochiMotion[] = ['fast', 'slow', 'stop']

/** Motion speed chosen for Mochi's animations; persisted across visits. */
export function readMochiMotion(): MochiMotion {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved && MODES.includes(saved as MochiMotion)) return saved as MochiMotion
  } catch {
    // Storage may be unavailable in a restricted WebView.
  }
  return 'fast'
}

export function saveMochiMotion(motion: MochiMotion): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, motion)
  } catch {
    // Ignore storage failures; the setting still applies for this session.
  }
}
