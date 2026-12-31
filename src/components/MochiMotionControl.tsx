import { playSound } from '../lib/sound'
import type { MochiMotion } from '../lib/motion'

const OPTIONS: Array<{ value: MochiMotion; label: string; title: string }> = [
  { value: 'fast', label: 'Fast', title: 'Mochi moves and jumps quickly' },
  { value: 'slow', label: 'Slow', title: 'Mochi moves gently' },
  { value: 'stop', label: 'Stop', title: 'Mochi stays still' },
]

interface MochiMotionControlProps {
  motion: MochiMotion
  onChange: (motion: MochiMotion) => void
}

/** Child-friendly control for Mochi's movement speed. */
export function MochiMotionControl({ motion, onChange }: MochiMotionControlProps) {
  return (
    <div className="mochi-motion-control" role="group" aria-label="Mochi movement speed">
      <span className="mochi-motion-label">Mochi motion</span>
      <div className="mochi-motion-options">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`mochi-motion-btn ${motion === option.value ? 'is-active' : ''}`}
            aria-pressed={motion === option.value}
            title={option.title}
            onClick={() => {
              playSound('tap')
              onChange(option.value)
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
