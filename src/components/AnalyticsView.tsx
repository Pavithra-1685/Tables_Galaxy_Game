import { useMemo, useState } from 'react'
import {
  FAMILIARITY_LABELS,
  OP_LABEL,
  OP_SYMBOL,
  OPERATIONS,
  buildAnalytics,
} from '../lib/adventure'
import type { Familiarity, LearningState, Operation } from '../types'

interface AnalyticsViewProps {
  state: LearningState
  onReset: () => void
}

const FRIENDLY_STATUS: Record<Familiarity, string> = {
  unseen: 'New',
  unfamiliar: 'Needs practice',
  learning: 'Getting there',
  familiar: 'Good',
  mastered: 'Mastered',
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function scoreColor(percent: number): string {
  if (percent >= 80) return 'var(--gold)'
  if (percent >= 50) return 'var(--gold-light)'
  return 'var(--slate)'
}

export function AnalyticsView({ state, onReset }: AnalyticsViewProps) {
  const analytics = useMemo(() => buildAnalytics(state), [state])
  const [opFilter, setOpFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)

  const needsPractice = analytics.facts
    .filter((f) => f.attempts > 0 && (f.accuracy < 70 || f.familiarity === 'unfamiliar'))
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, 6)

  const recentScores = analytics.trend.slice(-10)
  const recentSessions = state.sessions.filter((s) => s.completed).slice(-8).reverse()

  const filteredFacts = analytics.facts.filter((fact) => {
    if (opFilter !== 'all' && fact.op !== opFilter) return false
    if (statusFilter === 'practice' && !['unfamiliar', 'learning'].includes(fact.familiarity)) return false
    if (statusFilter === 'mastered' && fact.familiarity !== 'mastered') return false
    if (query.trim() && !fact.label.includes(query.trim())) return false
    return true
  })
  const visibleFacts = showAll ? filteredFacts : filteredFacts.slice(0, 12)

  return (
    <div className="view analytics-view simple-analytics">
      <section className="analytics-intro">
        <span className="eyebrow">For parents & teachers</span>
        <h2>How the learner is doing</h2>
        <p className="muted">
          Every answer is saved to this student account. Here is a simple summary of what
          is going well and what needs more practice.
        </p>
      </section>

      <section className="kpi-grid simple-kpis" aria-label="Key numbers">
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.answered}</span>
          <span className="kpi-label">Questions answered</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.accuracy}%</span>
          <span className="kpi-label">Correct answers</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.stars}</span>
          <span className="kpi-label">Stars earned</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.levelsCleared} / 40</span>
          <span className="kpi-label">Levels completed</span>
        </div>
      </section>

      <section className="card" aria-labelledby="skills-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Skills</span>
            <h3 id="skills-title">How each type of math is going</h3>
          </div>
        </div>
        <div className="skill-list">
          {OPERATIONS.map((op: Operation) => {
            const b = analytics.byOperation[op]
            return (
              <div key={op} className="skill-row">
                <div className="skill-head">
                  <strong>{OP_SYMBOL[op]} {OP_LABEL[op]}</strong>
                  <span className="skill-percent">
                    {b.answered ? `${b.accuracy}% correct` : 'Not practiced yet'}
                  </span>
                </div>
                <div
                  className="simple-bar"
                  role="progressbar"
                  aria-valuenow={b.accuracy}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${OP_LABEL[op]} accuracy`}
                >
                  <div
                    className="simple-bar-fill"
                    style={{ width: `${b.answered ? b.accuracy : 0}%`, background: scoreColor(b.accuracy) }}
                  />
                </div>
                <p className="skill-note muted">
                  {b.answered
                    ? `${b.answered} ${b.answered === 1 ? 'question' : 'questions'} answered · ${b.seen} different ${b.seen === 1 ? 'fact' : 'facts'} · ${b.mastered} mastered`
                    : 'Play a level or use “Train any numbers” to start.'}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <div className="simple-two-col">
        <section className="card" aria-labelledby="practice-title">
          <div className="section-head">
            <div>
              <span className="eyebrow">Next steps</span>
              <h3 id="practice-title">Needs a little more practice</h3>
            </div>
          </div>
          {needsPractice.length === 0 ? (
            <p className="empty-note">
              Nothing tricky right now. Play more levels to meet new facts!
            </p>
          ) : (
            <ul className="practice-list">
              {needsPractice.map((f) => (
                <li key={f.key} className="practice-row">
                  <div className="practice-top">
                    <strong>{f.label}</strong>
                    <span className="practice-score">{f.accuracy}% correct</span>
                  </div>
                  <div className="simple-bar simple-bar-small">
                    <div className="simple-bar-fill" style={{ width: `${f.accuracy}%` }} />
                  </div>
                  <span className="muted practice-meta">
                    {f.attempts} {f.attempts === 1 ? 'try' : 'tries'} · {FRIENDLY_STATUS[f.familiarity]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card" aria-labelledby="scores-title">
          <div className="section-head">
            <div>
              <span className="eyebrow">Recent progress</span>
              <h3 id="scores-title">Last 10 sessions</h3>
            </div>
          </div>
          {recentScores.length === 0 ? (
            <p className="empty-note">Complete a level to see scores here.</p>
          ) : (
            <div className="score-bars" role="img" aria-label="Accuracy of the last 10 sessions">
              {recentScores.map((p) => (
                <div key={p.session} className="score-col" title={`Session ${p.session}: ${p.accuracy}% correct`}>
                  <span className="score-value">{p.accuracy}%</span>
                  <div className="score-track">
                    <div className="score-fill" style={{ height: `${Math.max(6, p.accuracy)}%` }} />
                  </div>
                  <span className="score-label">{p.session}</span>
                </div>
              ))}
            </div>
          )}
          {recentSessions.length > 0 && (
            <ul className="recent-list">
              {recentSessions.map((s) => (
                <li key={s.id} className="recent-row">
                  <span className="recent-date">{formatDate(s.at)}</span>
                  <span className="recent-name">
                    {s.levelId !== null ? `Level ${s.levelId}` : 'Any-numbers practice'}
                  </span>
                  <span className="recent-score">
                    {s.correct}/{s.total} correct
                  </span>
                  <span className="recent-stars" aria-label={`${s.stars} stars`}>
                    {'★'.repeat(s.stars)}{'☆'.repeat(3 - s.stars)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card" aria-labelledby="facts-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Saved memory</span>
            <h3 id="facts-title">Every fact Pip remembers</h3>
            <p className="muted">
              A simple record of each math fact answered in this student account.
            </p>
          </div>
        </div>
        <div className="filter-row">
          <label>
            Type
            <select value={opFilter} onChange={(e) => setOpFilter(e.target.value)}>
              <option value="all">All types</option>
              {OPERATIONS.map((op) => (
                <option key={op} value={op}>{OP_SYMBOL[op]} {OP_LABEL[op]}</option>
              ))}
            </select>
          </label>
          <label>
            Progress
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All facts</option>
              <option value="practice">Needs practice</option>
              <option value="mastered">Mastered</option>
            </select>
          </label>
          <label>
            Find a fact
            <input
              type="search"
              value={query}
              placeholder="e.g. 7 × 8"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="table-scroll">
          <table className="data-table simple-table">
            <thead>
              <tr>
                <th>Fact</th>
                <th>Times asked</th>
                <th>Correct</th>
                <th>Score</th>
                <th>How it is going</th>
              </tr>
            </thead>
            <tbody>
              {visibleFacts.map((f) => (
                <tr key={f.key}>
                  <td><strong>{f.label}</strong></td>
                  <td>{f.attempts}</td>
                  <td>{f.attempts ? `${f.accuracy}%` : '—'}</td>
                  <td style={{ minWidth: 110 }}>
                    <div className="simple-bar simple-bar-small">
                      <div className="simple-bar-fill" style={{ width: `${f.accuracy}%` }} />
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge status-${f.familiarity}`}>
                      {FRIENDLY_STATUS[f.familiarity] ?? FAMILIARITY_LABELS[f.familiarity]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleFacts.length === 0 && (
            <p className="empty-note">No facts match these filters yet.</p>
          )}
        </div>
        {filteredFacts.length > 12 && (
          <button
            type="button"
            className="btn btn-small btn-ghost show-more"
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? 'Show fewer' : `Show all ${filteredFacts.length} facts`}
          </button>
        )}
      </section>

      <div className="analytics-footer">
        <button type="button" className="btn btn-small btn-ghost" onClick={onReset}>
          Reset all progress on this device
        </button>
      </div>
    </div>
  )
}
