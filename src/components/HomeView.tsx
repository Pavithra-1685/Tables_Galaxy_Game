import { useState } from 'react'
import { Mascot } from './Mascot'
import { PlanetArt } from './PlanetArt'
import { TOTAL_LEVELS, currentLevel } from '../lib/adventure'
import { homeInsights, planetLevelIds } from '../lib/progressInsights'

interface HomeViewProps {
  name: string
  state: import('../types').LearningState
  onStartAdventure: () => void
  onExplore: () => void
  onProfile: () => void
}

const GREETINGS = [
  'Ready to explore?',
  'Your next star is waiting!',
  'Let’s fly to the next planet!',
]

/** Main game menu: Play, Discover and Practice. */
export function HomeView({ name, state, onStartAdventure, onExplore, onProfile }: HomeViewProps) {
  const nextLevel = currentLevel(state)
  const insights = homeInsights(state)
  const { theme: currentTheme, challenge } = insights
  const planetIds = planetLevelIds(insights.planetIndex)
  const planetStars = planetIds.reduce((sum, id) => sum + (state.levels[id]?.stars ?? 0), 0)
  const [line, setLine] = useState(-1)

  return (
    <div className="view home-view">
      <section className="home-hero" aria-labelledby="welcome-title">
        <div className="hero-copy">
          <span className="eyebrow">Tables Galaxy · Main Menu</span>
          <h2 id="welcome-title">Your Math Adventure Starts Here!</h2>
          <p>
            Welcome, {name}! Explore magical planets, solve exciting math challenges and collect stars along the way!
          </p>

          <div className="menu-options" aria-label="Game menu">
            <button type="button" className="btn btn-primary btn-large menu-play" onClick={onStartAdventure}>
              START ADVENTURE <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn btn-ghost btn-large menu-explore" onClick={onExplore}>
              Explore Galaxy <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn btn-ghost btn-large menu-profile" onClick={onProfile}>
              My Profile · Maths Practice <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <div className="hero-mascot">
          <div className="hero-planet" aria-hidden="true">
            <PlanetArt index={insights.planetIndex} />
          </div>
          <Mascot
            mood={insights.earnedStars > 0 ? 'happy' : 'welcome'}
            message={line < 0 ? `Hi ${name}! ${GREETINGS[0]}` : GREETINGS[line % GREETINGS.length]}
            size="medium"
            onTapMessage={GREETINGS[Math.max(0, line + 1) % GREETINGS.length]}
            onTap={() => setLine((n) => n + 1)}
          />
        </div>
      </section>

      <section className="home-status" aria-label="Your adventure at a glance">
        <div className="status-figure">
          <strong>★ {insights.earnedStars}</strong>
          <span>Total stars</span>
        </div>
        <div className="status-figure">
          <strong>{insights.cleared}/{TOTAL_LEVELS}</strong>
          <span>Levels cleared</span>
        </div>
        <div className="status-figure">
          <strong>{currentTheme.name}</strong>
          <span>Current planet</span>
        </div>
        <div className="status-progress">
          <div className="status-progress-top">
            <strong>Level {nextLevel} · {currentTheme.name}</strong>
            <span>★ {planetStars}/15 on this planet</span>
          </div>
          <div className="world-progress-track" role="progressbar" aria-valuenow={planetStars}
            aria-valuemin={0} aria-valuemax={15} aria-label={`${currentTheme.name} stars collected`}>
            <div className="world-progress-fill" style={{ width: `${(planetStars / 15) * 100}%` }} />
          </div>
          <span className="muted">Daily Space Mission: {challenge.title} — {challenge.detail}</span>
        </div>
      </section>
    </div>
  )
}
