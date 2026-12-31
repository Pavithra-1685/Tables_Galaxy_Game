import { Mascot } from './Mascot'
import { TOTAL_LEVELS } from '../lib/adventure'
import { homeInsights } from '../lib/progressInsights'

interface ProfileViewProps {
  name: string
  state: import('../types').LearningState
  onPractice: () => void
  onHome: () => void
}

/** Player profile and gateway to independent maths practice. */
export function ProfileView({ name, state, onPractice, onHome }: ProfileViewProps) {
  const insights = homeInsights(state)

  return (
    <div className="view profile-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">My Profile</span>
          <h2>Hello, {name}!</h2>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onHome}>
          ← Main menu
        </button>
      </div>

      <section className="profile-hero">
        <div className="profile-id">
          <span className="profile-avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
          <div>
            <h3>{name}</h3>
            <p className="muted">Space explorer · Currently on {insights.theme.name}</p>
          </div>
        </div>
        <Mascot
          mood={insights.earnedStars > 0 ? 'happy' : 'welcome'}
          message="Ready to practise your maths?"
          size="medium"
          onTapMessage="Practice makes you stronger!"
        />
      </section>

      <section className="home-status" aria-label="Player statistics">
        <div className="status-figure">
          <strong>★ {insights.earnedStars}</strong>
          <span>Total stars</span>
        </div>
        <div className="status-figure">
          <strong>{insights.cleared}/{TOTAL_LEVELS}</strong>
          <span>Levels cleared</span>
        </div>
        <div className="status-figure">
          <strong>{insights.theme.name}</strong>
          <span>Current planet</span>
        </div>
        <div className="status-figure">
          <strong>{insights.bestStreak}</strong>
          <span>Best streak</span>
        </div>
      </section>

      <button type="button" className="btn btn-primary btn-large practice-cta" onClick={onPractice}>
        PRACTICE MATHS <span aria-hidden="true">→</span>
      </button>

      <section className="card achievements-card" aria-labelledby="profile-achievements">
        <div className="section-head compact">
          <h3 id="profile-achievements">Achievements</h3>
          <span className="muted small-count">{insights.earnedBadges.length}/{insights.achievements.length} unlocked</span>
        </div>
        <div className="badge-row">
          {insights.achievements.map((a) => (
            <div
              key={a.id}
              className={`badge-chip ${a.earned ? 'is-earned' : 'is-locked'}`}
              title={`${a.title}: ${a.detail} (${a.progress}/${a.target})`}
            >
              <strong>{a.title}</strong>
              <span>{a.earned ? '★' : `${a.progress}/${a.target}`}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
