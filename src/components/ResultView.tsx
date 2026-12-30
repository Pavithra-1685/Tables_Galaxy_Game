import { useState, type CSSProperties } from 'react'
import { Mascot } from './Mascot'
import { factKey } from '../lib/learningModel'
import type { SessionResult } from '../types'

interface ResultViewProps {
  result: SessionResult
  onRetry: () => void
  onLearnTable: (table: number) => void
  onHome: () => void
}

const MESSAGES = [
  'Keep trying — every mission makes you stronger! 💪',
  'Nice work! Pip is proud of you! 🌟',
  'Great job! You really know your tables! ⭐',
  'Superstar! Pip says you are a math hero! 🏆',
]

export function ResultView({ result, onRetry, onLearnTable, onHome }: ResultViewProps) {
  const [mistakesOnly, setMistakesOnly] = useState(false)
  const percent = Math.round((result.correct / result.total) * 100)
  const mistakes = result.answers.filter((a) => !a.correct)
  const reviewed = mistakesOnly ? mistakes : result.answers
  const tableLabel =
    result.tables.length === 1
      ? `Planet ${result.tables[0]}×`
      : `${result.tables.length} planets`
  const unfamiliarCount = result.answers.filter((a) =>
    ['unseen', 'unfamiliar', 'learning'].includes(a.familiarityAtAsk),
  ).length
  const newCount = new Set(
    result.answers
      .filter((a) => a.reason === 'new')
      .map((a) => factKey(a.question.factorA, a.question.factorB)),
  ).size

  return (
    <div className="view result-view">
      <section className="card result-hero">
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className={`confetti-piece confetti-${i % 4}`} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
        <span className="eyebrow">Mission complete</span>
        <Mascot
          mood="cheer"
          message={MESSAGES[result.stars]}
          size="large"
          onTapMessage="High five! You did it!"
        />
        <div className="result-stars" aria-label={`${result.stars} out of 3 stars`}>
          {'★'.repeat(result.stars)}
          {'☆'.repeat(3 - result.stars)}
        </div>
        <h2>{percent}% correct</h2>
        <p className="result-message">{MESSAGES[result.stars]}</p>
        <p className="muted">You answered {result.correct} out of {result.total} on {tableLabel}.</p>
        <p className="adaptive-note">
          🧠 {unfamiliarCount} of {result.total} questions focused on new or tricky facts
          {newCount > 0 && ` · ${newCount} brand-new ${newCount === 1 ? 'fact' : 'facts'} introduced`}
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
          <button type="button" className="btn btn-primary btn-large" onClick={onRetry}>
            🔁 Play again
          </button>
          {result.tables.length === 1 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onLearnTable(result.tables[0])}
            >
              📖 Visit Planet {result.tables[0]}×
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onHome}>
            Back to map
          </button>
        </div>
      </section>

      <section className="card" aria-labelledby="review-title">
        <div className="section-head">
          <div>
            <h3 id="review-title">Mission log</h3>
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
          <p className="empty-note">No mistakes — amazing work! 🎉</p>
        ) : (
          <ul className="review-list">
            {reviewed.map(({ question, given, correct, timedOut }) => (
              <li key={question.id} className={`review-item ${correct ? 'is-correct' : 'is-wrong'}`}>
                <span className="review-mark" aria-hidden="true">{correct ? '✓' : '✗'}</span>
                <span className="review-equation">
                  {question.factorA} × {question.factorB} = <strong>{question.answer}</strong>
                </span>
                <span className="review-given">
                  {timedOut ? 'Time ran out' : `You answered ${given}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
