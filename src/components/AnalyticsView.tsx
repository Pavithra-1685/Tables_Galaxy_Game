import { useMemo, useState } from 'react'
import { TrendChart } from './TrendChart'
import {
  DAY_MS,
  FAMILIARITY_LABELS,
  OP_LABEL,
  OP_SYMBOL,
  OPERATIONS,
  PLANETS,
  PRACTICE_LEVELS,
  TOTAL_LEVELS,
  buildAnalytics,
  describeOperation,
  levelSpec,
} from '../lib/adventure'
import type { Familiarity, LearningState, Operation } from '../types'

interface AnalyticsViewProps {
  state: LearningState
  onReset: () => void
}

const DISTRIBUTION_COLORS: Record<Familiarity, string> = {
  unseen: '#aaaaaa',
  unfamiliar: '#6c706d',
  learning: '#e3c485',
  familiar: '#c39943',
  mastered: '#1f304b',
}

const ORDER: Familiarity[] = ['unseen', 'unfamiliar', 'learning', 'familiar', 'mastered']

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function formatDue(dueAt: number, now: number): string {
  if (!dueAt) return '—'
  if (dueAt <= now) return 'Due now'
  const days = Math.ceil((dueAt - now) / DAY_MS)
  if (days <= 1) return 'Tomorrow'
  return `In ${days}d`
}

