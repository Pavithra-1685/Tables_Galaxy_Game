import { CatArt } from './CatArt'
import { PracticeMathArt } from './GameButtonArt'
import { Mascot } from './Mascot'
import { TOTAL_LEVELS } from '../lib/adventure'
import { homeInsights } from '../lib/progressInsights'
import type { LearningState } from '../types'

interface ProfileViewProps {
  name: string
  state: LearningState
  onPractice: () => void
  onHome: () => void
}

/** Game-style player character screen and gateway to independent maths practice. */
export function ProfileView({ name, state, onPractice, onHome }: ProfileViewProps) {
  const insights = homeInsights(state)

  return (
    <div className="view profile-view">
      <section className="character-card game-world-stage" aria-labelledby="character-title">
        <div className="character-portrait">
          <div className="character-portrait-glow" aria-hidden="true" />
          <CatArt mood="celebrate" />
          <span className="character-level-tag" aria-hidden="true">★ {insights.earnedStars}</span>
        </div>

        <div className="character-info">
          <span className="eyebrow">✦ SPACE EXPLORER CARD ✦</span>
          <h2 id="character-title">{name}</h2>
          <p className="muted">Currently exploring {insights.theme.name}</p>
          <Mascot
            mood="happy"
            message="Ready to practise your maths?"
            size="small"
            onTapMessage="Practice makes you stronger!"
          />
        </div>
      </section>

      <section className="character-stats" aria-label="Player statistics">
        <div className="stat-medallion stat-medallion-gold">
          <span className="stat-medallion-icon" aria-hidden="true">★</span>
          <strong>{insights.earnedStars}</strong>
          <span>Total stars</span>
        </div>
        <div className="stat-medallion stat-medallion-sky">
          <span className="stat-medallion-icon" aria-hidden="true">✦</span>
          <strong>{insights.cleared}/{TOTAL_LEVELS}</strong>
          <span>Levels cleared</span>
        </div>
        <div className="stat-medallion stat-medallion-lavender">
          <span className="stat-medallion-icon" aria-hidden="true">◉</span>
          <strong>{insights.theme.name}</strong>
          <span>Current planet</span>
        </div>
        <div className="stat-medallion stat-medallion-mint">
          <span className="stat-medallion-icon" aria-hidden="true">✧</span>
          <strong>{insights.bestStreak}</strong>
          <span>Best streak</span>
        </div>
      </section>

      <button type="button" className="game-action-btn game-action-practice practice-cta" onClick={onPractice}>
        <PracticeMathArt />
        <span className="game-action-copy">
          <strong>PRACTICE MATHS</strong>
          <small>Addition · Subtraction · Multiplication · Division</small>
        </span>
        <span className="game-action-arrow" aria-hidden="true">→</span>
      </button>

      <section className="card achievements-card" aria-labelledby="profile-achievements">
        <div className="section-head compact">
          <div>
            <span className="eyebrow">Trophy shelf</span>
            <h3 id="profile-achievements">Achievements</h3>
          </div>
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
        <div className="character-footer">
          <button type="button" className="btn btn-small btn-ghost" onClick={onHome}>
            ← Main menu
          </button>
        </div>
      </section>
    </div>
  )
}
