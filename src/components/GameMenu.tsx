import { useEffect, type ReactNode } from 'react'
import { PlanetMapArt } from './GameButtonArt'
import type { NavKey } from '../types'
interface GameMenuProps {
  studentName: string
  stars: number
  soundOn: boolean
  onToggleSound: () => void
  onNavigate: (nav: NavKey) => void
  onSignOut: () => void
  onClose: () => void
}

/** In-game pop-up menu — replaces the traditional website navigation bar. */
export function GameMenu({
  studentName,
  stars,
  soundOn,
  onToggleSound,
  onNavigate,
  onSignOut,
  onClose,
}: GameMenuProps) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const items: Array<{ key: NavKey; title: string; detail: string; art: ReactNode; className: string }> = [
    {
      key: 'map',
      title: 'Explore Galaxy',
      detail: '8 planets · 40 levels',
      art: <PlanetMapArt />,
      className: 'menu-tile-map',
    },
    {
      key: 'profile',
      title: 'My Character',
      detail: 'Profile & achievements',
      art: (
        <svg className="menu-btn-art" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
          <circle cx="48" cy="48" r="42" fill="#F0E2FF" opacity="0.22" />
          <circle cx="48" cy="38" r="14" fill="#F9EFE3" stroke="#24344D" strokeWidth="2.5" />
          <path d="M24 80c2-14 12-22 24-22s22 8 24 22" fill="#C9B6F2" stroke="#24344D" strokeWidth="2.5" />
          <circle cx="43" cy="36" r="2.5" fill="#24344D" />
          <circle cx="53" cy="36" r="2.5" fill="#24344D" />
          <path d="M43 44c3 3 7 3 10 0" fill="none" stroke="#24344D" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="56" r="5" fill="#F6DD9E" />
          <circle cx="64" cy="56" r="5" fill="#F6DD9E" />
        </svg>
      ),
      className: 'menu-tile-character',
    },
    {
      key: 'analytics',
      title: 'Galaxy Stats',
      detail: 'Progress & achievements',
      art: (
        <svg className="menu-btn-art" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
          <circle cx="48" cy="48" r="42" fill="#F6DD9E" opacity="0.16" />
          <rect x="20" y="54" width="12" height="22" rx="5" fill="#8FD3F4" stroke="#24344D" strokeWidth="2.5" />
          <rect x="42" y="40" width="12" height="36" rx="5" fill="#9BE0C4" stroke="#24344D" strokeWidth="2.5" />
          <rect x="64" y="26" width="12" height="50" rx="5" fill="#F6DD9E" stroke="#24344D" strokeWidth="2.5" />
          <path d="M16 78h64" stroke="#24344D" strokeWidth="3" strokeLinecap="round" />
          <path d="M48 18l2.5 5.5 6 .8-4.4 4.2 1 6-5.1-2.8-5.1 2.8 1-6-4.4-4.2 6-.8z" fill="#C9A04B" stroke="#24344D" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      ),
      className: 'menu-tile-stats',
    },
  ]

  return (
    <div className="game-menu-overlay" onClick={onClose}>
      <div
        className="game-menu-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-menu-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="game-menu-close" onClick={onClose} aria-label="Close game menu">
          ×
        </button>

        <div className="game-menu-head">
          <div>
            <span className="eyebrow">Galaxy Menu</span>
            <h2 id="game-menu-title">Where to next, {studentName}?</h2>
            <p className="muted">★ {stars} stars collected so far</p>
          </div>
        </div>

        <div className="game-menu-grid">
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`game-menu-tile ${item.className}`}
              onClick={() => onNavigate(item.key)}
            >
              {item.art}
              <span className="game-menu-tile-copy">
                <strong>{item.title}</strong>
                <small>{item.detail}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="game-menu-footer">
          <button
            type="button"
            className="btn btn-small btn-ghost"
            onClick={onToggleSound}
            aria-pressed={soundOn}
          >
            {soundOn ? '🔊 Sound on' : '🔇 Sound off'}
          </button>
          <button type="button" className="btn btn-small btn-ghost" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