export function AnalyticsView({ state, onReset }: AnalyticsViewProps) {
  const now = Date.now()
  const analytics = useMemo(() => buildAnalytics(state, now), [state])
  const totalFacts = Math.max(1, analytics.totals.seenFacts)

  const [opFilter, setOpFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('attention')
  const [query, setQuery] = useState('')
  const [showAllFacts, setShowAllFacts] = useState(false)

  const filteredFacts = analytics.facts.filter((fact) => {
    if (opFilter !== 'all' && fact.op !== opFilter) return false
    if (statusFilter === 'attention' && !PRACTICE_LEVELS.includes(fact.familiarity)) return false
    if (statusFilter === 'mastered' && fact.familiarity !== 'mastered') return false
    if (query.trim() && !fact.label.includes(query.trim())) return false
    return true
  })
  const visibleFacts = showAllFacts ? filteredFacts : filteredFacts.slice(0, 16)

  return (
    <div className="view analytics-view">
      <section className="analytics-intro">
        <span className="eyebrow">Parent & teacher insights</span>
        <h2>Adventure learning evidence</h2>
        <p className="muted">
          Pip remembers every answer across addition, subtraction, multiplication and
          division. Each fact is stored with attempts, accuracy, streaks, response time,
          and a forgetting-curve review date — including facts from any-numbers training.
        </p>
      </section>

      <section className="kpi-grid" aria-label="Key learning metrics">
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.answered}</span>
          <span className="kpi-label">Questions answered</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.accuracy}%</span>
          <span className="kpi-label">Overall accuracy</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.stars} / {TOTAL_LEVELS * 3}</span>
          <span className="kpi-label">Stars earned</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.levelsCleared} / {TOTAL_LEVELS}</span>
          <span className="kpi-label">Levels cleared</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.seenFacts}</span>
          <span className="kpi-label">Facts in memory</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">
            {analytics.totals.avgResponseMs ? `${(analytics.totals.avgResponseMs / 1000).toFixed(1)}s` : '—'}
          </span>
          <span className="kpi-label">Avg answer time</span>
        </div>
      </section>

      <section className="card" aria-labelledby="ops-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">By operation</span>
            <h3 id="ops-title">Skills across all four operations</h3>
          </div>
        </div>
        <div className="op-summary-grid">
          {OPERATIONS.map((op: Operation) => {
            const b = analytics.byOperation[op]
            return (
              <div key={op} className="op-summary">
                <strong>{OP_SYMBOL[op]} {OP_LABEL[op]}</strong>
                <span className="op-summary-metric">{b.answered ? `${b.accuracy}% accuracy` : 'Not practised yet'}</span>
                <span className="muted">{b.seen} facts · {b.unfamiliar} need work · {b.mastered} mastered</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card" aria-labelledby="trend-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Trend</span>
            <h3 id="trend-title">Accuracy across missions</h3>
            <p className="muted">
              Compare overall accuracy with performance on unfamiliar vs familiar facts.
            </p>
          </div>
        </div>
        <TrendChart
          points={analytics.trend}
          series={[
            { key: 'accuracy', label: 'Overall', color: '#1f304b' },
            { key: 'unfamiliarAccuracy', label: 'Unfamiliar facts', color: '#c39943' },
            { key: 'familiarAccuracy', label: 'Familiar facts', color: '#6c706d' },
          ]}
        />
        {analytics.trend.length > 0 && (
          <div className="unfamiliar-share">
            <h4>Share of unfamiliar questions per mission (adaptive focus)</h4>
            <div className="share-bars">
              {analytics.trend.slice(-12).map((p) => (
                <div key={p.session} className="share-col" title={`Mission ${p.session}: ${p.unfamiliarShare}% unfamiliar`}>
                  <div className="share-bar-track">
                    <div className="share-bar-fill" style={{ height: `${p.unfamiliarShare}%` }} />
                  </div>
                  <span>S{p.session}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="card" aria-labelledby="distribution-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Mastery map</span>
            <h3 id="distribution-title">Familiarity across {analytics.totals.seenFacts} remembered facts</h3>
          </div>
        </div>
        <div className="distribution-bar" role="img" aria-label="Facts by familiarity level">
          {ORDER.map((level) => {
            const count = analytics.distribution[level]
            if (!count) return null
            return (
              <div
                key={level}
                className="distribution-segment"
                style={{
                  width: `${(count / totalFacts) * 100}%`,
                  background: DISTRIBUTION_COLORS[level],
                }}
                title={`${FAMILIARITY_LABELS[level]}: ${count}`}
              />
            )
          })}
        </div>
        <div className="distribution-legend">
          {ORDER.map((level) => (
            <span key={level} className="legend-item">
              <span className="legend-swatch" style={{ background: DISTRIBUTION_COLORS[level] }} />
              {FAMILIARITY_LABELS[level]} <strong>{analytics.distribution[level]}</strong>
            </span>
          ))}
        </div>
        <div className="model-note">
          <strong>How memory works:</strong> Unseen = never tried · Unfamiliar = under 60%
          accuracy or fewer than 2 correct in a row · Learning = 2+ in a row · Familiar =
          3+ in a row and 75%+ · Mastered = 5+ in a row, 90%+, and still retrievable
          (forgetting curve: retention = 2<sup>−days / stability</sup>).
        </div>
      </section>

      <section className="card" aria-labelledby="planets-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Adventure progress</span>
            <h3 id="planets-title">Planet checkpoints</h3>
          </div>
        </div>
        <div className="planet-progress-grid">
          {PLANETS.map((planet) => {
            const ids = Array.from({ length: 5 }, (_, i) => planet.index * 5 + i + 1)
            const stars = ids.reduce((sum, id) => sum + (state.levels[id]?.stars ?? 0), 0)
            const cleared = ids.filter((id) => (state.levels[id]?.stars ?? 0) >= 1).length
            return (
              <div key={planet.index} className="planet-progress">
                <span className="planet-progress-icon" aria-hidden="true">{planet.icon}</span>
                <div>
                  <strong>{planet.name}</strong>
                  <span className="muted">{describeOperation(levelSpec(ids[0]).op)}</span>
                </div>
                <span className="pill pill-neutral">★ {stars}/15 · {cleared}/5</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card" aria-labelledby="facts-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Per-record memory</span>
            <h3 id="facts-title">Question mastery & review schedule</h3>
            <p className="muted">Sorted by how urgently Pip plans to show each fact next.</p>
          </div>
        </div>
        <div className="filter-row">
          <label>
            Operation
            <select value={opFilter} onChange={(e) => setOpFilter(e.target.value)}>
              <option value="all">All operations</option>
              {OPERATIONS.map((op) => (
                <option key={op} value={op}>{OP_SYMBOL[op]} {OP_LABEL[op]}</option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="attention">Needs attention</option>
              <option value="all">All facts</option>
              <option value="mastered">Mastered</option>
            </select>
          </label>
          <label>
            Find fact
            <input
              type="search"
              value={query}
              placeholder="e.g. 12 × 7 or 48 ÷ 6"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fact</th>
                <th>Status</th>
                <th>Seen</th>
                <th>Accuracy</th>
                <th>Streak</th>
                <th>Recall now</th>
                <th>Avg time</th>
                <th>Next review</th>
              </tr>
            </thead>
            <tbody>
              {visibleFacts.map((f) => (
                <tr key={f.key}>
                  <td><strong>{f.label}</strong></td>
                  <td><span className={`status-badge status-${f.familiarity}`}>{FAMILIARITY_LABELS[f.familiarity]}</span></td>
                  <td>{f.attempts}</td>
                  <td>{f.attempts ? `${f.accuracy}%` : '—'}</td>
                  <td>{f.streak}</td>
                  <td>{f.attempts ? `${f.retention}%` : '—'}</td>
                  <td>{f.avgResponseMs ? `${(f.avgResponseMs / 1000).toFixed(1)}s` : '—'}</td>
                  <td>{formatDue(f.dueAt, now)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleFacts.length === 0 && <p className="empty-note">No facts match these filters.</p>}
        </div>
        {filteredFacts.length > 16 && (
          <button
            type="button"
            className="btn btn-small btn-ghost show-more"
            onClick={() => setShowAllFacts((v) => !v)}
          >
            {showAllFacts ? 'Show fewer' : `Show all ${filteredFacts.length} facts`}
          </button>
        )}
      </section>

      {state.sessions.length > 0 && (
        <section className="card" aria-labelledby="log-title">
          <div className="section-head">
            <div>
              <span className="eyebrow">History</span>
              <h3 id="log-title">Mission log</h3>
            </div>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Mode</th>
                  <th>Accuracy</th>
                  <th>Unfamiliar focus</th>
                  <th>Level ups</th>
                  <th>Avg time</th>
                  <th>Stars</th>
                </tr>
              </thead>
              <tbody>
                {state.sessions.filter((s) => s.completed).slice(-12).reverse().map((s) => (
                  <tr key={s.id}>
                    <td>{formatDate(s.at)}</td>
                    <td>
                      {s.mode === 'level' && s.levelId !== null
                        ? `Level ${s.levelId}`
                        : describeOperation(s.op)}
                    </td>
                    <td>{Math.round((s.correct / s.total) * 100)}%</td>
                    <td>{Math.round((s.unfamiliarCount / s.total) * 100)}%</td>
                    <td>{s.levelUps}</td>
                    <td>{(s.avgResponseMs / 1000).toFixed(1)}s</td>
                    <td>{'★'.repeat(s.stars)}{'☆'.repeat(3 - s.stars)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {state.sessions.length > 0 && (
        <div className="analytics-footer">
          <button type="button" className="btn btn-small btn-ghost" onClick={onReset}>
            Reset progress
          </button>
        </div>
      )}
    </div>
  )
}
