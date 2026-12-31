import { LEVELS_PER_PLANET, TOTAL_LEVELS, buildAnalytics, currentLevel, levelPlanet } from './adventure'
import { planetTheme } from './planetThemes'
import type { LearningState } from '../types'

export interface Achievement {
  id: string
  title: string
  detail: string
  earned: boolean
  progress: number
  target: number
  icon: 'star' | 'rocket' | 'trophy' | 'spark' | 'book' | 'crown'
}

export interface DailyChallenge {
  title: string
  detail: string
  kind: 'level' | 'practice'
  levelId: number | null
  badge: string
}

/** All values are computed from the signed-in student's real saved progress. */
export function homeInsights(state: LearningState) {
  const analytics = buildAnalytics(state)
  const nextLevel = currentLevel(state)
  const planetIndex = levelPlanet(nextLevel)
  const theme = planetTheme(planetIndex)
  const cleared = Object.values(state.levels).filter((l) => l.stars >= 1).length
  const perfect = Object.values(state.levels).filter((l) => l.stars === 3).length
  const masteredFacts = Object.values(state.memories).filter((m) => m.consecutiveCorrect >= 3).length
  const bestStreak = state.sessions.reduce(
    (best, session) => {
      let run = 0
      let peak = 0
      for (const answer of session.answers) {
        run = answer.correct ? run + 1 : 0
        if (run > peak) peak = run
      }
      return Math.max(best, peak)
    },
    0,
  )
  const earnedStars = analytics.totals.stars

  const trickyFacts = analytics.facts
    .filter((f) => f.attempts > 0 && (f.accuracy < 70 || f.familiarity === 'unfamiliar'))
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, 3)

  const challenge: DailyChallenge = trickyFacts.length >= 2
    ? {
        title: 'Star rescue mission',
        detail: `Revisit ${trickyFacts.length} tricky ${trickyFacts.length === 1 ? 'fact' : 'facts'} with Mochi: ${trickyFacts.map((f) => f.label).join(', ')}`,
        kind: 'practice',
        levelId: null,
        badge: `${trickyFacts.length} to rescue`,
      }
    : {
        title: `Fly to Level ${nextLevel}`,
        detail: `Play 6 questions on ${theme.name} and earn your next stars.`,
        kind: 'level',
        levelId: nextLevel,
        badge: `Level ${nextLevel}`,
      }

  const achievements: Achievement[] = [
    {
      id: 'first-stars',
      title: 'First Stars',
      detail: 'Earn your first star',
      earned: earnedStars >= 1,
      progress: Math.min(1, earnedStars),
      target: 1,
      icon: 'star',
    },
    {
      id: 'star-collector',
      title: 'Star Collector',
      detail: 'Collect 15 stars',
      earned: earnedStars >= 15,
      progress: Math.min(15, earnedStars),
      target: 15,
      icon: 'spark',
    },
    {
      id: 'planet-hopper',
      title: 'Planet Hopper',
      detail: 'Clear 5 levels',
      earned: cleared >= 5,
      progress: Math.min(5, cleared),
      target: 5,
      icon: 'rocket',
    },
    {
      id: 'perfect-pilot',
      title: 'Perfect Pilot',
      detail: 'Earn 3 stars on a level',
      earned: perfect >= 1,
      progress: Math.min(1, perfect),
      target: 1,
      icon: 'trophy',
    },
    {
      id: 'fact-master',
      title: 'Fact Master',
      detail: 'Master 10 math facts',
      earned: masteredFacts >= 10,
      progress: Math.min(10, masteredFacts),
      target: 10,
      icon: 'book',
    },
    {
      id: 'galaxy-hero',
      title: 'Galaxy Hero',
      detail: 'Clear all 40 levels',
      earned: cleared >= TOTAL_LEVELS,
      progress: Math.min(TOTAL_LEVELS, cleared),
      target: TOTAL_LEVELS,
      icon: 'crown',
    },
  ]

  return {
    analytics,
    nextLevel,
    planetIndex,
    theme,
    cleared,
    perfect,
    masteredFacts,
    bestStreak,
    earnedStars,
    challenge,
    achievements,
    earnedBadges: achievements.filter((a) => a.earned),
  }
}

export function planetLevelIds(planetIndex: number): number[] {
  const first = planetIndex * LEVELS_PER_PLANET + 1
  return Array.from({ length: LEVELS_PER_PLANET }, (_, i) => first + i)
}
