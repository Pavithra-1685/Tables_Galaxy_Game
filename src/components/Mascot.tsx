import { useState } from 'react'
import { CatArt } from './CatArt'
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
  | 'excited'
  | 'wave'
  | 'fly'
  | 'celebrate'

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
    window.setTimeout(() => setTapped(false), 350)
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
        aria-label={`Mochi the space explorer says: ${message} Tap to hear encouragement.`}
        title="Tap Mochi"
      >
        <CatArt mood={mood} />
      </button>
    </div>
  )
}
