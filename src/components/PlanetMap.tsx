import { Mascot } from './Mascot'
import {
  LEVELS_PER_PLANET,
  PLANETS,
  TOTAL_LEVELS,
  currentLevel,
  isLevelUnlocked,
  levelSpec,
} from '../lib/adventure'
import type { LearningState } from '../types'

interface PlanetMapProps {
  state: LearningState
  onPlayLevel: (levelId: number) => void
  onOpenTrainer: () => void
  onOpenAnalytics: () => void
}

export function PlanetMap({ state, onPlayLevel, onOpenTrainer, onOpenAnalytics }: PlanetMapProps) {
  const nextLevel = currentLevel(state)
  const totalStars = Object.values(state.levels).reduce((sum, rec) => sum + rec.stars, 0)
  const cleared = Object.values(state.levels).filter((l) => l.stars >= 1).length

  return (
    <div className="view map-view">
      <section className="card map-hero">
        <Mascot
          mood="idle"
          message="Hi, I’m Pip! Let’s hop from planet to planet!"
          size="large"
          onTapMessage="Tap a glowing level to fly there! 🚀"
        />
        <div className="hero-copy">
          <span className="eyebrow">Planet-to-planet adventure</span>
          <h2>Explore the math galaxy!</h2>
          <p>
            Clear 6 questions on each level to earn stars and unlock the next stop.
            Addition, subtraction, multiplication and division — with any numbers!
          </p>
          <button
            type="button"
            className="btn btn-primary btn-large start-button"
            onClick={() => onPlayLevel(nextLevel)}
          >
            🚀 Play Level {nextLevel}
          </button>
          <div className="home-links">
            <button type="button" className="btn btn-ghost" onClick={onOpenTrainer}>
              🎯 Train any numbers
            </button>
            <button type="button" className="btn btn-ghost" onClick={onOpenAnalytics}>
              📊 For parents & teachers
            </button>
          </div>
          {(state.sessions.length > 0 || totalStars > 0) && (
            <p className="home-progress">
              ★ {totalStars} stars · {cleared}/{TOTAL_LEVELS} levels cleared
            </p>
          )}
        </div>
      </section>

      <section className="card map-card" aria-labelledby="map-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Adventure map</span>
            <h3 id="map-title">8 planets · 40 levels</h3>
            <p className="muted">Earn 1+ star on a level to unlock the next one.</p>
          </div>
          <div className="map-legend" aria-hidden="true">
            <span>⭐ Unlocked</span>
            <span>🔒 Locked</span>
          </div>
        </div>

        <div className="planet-trail">
          {PLANETS.map((planet, planetIndex) => {
            const firstId = planetIndex * LEVELS_PER_PLANET + 1
            const levelIds = Array.from({ length: LEVELS_PER_PLANET }, (_, i) => firstId + i)
            const reverse = planetIndex % 2 === 1
            const orderedIds = reverse ? [...levelIds].reverse() : levelIds
            const planetStars = levelIds.reduce((sum, id) => sum + (state.levels[id]?.stars ?? 0), 0)

            return (
              <div
                key={planet.index}
                className={`planet-row ${reverse ? 'planet-row-reverse' : ''} ${planetStars > 0 ? 'planet-visited' : ''}`}
              >
                <div className="planet-badge" title={`${planet.name} — ${planet.opLabel}`}>
                  <span className="planet-icon" aria-hidden="true">{planet.icon}</span>
                  <span className="planet-name">{planet.name}</span>
                  <span className="planet-op">{planet.opLabel}</span>
                  <span className="planet-stars">★ {planetStars}/15</span>
                </div>
                <div className="level-chain" role="group" aria-label={planet.name}>
                  {orderedIds.map((id) => {
                    const spec = levelSpec(id)
                    const record = state.levels[id]
                    const stars = record?.stars ?? 0
                    const unlocked = isLevelUnlocked(state, id)
                    const isCurrent = id === nextLevel
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`level-node ${unlocked ? 'level-unlocked' : 'level-locked'} ${isCurrent ? 'level-current' : ''} ${stars === 3 ? 'level-perfect' : ''}`}
                        disabled={!unlocked}
                        aria-label={`Level ${id}, ${spec.name}, ${unlocked ? `${stars} of 3 stars` : 'locked'}`}
                        title={`Level ${id} · numbers ${spec.min}–${spec.max} · ${unlocked ? `${stars}★` : 'Locked'}`}
                        onClick={() => onPlayLevel(id)}
                      >
                        <span className="level-number">{unlocked ? id : '🔒'}</span>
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
