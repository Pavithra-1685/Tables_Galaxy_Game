import { useState, type CSSProperties } from 'react'
import { Mascot } from './Mascot'
import { LockArt, PlanetArt } from './PlanetArt'
import { LEVELS_PER_PLANET, currentLevel, isLevelUnlocked, levelSpec } from '../lib/adventure'
import { PLANET_THEMES } from '../lib/planetThemes'
import { planetLevelIds } from '../lib/progressInsights'
import type { LearningState } from '../types'

interface GalaxyMapViewProps {
  state: LearningState
  onPlayLevel: (levelId: number) => void
  onHome: () => void
}

/** Dedicated eight-planet adventure map with winding level paths. */
export function GalaxyMapView({ state, onPlayLevel, onHome }: GalaxyMapViewProps) {
  const nextLevel = currentLevel(state)
  const [lockNotice, setLockNotice] = useState<string | null>(null)

  return (
    <div className="view galaxy-map-view">
      <section className="map-intro game-world-stage" aria-label="Galaxy map introduction">
        <div className="map-intro-copy">
          <span className="eyebrow">✦ EXPLORE GALAXY ✦</span>
          <h2>Your Adventure Map</h2>
          <p className="muted">8 planets · 40 levels · Earn 1+ star on a level to unlock the next one.</p>
          <button type="button" className="btn btn-small game-pill-btn" onClick={onHome}>
            ← Main menu
          </button>
        </div>
        <Mascot
          mood="fly"
          message="Pick a glowing level to fly there!"
          size="medium"
          onTapMessage="1+ star unlocks the next stop!"
        />
      </section>

      {lockNotice && (
        <p className="lock-notice" role="status" aria-live="polite">
          <LockArt /> {lockNotice}
        </p>
      )}

      <div className="planet-trail">
        {PLANET_THEMES.map((theme) => {
          const levelIds = planetLevelIds(theme.index)
          const orderedIds = theme.index % 2 === 1 ? [...levelIds].reverse() : levelIds
          const planetStars = levelIds.reduce((sum, id) => sum + (state.levels[id]?.stars ?? 0), 0)
          const planetCleared = levelIds.filter((id) => (state.levels[id]?.stars ?? 0) >= 1).length
          const isCurrentPlanet = Math.floor((nextLevel - 1) / LEVELS_PER_PLANET) === theme.index

          const points = orderedIds.map((_, i) => ({
            x: 10 + i * 20,
            y: i % 2 === 0 ? 32 : 68,
          }))
          const path = points
            .map((p, i) => {
              if (i === 0) return `M${p.x} ${p.y}`
              const prev = points[i - 1]
              const midX = (prev.x + p.x) / 2
              return `C${midX} ${prev.y} ${midX} ${p.y} ${p.x} ${p.y}`
            })
            .join(' ')

          return (
            <section
              key={theme.index}
              className={`planet-world ${isCurrentPlanet ? 'world-current' : ''}`}
              style={{ '--world-soft': theme.soft, '--world-tint': theme.tint, '--world-accent': theme.accent } as CSSProperties}
              aria-labelledby={`planet-${theme.index}`}
            >
              <div className="world-header">
                <PlanetArt index={theme.index} className="planet-illustration" />
                <div className="world-info">
                  <div className="world-badges">
                    <h3 id={`planet-${theme.index}`}>{theme.name}</h3>
                    <span className="world-number">World {theme.index + 1} · {theme.opBadge}</span>
                  </div>
                  <p className="muted">{theme.tagline} · {theme.world}</p>
                  <div className="world-progress">
                    <div className="world-progress-track" role="progressbar" aria-valuenow={planetStars}
                      aria-valuemin={0} aria-valuemax={15} aria-label={`${theme.name} stars collected`}>
                      <div className="world-progress-fill" style={{ width: `${(planetStars / 15) * 100}%` }} />
                    </div>
                    <span className="muted">★ {planetStars}/15 · {planetCleared}/{LEVELS_PER_PLANET} levels</span>
                  </div>
                </div>
              </div>

              <div className="world-path">
                <svg className="winding-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={path} />
                </svg>
                {orderedIds.map((id, i) => {
                  const spec = levelSpec(id)
                  const stars = state.levels[id]?.stars ?? 0
                  const unlocked = isLevelUnlocked(state, id)
                  const isCurrent = id === nextLevel
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`level-node ${unlocked ? 'level-unlocked' : 'level-locked'} ${isCurrent ? 'level-current' : ''}`}
                      style={{ left: `${points[i].x}%`, top: `${points[i].y}%` } as CSSProperties}
                      aria-disabled={!unlocked}
                      aria-label={`Level ${id}, ${spec.name}, ${unlocked ? `${stars} of 3 stars` : 'locked'}`}
                      title={unlocked ? `Level ${id} · ${stars}★` : `Level ${id} · locked`}
                      onClick={() => {
                        if (unlocked) {
                          setLockNotice(null)
                          onPlayLevel(id)
                        } else {
                          setLockNotice(`Level ${id} is locked. Earn 1+ star on Level ${id - 1} to unlock it.`)
                        }
                      }}
                    >
                      <span className="level-number">{unlocked ? id : <LockArt />}</span>
                      <span className="level-node-stars" aria-hidden="true">
                        {unlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : ''}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
