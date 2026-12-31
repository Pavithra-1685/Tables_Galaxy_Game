import { CatArt } from './CatArt'

export type NavKey = 'home' | 'map' | 'profile' | 'analytics'

interface HeaderProps {
  stars: number
  soundOn: boolean
  onToggleSound: () => void
  activeNav: NavKey
  onNavigate: (nav: NavKey) => void
  onBack?: () => void
  backLabel?: string
  studentName: string
  onSignOut: () => void
}

const NAV_ITEMS: Array<{ key: NavKey; label: string; short: string }> = [
  { key: 'home', label: 'Home', short: 'Home' },
  { key: 'map', label: 'Explore Galaxy', short: 'Explore' },
  { key: 'profile', label: 'Profile', short: 'Profile' },
  { key: 'analytics', label: 'Analytics', short: 'Stats' },
]

export function Header({
  stars,
  soundOn,
  onToggleSound,
  activeNav,
  onNavigate,
  onBack,
  backLabel = 'Back',
  studentName,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-left">
        {onBack && (
          <button type="button" className="btn btn-ghost back-btn" onClick={onBack}>
            ← {backLabel}
          </button>
        )}
        <button type="button" className="brand brand-button" onClick={() => onNavigate('home')} aria-label="Tables Galaxy home">
          <span className="brand-avatar" aria-hidden="true">
            <CatArt mood="idle" />
          </span>
          <h1>Tables Galaxy</h1>
        </button>
      </div>

      <nav className="tab-nav" aria-label="Game navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={activeNav === item.key ? 'active' : ''}
            aria-current={activeNav === item.key ? 'page' : undefined}
            onClick={() => onNavigate(item.key)}
          >
            <span className="nav-full">{item.label}</span>
            <span className="nav-short">{item.short}</span>
          </button>
        ))}
      </nav>

      <div className="header-right">
        <button
          type="button"
          className="btn btn-icon sound-btn"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          title={soundOn ? 'Sound on — tap to mute' : 'Sound off — tap to unmute'}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>
        <div className="star-counter" title="Stars earned from levels">
          <span aria-hidden="true">★</span>
          <strong>{stars}</strong>
        </div>
        <button
          type="button"
          className="account-chip account-button"
          onClick={() => onNavigate('profile')}
          title={`My profile — ${studentName}`}
        >
          <span className="account-avatar" aria-hidden="true">{studentName.slice(0, 1).toUpperCase()}</span>
          <span className="account-name">{studentName}</span>
        </button>
        <button type="button" className="btn btn-small btn-ghost signout-btn" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </header>
  )
}
