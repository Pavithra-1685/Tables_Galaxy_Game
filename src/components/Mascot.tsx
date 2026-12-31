import { useState } from 'react'
import { OwlArt } from './OwlArt'
import { playSound } from '../lib/sound'
import { speak } from '../lib/speech'

export type MascotMood =
  | 'idle'
  | 'thinking'
  | 'happy'
  | 'oops'
  | 'cheer'
  | 'welcome'
  | 'signin'
  | 'signup'
  | 'pin'
  | 'loading'
  | 'success'
  | 'error'

interface MascotProps {
  mood: MascotMood
  message: string
  size?: 'small' | 'medium' | 'large'
  onTapMessage?: string
  showSpeech?: boolean
  onTap?: () => void
}

export function Mascot({
  mood,
  message,
  size = 'medium',
  onTapMessage = 'You can do it! Let’s explore the galaxy!',
  showSpeech = true,
  onTap,
}: MascotProps) {
  const [tapped, setTapped] = useState(false)

  function handleTap() {
    playSound('tap')
    speak(onTapMessage)
    onTap?.()
    setTapped(true)
    window.setTimeout(() => setTapped(false), 650)
  }

  return (
    <div className={`mascot-widget mascot-${size}`}>
      {showSpeech && (
        <div className="speech-bubble" role="status" aria-live="polite">
          {tapped ? onTapMessage : message}
        </div>
      )}
      <button
        type="button"
        className={`mascot-stage mood-${mood} ${tapped ? 'is-tapped' : ''}`}
        onClick={handleTap}
        aria-label={`Pip the owl says: ${message}. Tap to hear encouragement.`}
        title="Tap Pip!"
      >
        <span className="orbit-ring" aria-hidden="true" />
        <span className="sparkle sparkle-1" aria-hidden="true">✦</span>
        <span className="sparkle sparkle-2" aria-hidden="true">✦</span>
        <OwlArt mood={mood} />
        <span className="mascot-hint">Tap Pip!</span>
      </button>
    </div>
  )
}
