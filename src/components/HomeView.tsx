import { useState } from 'react'
import { Mascot } from './Mascot'
import { PlanetArt } from './PlanetArt'
import { PlanetMapArt, PracticeMathArt, RocketArt } from './GameButtonArt'
import { MochiMotionControl } from './MochiMotionControl'
import { TOTAL_LEVELS, currentLevel } from '../lib/adventure'
import { homeInsights, planetLevelIds } from '../lib/progressInsights'
import type { MochiMotion } from '../lib/motion'
import type { LearningState } from '../types'

interface HomeViewProps {
  name: string
  state: LearningState
  motion: MochiMotion
  onMotionChange: (motion: MochiMotion) => void
  onStartAdventure: () => void
  onExplore: () => void
  onPractice: () => void
}

const GREETINGS = [
  { line: 'Welcome back, space explorer!', pose: 'wave' as const },
  { line: 'Ready for another adventure?', pose: 'happy' as const },
  { line: 'Your next planet is waiting!', pose: 'excited' as const },
  { line: 'Let’s collect some stars!', pose: 'celebrate' as const },
]

/** Full-screen game main menu with three illustrated world actions. */
export function HomeView({
  name,
  state,
  motion,
  onMotionChange,
  onStartAdventure,
  onExplore,
  onPractice,
}: HomeViewProps) {
  const nextLevel = currentLevel(state)
  const insights = homeInsights(state)
  const { theme: currentTheme, challenge } = insights
  const planetIds = planetLevelIds(insights.planetIndex)
  const planetStars = planetIds.reduce((sum, id) => sum + (state.levels[id]?.stars ?? 0), 0)
  const [greeting, setGreeting] = useState(0)
  const current = GREETINGS[greeting % GREETINGS.length]

  return (
    <div className="view home-view">
      <section className="game-world-stage home-stage" aria-labelledby="welcome-title">
        <div className="home-sky-decor" aria-hidden="true">
          <span className="home-star-home home-star-a">✦</span>
          <span className="home-star-home home-star-b">✧</span>
          <span className="home-star-home home-star-c">✦</span>
          <div className="home-orbit-planet">
            <PlanetArt index={insights.planetIndex} />
          </div>
        </div>

        <div className="home-brand-block">
          <span className="game-logo-eyebrow">✦ PLAYER MAIN MENU ✦</span>
          <h2 id="welcome-title" className="game-logo-title">Tables Galaxy</h2>
          <p className="home-greeting">Hi {name}! {challenge.title} — {challenge.detail}</p>
        </div>

        <div className="home-character">
          <Mascot
            mood={current.pose}
            message={current.line}
            size="large"
            onTapMessage={GREETINGS[(greeting + 1) % GREETINGS.length].line}
            onTap={() => setGreeting((n) => n + 1)}
          />
        </div>

        <MochiMotionControl motion={motion} onChange={onMotionChange} />

        <div className="game-action-menu" aria-label="Game menu">
          <button type="button" className="game-action-btn game-action-primary" onClick={onStartAdventure}>
            <RocketArt />
            <span className="game-action-copy">
              <strong>START ADVENTURE</strong>
              <small>Level {nextLevel} · {currentTheme.name}</small>
            </span>
            <span className="game-action-arrow" aria-hidden="true">→</span>
          </button>

          <button type="button" className="game-action-btn game-action-explore" onClick={onExplore}>
            <PlanetMapArt />
            <span className="game-action-copy">
              <strong>EXPLORE GALAXY</strong>
              <small>8 planets · 40 levels</small>
            </span>
            <span className="game-action-arrow" aria-hidden="true">→</span>
          </button>

          <button type="button" className="game-action-btn game-action-practice" onClick={onPractice}>
            <PracticeMathArt />
            <span className="game-action-copy">
              <strong>PRACTICE MATHS</strong>
              <small>+  −  ×  ÷  ·  Independent practice</small>
            </span>
            <span className="game-action-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <section className="home-progress-ribbon" aria-label="Your adventure at a glance">
        <div className="progress-medallion">
          <span className="medallion-star" aria-hidden="true">★</span>
          <strong>{insights.earnedStars}</strong>
          <span>Total stars</span>
        </div>
        <div className="progress-medallion">
          <span className="medallion-star" aria-hidden="true">✦</span>
          <strong>{insights.cleared}/{TOTAL_LEVELS}</strong>
          <span>Levels cleared</span>
        </div>
        <div className="progress-medallion">
          <span className="medallion-star" aria-hidden="true">◉</span>
          <strong>{currentTheme.name}</strong>
          <span>Current planet</span>
        </div>
        <div className="progress-journey">
          <div className="status-progress-top">
            <strong>Level {nextLevel} · {currentTheme.name}</strong>
            <span>★ {planetStars}/15 on this planet</span>
          </div>
          <div
            className="world-progress-track"
            role="progressbar"
            aria-valuenow={planetStars}
            aria-valuemin={0}
            aria-valuemax={15}
            aria-label={`${currentTheme.name} stars collected`}
          >
            <div className="world-progress-fill" style={{ width: `${(planetStars / 15) * 100}%` }} />
          </div>
        </div>
      </section>
    </div>
  )
}
