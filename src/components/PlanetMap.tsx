import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { GalaxyBackdrop, RocketArt, StatIcon } from './GalaxyBackdrop'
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
}

const TRAIL_PATH = 'M 8 52 C 60 12, 110 92, 170 52 S 280 12, 340 52 S 450 92, 510 52 S 620 12, 680 52 S 790 92, 850 52 S 960 12, 1000 52'

const PIP_LINES = [
  'Ready to explore?',
  'Your next star is waiting!',
  'Come on, space explorer!',
]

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

export function PlanetMap({ state, onPlayLevel, onOpenTrainer }: PlanetMapProps) {
  const nextLevel = currentLevel(state)
  const insights = homeInsights(state)
  const { theme: currentTheme, challenge, earnedBadges, achievements } = insights
  const trailRef = useWorldReveal()
  const [pipLine, setPipLine] = useState(-1)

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

  const pipMessage = pipLine < 0
    ? insights.earnedStars > 0
      ? `Let’s visit ${currentTheme.name}!`
      : 'Ready to explore?'
    : PIP_LINES[pipLine % PIP_LINES.length]

  return (
    <div className="view map-view game-menu">
      <GalaxyBackdrop variant="home" />

      {/* Game main-menu hero */}
      <section className="home-hero game-hero" aria-labelledby="welcome-title">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-decor" aria-hidden="true">
          <span className="hero-sparkle hero-sparkle-1">✦</span>
          <span className="hero-sparkle hero-sparkle-2">✦</span>
          <span className="hero-sparkle hero-sparkle-3">★</span>
          <span className="hero-sparkle hero-sparkle-4">✦</span>
          <span className="hero-cloud" />
          <div className="hero-planet-wrap">
            <PlanetArt index={insights.planetIndex} className="hero-planet-art" />
          </div>
          <span className="hero-rocket"><RocketArt /></span>
        </div>

        <div className="hero-mascot">
          <Mascot
            mood={insights.earnedStars > 0 ? 'happy' : 'welcome'}
            message={pipMessage}
            size="large"
            onTapMessage={PIP_LINES[(Math.max(0, pipLine) + 1) % PIP_LINES.length]}
            onTap={() => setPipLine((line) => line + 1)}
          />
        </div>

        <div className="hero-copy">
          <span className="eyebrow">✦ Tables Galaxy · Main Menu</span>
          <h2 id="welcome-title">Your Math Adventure Starts Here!</h2>
          <p>
            Explore magical planets, solve exciting math challenges and collect stars along the way!
          </p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary btn-large start-button"
              onClick={() => onPlayLevel(nextLevel)}
            >
              START ADVENTURE <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn btn-ghost btn-large explore-button" onClick={exploreGalaxy}>
              Explore Galaxy
            </button>
          </div>
        </div>
      </section>

      {/* Illustrated game-style player progress counters */}
      <section className="home-strip game-stats" aria-label="Your adventure at a glance">
        <div className="pill-stat game-stat" style={{ '--stat-tint': '#FCEFC7' } as CSSProperties}>
          <StatIcon kind="stars" />
          <div><strong>{insights.earnedStars}</strong><span>Total stars</span></div>
        </div>
        <div className="pill-stat game-stat" style={{ '--stat-tint': '#DFF3E7' } as CSSProperties}>
          <StatIcon kind="levels" />
          <div><strong>{insights.cleared}/{TOTAL_LEVELS}</strong><span>Levels cleared</span></div>
        </div>
        <div className="pill-stat game-stat" style={{ '--stat-tint': '#E3F1FB' } as CSSProperties}>
          <StatIcon kind="planet" />
          <div><strong>{currentTheme.name}</strong><span>Current planet</span></div>
        </div>
        <div className="pill-stat game-stat" style={{ '--stat-tint': '#FBE5EC' } as CSSProperties}>
          <StatIcon kind="streak" />
          <div><strong>{insights.bestStreak}</strong><span>Best streak</span></div>
        </div>
      </section>

      {/* Main menu: continue adventure, daily mission & collectibles */}
      <div className="home-duo menu-duo">
        <section className="continue-card" aria-labelledby="continue-title">
          <div className="continue-art" aria-hidden="true">
            <span className="continue-halo" />
            <PlanetArt index={insights.planetIndex} className="continue-planet" />
          </div>
          <div className="continue-copy">
            <span className="eyebrow">✦ Continue Your Adventure</span>
            <h3 id="continue-title">{currentTheme.name} – Level {nextLevel}</h3>
            <p>{currentTheme.tagline} · {currentPlanetCleared}/{LEVELS_PER_PLANET} levels cleared here</p>
            <div className="continue-progress">
              <div
                className="world-progress-track"
                role="progressbar"
                aria-valuenow={currentPlanetStars}
                aria-valuemin={0}
                aria-valuemax={15}
                aria-label={`${currentTheme.name} stars collected`}
              >
                <div className="world-progress-fill" style={{ width: `${(currentPlanetStars / 15) * 100}%` }} />
              </div>
              <span>★ {currentPlanetStars}/15 stars on this planet</span>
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
        </section>

        <section className="mission-card" aria-labelledby="mission-title">
          <div className="mission-top">
            <span className="mission-illustration" aria-hidden="true"><BadgeArt icon="spark" /></span>
            <span className="mission-badge">{challenge.badge}</span>
          </div>
          <span className="eyebrow">✦ Daily Space Mission</span>
          <h3 id="mission-title">{challenge.title}</h3>
          <p>{challenge.detail}</p>
          <div className="mission-footer">
            <div className="mission-pip" aria-hidden="true">
              <span className="mission-reward"><BadgeArt icon="star" /></span>
              <span>Pip says: “You’ve got this, space explorer!”</span>
            </div>
            <button type="button" className="btn btn-primary btn-small" onClick={startChallenge}>
              PLAY MISSION <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      </div>

      {/* Collectible achievement badges — all based on real saved progress */}
      <section className="achievements-card game-achievements" aria-labelledby="achievements-title">
        <div className="section-head compact">
          <div>
            <span className="eyebrow">✦ Trophy Shelf</span>
            <h3 id="achievements-title">Achievements & Rewards</h3>
          </div>
          <span className="muted small-count">{earnedBadges.length}/{achievements.length} unlocked</span>
        </div>
        <div className="badge-row">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`badge-tile ${a.earned ? 'is-earned' : 'is-locked'}`}
              title={`${a.title}: ${a.detail} (${a.progress}/${a.target})`}
            >
              <BadgeArt icon={a.icon} />
              <strong>{a.title}</strong>
              <span>{a.earned ? 'Unlocked ★' : `${a.progress}/${a.target}`}</span>
              <div className="badge-progress" aria-hidden="true">
                <span style={{ width: `${Math.min(100, (a.progress / a.target) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Illustrated planet-to-planet adventure map */}
      <section className="card map-card" id="adventure-map" aria-labelledby="map-title" ref={trailRef}>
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
