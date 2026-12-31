import { useState } from 'react'
import { GalaxyBackdrop } from './GalaxyBackdrop'
import { Mascot } from './Mascot'
import { LockArt, PlanetArt } from './PlanetArt'
import { LEVELS_PER_PLANET, TOTAL_LEVELS, currentLevel, isLevelUnlocked, levelSpec } from '../lib/adventure'
import { PLANET_THEMES } from '../lib/planetThemes'
import { homeInsights, planetLevelIds } from '../lib/progressInsights'
import type { LearningState } from '../types'

interface PlanetMapProps {
  state: LearningState
  onPlayLevel: (levelId: number) => void
  onOpenTrainer: () => void
}

const MOCHI_LINES = [
  'Ready to explore?',
  'Your next star is waiting!',
  'Come on, space explorer!',
]

export function PlanetMap({ state, onPlayLevel, onOpenTrainer }: PlanetMapProps) {
  const nextLevel = currentLevel(state)
  const insights = homeInsights(state)
  const { theme: currentTheme, challenge, earnedBadges, achievements } = insights
  const [lineIndex, setLineIndex] = useState(-1)

  const currentPlanetIds = planetLevelIds(insights.planetIndex)
  const currentPlanetStars = currentPlanetIds.reduce((sum, id) => sum + (state.levels[id]?.stars ?? 0), 0)
  const currentPlanetCleared = currentPlanetIds.filter((id) => (state.levels[id]?.stars ?? 0) >= 1).length

  function startChallenge() {
    if (challenge.kind === 'level' && challenge.levelId !== null) onPlayLevel(challenge.levelId)
    else onOpenTrainer()
  }

  function exploreGalaxy() {
    document.getElementById('adventure-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const mascotMessage = lineIndex < 0
    ? insights.earnedStars > 0
      ? `Let’s visit ${currentTheme.name}!`
      : 'Ready to explore?'
    : MOCHI_LINES[lineIndex % MOCHI_LINES.length]

  return (
    <div className="view map-view game-menu">
      <GalaxyBackdrop variant="home" />

      {/* Game main-menu hero */}
      <section className="home-hero game-hero" aria-labelledby="welcome-title">
        <div className="hero-copy">
          <span className="eyebrow">Tables Galaxy · Main Menu</span>
          <h2 id="welcome-title">Your Math Adventure Starts Here!</h2>
          <p>
            Explore magical planets, solve exciting math challenges and collect stars along the way!
          </p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary start-button"
              onClick={() => onPlayLevel(nextLevel)}
            >
              START ADVENTURE <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn btn-ghost" onClick={exploreGalaxy}>
              Explore Galaxy
            </button>
          </div>
        </div>
        <div className="hero-mascot">
          <Mascot
            mood={insights.earnedStars > 0 ? 'happy' : 'welcome'}
            message={mascotMessage}
            size="medium"
            onTapMessage={MOCHI_LINES[(Math.max(0, lineIndex) + 1) % MOCHI_LINES.length]}
            onTap={() => setLineIndex((line) => line + 1)}
          />
        </div>
      </section>

      {/* Real player progress, in one quiet row */}
      <section className="home-strip game-stats" aria-label="Your adventure at a glance">
        <div><strong>{insights.earnedStars}</strong><span>Stars</span></div>
        <div><strong>{insights.cleared}/{TOTAL_LEVELS}</strong><span>Levels</span></div>
        <div><strong>{currentTheme.name}</strong><span>Current planet</span></div>
        <div><strong>{insights.bestStreak}</strong><span>Best streak</span></div>
      </section>

      {/* Consolidated continue + mission card */}
      <section className="card continue-card" aria-labelledby="continue-title">
        <div className="continue-copy">
          <span className="eyebrow">Continue Your Adventure</span>
          <h3 id="continue-title">{currentTheme.name} – Level {nextLevel}</h3>
          <p className="muted">
            {currentPlanetCleared}/{LEVELS_PER_PLANET} levels cleared · ★ {currentPlanetStars}/15 stars on this planet
          </p>
          <div className="world-progress-track" role="progressbar" aria-valuenow={currentPlanetStars}
            aria-valuemin={0} aria-valuemax={15} aria-label={`${currentTheme.name} stars collected`}>
            <div className="world-progress-fill" style={{ width: `${(currentPlanetStars / 15) * 100}%` }} />
          </div>
          <div className="continue-actions">
            <button type="button" className="btn btn-primary btn-small" onClick={() => onPlayLevel(nextLevel)}>
              CONTINUE PLAYING <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn btn-ghost btn-small" onClick={onOpenTrainer}>
              Train any numbers
            </button>
          </div>
        </div>

        <div className="mission-row">
          <div>
            <span className="eyebrow">Daily Space Mission</span>
            <strong>{challenge.title}</strong>
            <p className="muted">{challenge.detail}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={startChallenge}>
            Play mission <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      {/* Achievement badges — compact, all from real saved progress */}
      <section className="card achievements-card game-achievements" aria-labelledby="achievements-title">
        <div className="section-head compact">
          <h3 id="achievements-title">Achievements</h3>
          <span className="muted small-count">{earnedBadges.length}/{achievements.length} unlocked</span>
        </div>
        <div className="badge-row">
          {achievements.map((a) => (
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

      {/* Planet-to-planet level map */}
      <section className="card map-card" id="adventure-map" aria-labelledby="map-title">
        <div className="section-head">
          <div>
            <h3 id="map-title">8 planets · 40 levels</h3>
            <p className="muted">Earn 1+ star on a level to unlock the next one.</p>
          </div>
        </div>

        <div className="planet-trail">
          {PLANET_THEMES.map((theme) => {
            const levelIds = planetLevelIds(theme.index)
            const reverse = theme.index % 2 === 1
            const orderedIds = reverse ? [...levelIds].reverse() : levelIds
            const planetStars = levelIds.reduce((sum, id) => sum + (state.levels[id]?.stars ?? 0), 0)
            const planetCleared = levelIds.filter((id) => (state.levels[id]?.stars ?? 0) >= 1).length
            const isCurrentPlanet = Math.floor((nextLevel - 1) / LEVELS_PER_PLANET) === theme.index

            return (
              <div
                key={theme.index}
                className={`planet-world ${isCurrentPlanet ? 'world-current' : ''}`}
              >
                <div className="world-header">
                  <PlanetArt index={theme.index} className="planet-illustration" />
                  <div className="world-info">
                    <div className="world-badges">
                      <strong>{theme.name}</strong>
                      <span className="muted">World {theme.index + 1} · {theme.opBadge}</span>
                    </div>
                    <span className="muted">★ {planetStars}/15 · {planetCleared}/{LEVELS_PER_PLANET} levels</span>
                  </div>
                </div>

                <div className="level-chain" role="group" aria-label={theme.name}>
                  {orderedIds.map((id) => {
                    const spec = levelSpec(id)
                    const stars = state.levels[id]?.stars ?? 0
                    const unlocked = isLevelUnlocked(state, id)
                    const isCurrent = id === nextLevel
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`level-node ${unlocked ? 'level-unlocked' : 'level-locked'} ${isCurrent ? 'level-current' : ''}`}
                        disabled={!unlocked}
                        aria-label={`Level ${id}, ${spec.name}, ${unlocked ? `${stars} of 3 stars` : 'locked'}`}
                        title={`Level ${id} · numbers ${spec.min}–${spec.max} · ${unlocked ? `${stars}★` : 'Locked'}`}
                        onClick={() => onPlayLevel(id)}
                      >
                        <span className="level-number">{unlocked ? id : <LockArt />}</span>
                        <span className="level-node-stars" aria-hidden="true">
                          {unlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : ''}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
