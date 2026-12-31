import { useEffect, useRef, type CSSProperties } from 'react'
import { Mascot } from './Mascot'
import { BadgeArt, LockArt, PlanetArt } from './PlanetArt'
import { LEVELS_PER_PLANET, TOTAL_LEVELS, currentLevel, isLevelUnlocked, levelSpec } from '../lib/adventure'
import { PLANET_THEMES } from '../lib/planetThemes'
import { homeInsights, planetLevelIds } from '../lib/progressInsights'
import type { LearningState } from '../types'

interface PlanetMapProps {
  state: LearningState
  onPlayLevel: (levelId: number) => void
  onOpenTrainer: () => void
  onOpenAnalytics: () => void
}

const TRAIL_PATH = 'M 8 52 C 60 12, 110 92, 170 52 S 280 12, 340 52 S 450 92, 510 52 S 620 12, 680 52 S 790 92, 850 52 S 960 12, 1000 52'

/** Adds a gentle entrance animation as each planet world scrolls into view. */
function useWorldReveal() {
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = container.current
    if (!root) return
    const worlds = root.querySelectorAll<HTMLElement>('.planet-world')
    if (!('IntersectionObserver' in window)) {
      worlds.forEach((w) => w.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    )
    worlds.forEach((w) => observer.observe(w))
    return () => observer.disconnect()
  }, [])
  return container
}

