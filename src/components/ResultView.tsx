import { useState, type CSSProperties } from 'react'
import { Mascot } from './Mascot'
import {
  LEVELS_PER_PLANET,
  PLANETS,
  TOTAL_LEVELS,
  formatFact,
  levelSpec,
} from '../lib/adventure'
import { planetTheme } from '../lib/planetThemes'
import type { SessionResult } from '../types'

interface ResultViewProps {
  result: SessionResult
  nextLevelId: number | null
  onNextLevel: (levelId: number) => void
  onRetry: () => void
  onHome: () => void
}

const MESSAGES = [
  'Keep trying — every level makes you stronger!',
  'Nice work! Mochi is proud of you!',
  'Great job! You unlocked the next stop!',
  'Superstar! Mochi says you are a math hero!',
]

export function ResultView({ result, nextLevelId, onNextLevel, onRetry, onHome }: ResultViewProps) {
  const [mistakesOnly, setMistakesOnly] = useState(false)
  const percent = Math.round((result.correct / result.total) * 100)
  const mistakes = result.answers.filter((a) => !a.correct)
  const reviewed = mistakesOnly ? mistakes : result.answers
  const level = result.levelId !== null ? levelSpec(result.levelId) : null
  const planet = level ? PLANETS[level.planet] : null
  const theme = level ? planetTheme(level.planet) : null
  const title = level
    ? `${theme?.name ?? planet?.name ?? ''} · ${level.name}`
    : 'Custom number practice'
  const unfamiliarCount = result.answers.filter((a) =>
    ['unseen', 'unfamiliar', 'learning'].includes(a.familiarityAtAsk),
  ).length
  const isPractice = result.mode === 'trainer'
  const message = isPractice
    ? percent >= 80 ? 'Great practice! Mochi is proud of you!' : 'Nice practice — every try makes you stronger!'
    : MESSAGES[result.stars]

  return (
    <div className="view result-view">
      <section className="card result-hero">
        <div className="result-badge-row">
          <span className="eyebrow">{isPractice ? 'Practice complete' : 'Level complete'}</span>
          {level && <span className="result-level-badge">★ Level {result.levelId} cleared</span>}
        </div>
        <Mascot
          mood="cheer"
          message={message}
          size="large"
          onTapMessage="High five! You did it!"
        />
        {!isPractice && (
          <div className="result-stars" aria-label={`${result.stars} out of 3 stars`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`result-star ${i < result.stars ? 'is-earned' : ''}`} style={{ '--star-i': i } as CSSProperties}>
                {i < result.stars ? '★' : '☆'}
              </span>
            ))}
          </div>
        )}
        <h2>{percent}% correct</h2>
        <p className="result-message">{message}</p>
        <p className="muted">
          {title} · You answered {result.correct} out of {result.total}
        </p>
        {!isPractice && result.stars === 0 && level && (
          <p className="adaptive-note">Earn 1 star (2 of 6 right) to unlock the next level!</p>
        )}
        {!isPractice && result.stars >= 1 && nextLevelId !== null && nextLevelId <= TOTAL_LEVELS && (
          <p className="adaptive-note">
            Level {nextLevelId} is now unlocked!
            {(nextLevelId - 1) % LEVELS_PER_PLANET === 0 && ' New planet ahead!'}
          </p>
        )}
        <p className="adaptive-note">
          {unfamiliarCount} of {result.total} questions focused on new or tricky facts
        </p>

        <div className="result-stats">
          <div className="stat-box">
            <span className="stat-value">{result.correct}</span>
            <span className="stat-label">Correct</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{result.bestStreak}</span>
            <span className="stat-label">Best streak</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{result.elapsedSeconds}s</span>
            <span className="stat-label">Time</span>
          </div>
        </div>

        <div className="cta-row">
          {!isPractice && result.stars >= 1 && nextLevelId !== null && nextLevelId <= TOTAL_LEVELS && (
            <button
              type="button"
              className="btn btn-primary btn-large"
              onClick={() => onNextLevel(nextLevelId)}
            >
              Next level
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            {isPractice ? 'Practice again' : 'Play again'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onHome}>
            {isPractice ? 'Back to profile' : 'Back to galaxy'}
          </button>
        </div>
      </section>

      <section className="card" aria-labelledby="review-title">
        <div className="section-head">
          <div>
            <h3 id="review-title">{isPractice ? 'Practice log' : 'Mission log'}</h3>
            <p className="muted">{mistakes.length} to revisit</p>
          </div>
          {mistakes.length > 0 && (
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => setMistakesOnly((v) => !v)}
            >
              {mistakesOnly ? 'Show all' : 'Show mistakes only'}
            </button>
          )}
        </div>

        {reviewed.length === 0 ? (
          <p className="empty-note">No mistakes — amazing work!</p>
        ) : (
          <ul className="review-list">
            {reviewed.map(({ question, given, correct }) => (
              <li key={question.id} className={`review-item ${correct ? 'is-correct' : 'is-wrong'}`}>
                <span className="review-mark" aria-hidden="true">{correct ? '✓' : '✗'}</span>
                <span className="review-equation">
                  {formatFact(question.op, question.a, question.b)} = <strong>{question.answer}</strong>
                </span>
                <span className="review-given">You answered {given}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
