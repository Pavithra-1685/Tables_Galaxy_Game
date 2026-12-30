export function isSpeechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Read a multiplication fact aloud to support auditory learners. */
export function speak(text: string): void {
  if (!isSpeechAvailable()) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1.1
    window.speechSynthesis.speak(utterance)
  } catch {
    // Speech is an optional enhancement; ignore unsupported voices/engines.
  }
}
