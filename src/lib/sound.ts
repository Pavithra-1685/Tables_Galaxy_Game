const STORAGE_KEY = 'tables-galaxy-sound'
let enabled = loadEnabled()
let audioContext: AudioContext | null = null

export type SoundKind = 'tap' | 'correct' | 'wrong' | 'win' | 'hint' | 'perfect'

const NOTES: Record<SoundKind, number[]> = {
  tap: [520],
  correct: [523, 659, 784],
  wrong: [330, 262],
  win: [523, 659, 784, 1047],
  hint: [440, 554],
  // Exciting celebratory fanfare for a perfect 6/6 or 6-in-a-row win.
  perfect: [523, 659, 784, 988, 1175, 1319, 1568],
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

    if (kind === 'perfect') {
      // Bright celebratory melody for a perfect 6/6 or 6-correct streak.
      const melody: Array<{ f: number; t: number; d: number; type?: OscillatorType; gain?: number }> = [
        { f: 523.25, t: 0, d: 0.14, type: 'triangle', gain: 0.08 },
        { f: 659.25, t: 0.1, d: 0.14, type: 'triangle', gain: 0.08 },
        { f: 783.99, t: 0.2, d: 0.16, type: 'triangle', gain: 0.09 },
        { f: 1046.5, t: 0.34, d: 0.28, type: 'triangle', gain: 0.1 },
        { f: 783.99, t: 0.5, d: 0.12, type: 'sine', gain: 0.05 },
        { f: 1046.5, t: 0.58, d: 0.12, type: 'sine', gain: 0.05 },
        { f: 1318.5, t: 0.66, d: 0.36, type: 'triangle', gain: 0.1 },
      ]
      melody.forEach((note) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = note.type ?? 'sine'
        osc.frequency.value = note.f
        const start = now + note.t
        const peak = note.gain ?? 0.08
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + note.d)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(start)
        osc.stop(start + note.d + 0.02)
      })
      return
    }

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
