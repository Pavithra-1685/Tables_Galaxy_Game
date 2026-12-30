let enabled = true
let audioContext: AudioContext | null = null

export type SoundKind = 'tap' | 'correct' | 'wrong' | 'win' | 'hint'

const NOTES: Record<SoundKind, number[]> = {
  tap: [520],
  correct: [523, 659, 784],
  wrong: [330, 262],
  win: [523, 659, 784, 1047],
  hint: [440, 554],
}

export function setSoundEnabled(value: boolean): void {
  enabled = value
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
      const start = now + i * 0.09
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.2)
    })
  } catch {
    // Sound is an optional enhancement; ignore unsupported audio.
  }
}
