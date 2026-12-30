import { OwlArt } from './OwlArt'

interface HeaderProps {
  stars: number
  soundOn: boolean
  onToggleSound: () => void
  onBack?: () => void
  backLabel?: string
}

export function Header({
  stars,
  soundOn,
  onToggleSound,
  onBack,
  backLabel = 'Map',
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
          <div>
            <h1>Tables Galaxy</h1>
            <p className="brand-tagline">Pip’s multiplication adventure</p>
          </div>
        </div>
      </div>
      <div className="header-right">
        <button
          type="button"
          className="btn btn-icon"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          title={soundOn ? 'Sound on' : 'Sound off'}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>
        <div className="star-counter" title="Stars earned from missions">
          <span aria-hidden="true">★</span>
          <strong>{stars}</strong>
        </div>
      </div>
    </header>
  )
}
