const STORAGE_KEY = 'tables-galaxy-sound'
let enabled = loadEnabled()
let audioContext: AudioContext | null = null

export type SoundKind = 'tap' | 'correct' | 'wrong' | 'win' | 'hint'

const NOTES: Record<SoundKind, number[]> = {
  tap: [520],
  correct: [523, 659, 784],
  wrong: [330, 262],
  win: [523, 659, 784, 1047],
  hint: [440, 554],
}

function loadEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw !== null) return raw === 'on'
  } catch {
    // Ignore storage errors.
  }
  return true
}

export function isSoundEnabled(): boolean {
  return enabled
}

export function setSoundEnabled(value: boolean): void {
  enabled = value
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off')
  } catch {
    // Ignore storage errors.
  }
  if (!value && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  if (value) playSound('tap')
}

export function playSound(kind: SoundKind): void {
  if (!enabled || typeof window === 'undefined') return
  const AudioCtor = window.AudioContext
  if (!AudioCtor) return

  try {
    if (!audioContext) audioContext = new AudioCtor()
    if (audioContext.state === 'suspended') void audioContext.resume()
    const ctx = audioContext
    const now = ctx.currentTime

    NOTES[kind].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const start = now + i * 0.07
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.07, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.18)
    })
  } catch {
    // Sound is an optional enhancement; ignore unsupported audio.
  }
}
