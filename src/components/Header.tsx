interface HeaderProps {
  stars: number
  onBack?: () => void
  backLabel?: string
}

export function Header({ stars, onBack, backLabel = 'Home' }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-left">
        {onBack && (
          <button type="button" className="btn btn-ghost back-btn" onClick={onBack}>
            ← {backLabel}
          </button>
        )}
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">✖️</span>
          <div>
            <h1>Tables Galaxy</h1>
            <p className="brand-tagline">Multiply, play, and shine!</p>
          </div>
        </div>
      </div>
      <div className="star-counter" title="Stars earned from quizzes">
        <span aria-hidden="true">⭐</span>
        <strong>{stars}</strong>
      </div>
    </header>
  )
}
