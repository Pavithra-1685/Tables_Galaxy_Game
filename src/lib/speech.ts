import { isSoundEnabled } from './sound'

export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickChildlikeVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechAvailable()) return null
  const synth = window.speechSynthesis as SpeechSynthesis & { getVoices?: () => SpeechSynthesisVoice[] }
  if (typeof synth.getVoices !== 'function') return null
  const voices = synth.getVoices()
  if (!voices.length) return null
  const preferred = [/child/i, /kid/i, /girl/i, /boy/i, /zira/i, /samantha/i, /google uk english female/i, /google us english/i]
  for (const pattern of preferred) {
    const v = voices.find((voice) => pattern.test(voice.name))
    if (v) return v
  }
  const en = voices.find((v) => /^en/i.test(v.lang))
  return en ?? voices[0] ?? null
}

/** Read a question or cheer aloud — only when sound is switched on. */
export function speak(text: string): void {
  if (!isSoundEnabled() || !isSpeechAvailable()) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    const voice = pickChildlikeVoice()
    if (voice) utterance.voice = voice
    // Tuned for a friendly, child-like character feel while staying natural.
    utterance.rate = 1.02
    utterance.pitch = 1.35
    utterance.volume = 1
    window.speechSynthesis.speak(utterance)
  } catch {
    // Speech is an optional enhancement; ignore unsupported voices/engines.
  }
}

export function speakSymbol(op: string, a: number, b: number, answer?: number): string {
  const words: Record<string, string> = {
    '+': 'plus',
    '−': 'minus',
    '×': 'times',
    '÷': 'divided by',
  }
  return answer === undefined
    ? `${a} ${words[op] ?? op} ${b}`
    : `${a} ${words[op] ?? op} ${b} equals ${answer}`
}
