import { OwlArt } from './OwlArt'

export type AppTab = 'play' | 'analytics'

interface HeaderProps {
  stars: number
  soundOn: boolean
  onToggleSound: () => void
  activeTab: AppTab
  onTabChange: (tab: AppTab) => void
  onBack?: () => void
  backLabel?: string
  studentName?: string
  onSignOut?: () => void
}

export function Header({
  stars,
  soundOn,
  onToggleSound,
  activeTab,
  onTabChange,
  onBack,
  backLabel = 'Map',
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
        <div className="brand">
          <span className="brand-avatar" aria-hidden="true">
            <OwlArt mood="idle" />
          </span>
          <div className="brand-text">
            <h1>Tables Galaxy</h1>
            <p className="brand-tagline">Pip’s planet adventure</p>
          </div>
        </div>
      </div>
      <div className="header-right">
        <nav className="tab-nav" aria-label="Main sections">
          <button
            type="button"
            className={activeTab === 'play' ? 'active' : ''}
            aria-current={activeTab === 'play' ? 'page' : undefined}
            onClick={() => onTabChange('play')}
          >
            <span aria-hidden="true">✦</span> Game
          </button>
          <button
            type="button"
            className={activeTab === 'analytics' ? 'active' : ''}
            aria-current={activeTab === 'analytics' ? 'page' : undefined}
            onClick={() => onTabChange('analytics')}
          >
            <span aria-hidden="true">◎</span> Analytics
          </button>
        </nav>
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
        {studentName && (
          <div className="account-chip" title={`Signed in as ${studentName}`}>
            <span className="account-avatar" aria-hidden="true">{studentName.slice(0, 1).toUpperCase()}</span>
            <span className="account-name">{studentName}</span>
            {onSignOut && (
              <button type="button" className="btn btn-small btn-ghost signout-btn" onClick={onSignOut}>
                Sign out
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