export function PlanetMap({ state, onPlayLevel, onOpenTrainer, onOpenAnalytics }: PlanetMapProps) {
  const nextLevel = currentLevel(state)
  const insights = homeInsights(state)
  const { theme: currentTheme, challenge, earnedBadges } = insights
  const trailRef = useWorldReveal()

  function startChallenge() {
    if (challenge.kind === 'level' && challenge.levelId !== null) onPlayLevel(challenge.levelId)
    else onOpenTrainer()
  }

  return (
    <div className="view map-view">
      {/* Home / welcome hero */}
      <section className="home-hero hero-card" aria-labelledby="welcome-title">
        <span className="hero-sparkle hero-sparkle-1" aria-hidden="true">✦</span>
        <span className="hero-sparkle hero-sparkle-2" aria-hidden="true">✦</span>
        <span className="hero-sparkle hero-sparkle-3" aria-hidden="true">★</span>
        <Mascot
          mood="idle"
          message="Hi, I’m Pip! Let’s hop from planet to planet!"
          size="large"
          onTapMessage="Tap a glowing level to fly there!"
        />
        <div className="hero-copy">
          <span className="eyebrow">Welcome to Tables Galaxy</span>
          <h2 id="welcome-title">Explore the math galaxy!</h2>
          <p>
            Clear 6 questions on each level to earn stars and unlock the next stop.
           Addition, subtraction, multiplication and division — with any numbers!
          </p>
          <div className="hero-progress-row">
            <span className="progress-chip"><strong>★ {insights.earnedStars}</strong> stars</span>
            <span className="progress-chip"><strong>{insights.cleared}/{TOTAL_LEVELS}</strong> levels</span>
            <span className="progress-chip"><strong>{currentTheme.name}</strong> now</span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-large start-button"
            onClick={() => onPlayLevel(nextLevel)}
          >
            Start Adventure <span aria-hidden="true">→</span>
          </button>
          <div className="home-links">
            <button type="button" className="btn btn-ghost" onClick={onOpenTrainer}>
              Train any numbers
            </button>
            <button type="button" className="btn btn-ghost" onClick={onOpenAnalytics}>
              For parents & teachers
            </button>
          </div>
        </div>
      </section>

      {/* Real progress, daily challenge & achievements */}
      <section className="home-strip" aria-label="Your adventure at a glance">
        <div className="pill-stat" style={{ '--stat-tint': '#FCEFC7' } as CSSProperties}>
          <span className="pill-stat-icon" aria-hidden="true">★</span>
          <div><strong>{insights.earnedStars}</strong><span>Total stars</span></div>
        </div>
        <div className="pill-stat" style={{ '--stat-tint': '#DFF3E7' } as CSSProperties}>
          <span className="pill-stat-icon" aria-hidden="true">✦</span>
          <div><strong>{insights.cleared}</strong><span>Levels cleared</span></div>
        </div>
        <div className="pill-stat" style={{ '--stat-tint': '#E3F1FB' } as CSSProperties}>
          <span className="pill-stat-icon" aria-hidden="true">◎</span>
          <div><strong>{currentTheme.name}</strong><span>Current planet</span></div>
        </div>
        <div className="pill-stat" style={{ '--stat-tint': '#FBE5EC' } as CSSProperties}>
          <span className="pill-stat-icon" aria-hidden="true">↗</span>
          <div><strong>{insights.bestStreak}</strong><span>Best streak</span></div>
        </div>
      </section>

      <div className="home-duo">
        <section className="challenge-card" aria-labelledby="challenge-title">
          <div className="challenge-icon" aria-hidden="true"><BadgeArt icon="spark" /></div>
          <div className="challenge-copy">
            <span className="eyebrow">Daily challenge</span>
            <h3 id="challenge-title">{challenge.title}</h3>
            <p>{challenge.detail}</p>
            <button type="button" className="btn btn-primary btn-small" onClick={startChallenge}>
              {challenge.kind === 'level' ? `Play Level ${challenge.levelId}` : 'Practice now'}
            </button>
          </div>
          <span className="challenge-badge">{challenge.badge}</span>
        </section>

        <section className="achievements-card" aria-labelledby="achievements-title">
          <div className="section-head compact">
            <div>
              <span className="eyebrow">Recent achievements</span>
              <h3 id="achievements-title">Your badges</h3>
            </div>
            <span className="muted small-count">{earnedBadges.length}/6 earned</span>
          </div>
          <div className="badge-row">
            {(earnedBadges.length > 0 ? earnedBadges : insights.achievements.slice(0, 3)).map((a) => (
              <div
                key={a.id}
                className={`badge-tile ${a.earned ? 'is-earned' : 'is-locked'}`}
                title={`${a.title}: ${a.detail} (${a.progress}/${a.target})`}
              >
                <BadgeArt icon={a.icon} />
                <strong>{a.title}</strong>
                <span>{a.earned ? 'Earned' : `${a.progress}/${a.target}`}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Illustrated planet-to-planet adventure map */}
      <section className="card map-card" aria-labelledby="map-title" ref={trailRef}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Adventure map</span>
            <h3 id="map-title">8 planets · 40 levels</h3>
            <p className="muted">Earn 1+ star on a level to unlock the next one.</p>
          </div>
          <div className="map-legend" aria-hidden="true">
            <span><i className="legend-star">★</i> Cleared</span>
            <span><i className="legend-current" /> Current</span>
            <span><LockArt /> Locked</span>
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
                className={`planet-world ${reverse ? 'world-reverse' : ''} ${planetStars > 0 ? 'world-visited' : ''} ${isCurrentPlanet ? 'world-current' : ''}`}
                style={
                  {
                    '--world-tint': theme.tint,
                    '--world-soft': theme.soft,
                    '--world-accent': theme.accent,
                    '--world-ring': theme.ring,
                  } as CSSProperties
                }
              >
                <div className="world-header">
                  <div className="world-art-wrap">
                    <span className="world-art-halo" aria-hidden="true" />
                    <PlanetArt index={theme.index} className="planet-illustration" />
                  </div>
                  <div className="world-info">
                    <div className="world-badges">
                      <span className="world-number">World {theme.index + 1}</span>
                      <span className="world-op">{theme.opBadge}</span>
                    </div>
                    <h4>{theme.name}</h4>
                    <p>{theme.tagline} <span className="muted">· {theme.world}</span></p>
                    <div className="world-progress">
                      <div className="world-progress-track" role="progressbar" aria-valuenow={planetStars} aria-valuemin={0} aria-valuemax={15} aria-label={`${theme.name} stars`}>
                        <div className="world-progress-fill" style={{ width: `${(planetStars / 15) * 100}%` }} />
                      </div>
                      <span className="world-progress-label">★ {planetStars}/15 · {planetCleared}/{LEVELS_PER_PLANET} levels</span>
                    </div>
                  </div>
                </div>

                <div className="world-trail">
                  <svg className="trail-curve" viewBox="0 0 1000 104" preserveAspectRatio="none" aria-hidden="true">
                    <path d={TRAIL_PATH} />
                  </svg>
                  <div className="level-chain" role="group" aria-label={theme.name}>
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
                          {isCurrent && <span className="level-flag" aria-hidden="true">Play</span>}
                          <span className="level-number">
                            {unlocked ? id : <LockArt />}
                          </span>
                          <span className="level-node-stars" aria-hidden="true">
                            {unlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : ''}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
