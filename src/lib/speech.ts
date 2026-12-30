import { isSoundEnabled } from './sound'

export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Read a question or cheer aloud — only when sound is switched on. */
export function speak(text: string): void {
  if (!isSoundEnabled() || !isSpeechAvailable()) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 1.08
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
