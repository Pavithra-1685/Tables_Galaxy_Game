import { CatArt } from './CatArt'
import type { NavKey } from '../types'

export type { NavKey }

interface HeaderProps {
  stars: number
  soundOn: boolean
  onToggleSound: () => void
  studentName: string
  onNavigate: (nav: NavKey) => void
  menuOpen: boolean
  onToggleMenu: () => void
  onBack?: () => void
  backLabel?: string
  hideAvatar?: boolean
  showSound?: boolean
}

/** Compact game HUD — avatar, player, stars, sound and in-game menu button. */
export function Header({
  stars,
  soundOn,
  onToggleSound,
  studentName,
  onNavigate,
  menuOpen,
  onToggleMenu,
  onBack,
  backLabel = 'Back',
  hideAvatar = false,
  showSound = false,
}: HeaderProps) {
  return (
    <header className="game-hud">
      <div className="hud-cluster">
        {onBack && (
          <button type="button" className="hud-back-btn" onClick={onBack} aria-label={`Back to ${backLabel}`}>
            <span className="hud-back-label">{backLabel}</span>
          </button>
        )}
        {!hideAvatar && (
          <button
            type="button"
            className="hud-avatar-btn"
            onClick={() => onNavigate('home')}
            aria-label="Go to main menu"
            title="Go to main menu"
          >
            <span className="hud-avatar"><CatArt mood="wave" /></span>
          </button>
        )}
        <button
          type="button"
          className="hud-identity"
          onClick={() => onNavigate('profile')}
          aria-label={`My character — ${studentName}`}
        >
          <strong>{studentName}</strong>
          <span>Space Explorer</span>
        </button>
      </div>

      <div className="hud-cluster hud-actions">
        <div className="hud-star-pill" title="Stars earned from levels">
          <span aria-hidden="true">★</span>
          <strong>{stars}</strong>
        </div>
        {showSound && (
          <button
            type="button"
            className="hud-icon-btn"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
            title={soundOn ? 'Sound on — tap to mute' : 'Sound off — tap to unmute'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
        )}
        <button
          type="button"
          className={`hud-icon-btn hud-menu-btn ${menuOpen ? 'is-open' : ''}`}
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-label="Open game menu"
          title="Game menu"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <rect x="3" y="5" width="18" height="3" rx="1.5" />
            <rect x="3" y="10.5" width="18" height="3" rx="1.5" />
            <rect x="3" y="16" width="18" height="3" rx="1.5" />
          </svg>
        </button>
      </div>

    </header>
  )
}
