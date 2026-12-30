import { useMemo, useState } from 'react'
import { TrendChart } from './TrendChart'
import {
  buildAnalytics,
  buildForecast,
  DAY_MS,
  FAMILIARITY_LABELS,
  REASON_LABELS,
} from '../lib/learningModel'
import { TABLES } from '../types'
import type { Familiarity, LearningState } from '../types'

interface AnalyticsViewProps {
  state: LearningState
  selectedTables: number[]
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

export function AnalyticsView({ state, selectedTables, onReset }: AnalyticsViewProps) {
  const now = Date.now()
  const analytics = useMemo(() => buildAnalytics(state, now), [state])
  const forecast = useMemo(
    () => buildForecast(state.memories, selectedTables, now, 10),
    [state.memories, selectedTables],
  )

  const [tableFilter, setTableFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('attention')
  const [query, setQuery] = useState('')
  const [showAllFacts, setShowAllFacts] = useState(false)

  const filteredFacts = analytics.facts.filter((fact) => {
    if (tableFilter !== 'all') {
      const table = Number(tableFilter)
      if (fact.key.split('x').map(Number).every((n) => n !== table)) return false
    }
    if (statusFilter === 'attention' && !['unseen', 'unfamiliar', 'learning'].includes(fact.familiarity)) {
      return false
    }
    if (statusFilter === 'mastered' && fact.familiarity !== 'mastered') return false
    if (query.trim() && !fact.label.includes(query.trim())) return false
    return true
  })
  const visibleFacts = showAllFacts ? filteredFacts : filteredFacts.slice(0, 16)

  return (
    <div className="view analytics-view">
      <section className="analytics-intro">
        <span className="eyebrow">Parent & teacher insights</span>
        <h2>Learning evidence & forecast</h2>
        <p className="muted">
          Pip remembers every fact (3 × 7 and 7 × 3 count as one). Each mission focuses
          on unfamiliar, new, and due-to-be-reviewed facts so practice builds weak
          spots instead of repeating what the child already knows.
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
          <span className="kpi-value">
            {analytics.totals.masteredFacts}/{analytics.totals.totalFacts}
          </span>
          <span className="kpi-label">Facts mastered</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.unfamiliarFacts}</span>
          <span className="kpi-label">Facts still learning</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">{analytics.totals.totalLevelUps}</span>
          <span className="kpi-label">Facts levelled up</span>
        </div>
        <div className="card kpi-card">
          <span className="kpi-value">
            {analytics.totals.avgResponseMs ? `${(analytics.totals.avgResponseMs / 1000).toFixed(1)}s` : '—'}
          </span>
          <span className="kpi-label">Avg answer time</span>
        </div>
      </section>

      <section className="card" aria-labelledby="trend-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Trend</span>
            <h3 id="trend-title">Accuracy across missions</h3>
            <p className="muted">
              Compare overall accuracy with performance on unfamiliar vs familiar questions.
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
            <h3 id="distribution-title">Familiarity across all {analytics.totals.totalFacts} facts</h3>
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
                  width: `${(count / analytics.totals.totalFacts) * 100}%`,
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
          <strong>How familiarity works:</strong> Unseen = never tried · Unfamiliar = under 60%
          accuracy or fewer than 2 correct in a row · Learning = 2+ in a row · Familiar =
          3+ in a row and 75%+ · Mastered = 5+ in a row, 90%+, and still retrievable
          (forgetting curve: retention = 2<sup>−days / stability</sup>).
        </div>
      </section>

      <section className="card" aria-labelledby="forecast-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Looking ahead</span>
            <h3 id="forecast-title">Questions likely to appear next</h3>
            <p className="muted">
              {selectedTables.length === TABLES.length
                ? 'Across all tables (2×–12×)'
                : `For planets ${selectedTables.join(', ')}`}, based on current memory and a
              simulation of the next 3 missions (assuming one mission per day).
            </p>
          </div>
        </div>

        <div className="forecast-grid">
          <div className="forecast-block">
            <h4>🔔 Due for review / retry soon</h4>
            {forecast.dueNow.length ? (
              <div className="chip-list">
                {forecast.dueNow.map((item) => (
                  <span key={item.key} className="forecast-chip chip-due" title={item.note}>
                    {item.label} <small>{item.probability}% need</small>
                  </span>
                ))}
              </div>
            ) : (
              <p className="muted">Nothing overdue yet.</p>
            )}
          </div>

          <div className="forecast-block">
            <h4>🌱 Next new facts</h4>
            {forecast.newQueue.length ? (
              <div className="chip-list">
                {forecast.newQueue.map((item) => (
                  <span key={item.key} className="forecast-chip chip-new" title={item.note}>
                    {item.label}
                  </span>
                ))}
              </div>
            ) : (
              <p className="muted">All facts on these planets have been introduced.</p>
            )}
          </div>
        </div>

        <div className="forecast-block">
          <h4>📅 Scheduled reviews over the next 7 days</h4>
          <div className="calendar-row">
            {forecast.upcomingByDay.map((day) => (
              <div key={day.dayOffset} className="calendar-day">
                <strong>{day.label}</strong>
                {day.items.length ? (
                  <div className="chip-list">
                    {day.items.map((item) => (
                      <span key={item.key} className="forecast-chip chip-due">
                        {item.label}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="muted">None</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {forecast.relatedForWeak.filter((g) => g.related.length > 0).length > 0 && (
          <div className="forecast-block">
            <h4>🔗 Related facts that can appear as weak facts improve</h4>
            <div className="related-list">
              {forecast.relatedForWeak
                .filter((g) => g.related.length > 0)
                .map((group) => (
                  <div key={group.weak} className="related-row">
                    <span className="related-weak">{group.weak} needs work →</span>
                    <div className="chip-list">
                      {group.related.map((item) => (
                        <span key={item.key} className="forecast-chip chip-related" title={item.note}>
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="forecast-block">
          <h4>🚀 Simulated next 3 missions</h4>
          <div className="mission-preview-grid">
            {forecast.predictedMissions.map((m) => (
              <div key={m.mission} className="mission-preview">
                <div className="mission-preview-head">
                  <strong>Mission {m.mission}</strong>
                  <span className="pill pill-neutral">~{m.expectedAccuracy}% expected</span>
                </div>
                <div className="chip-list">
                  {m.items.map((item, i) => (
                    <span key={`${item.key}-${i}`} className={`forecast-chip chip-${item.reason}`} title={REASON_LABELS[item.reason]}>
                      {item.label} <small>{REASON_LABELS[item.reason]}</small>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="model-note">
            <strong>Live selection model:</strong> after every answer, Pip updates that
            fact’s memory and picks the next question from the refreshed progress.
            Missed facts enter a short retry queue and return a few questions later
            in the exact order they were missed. Otherwise ~75–90% of slots draw from
            unseen, weak, or overdue facts (priority-ranked), with the rest familiar
            facts for retention (max 2 in a row). Retention decays with the forgetting
            curve; answer order alternates when only one direction has been seen.
          </div>
        </div>
      </section>

      <section className="card" aria-labelledby="facts-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Per-question memory</span>
            <h3 id="facts-title">Question mastery & priority</h3>
            <p className="muted">Sorted by how urgently Pip plans to show each fact next.</p>
          </div>
        </div>
        <div className="filter-row">
          <label>
            Planet
            <select value={tableFilter} onChange={(e) => setTableFilter(e.target.value)}>
              <option value="all">All planets</option>
              {TABLES.map((t) => (
                <option key={t} value={t}>{t}× table</option>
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
              placeholder="e.g. 3 × 7"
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
                <th>Priority</th>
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
                  <td>{f.priority}</td>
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
                  <th>New facts</th>
                  <th>Level ups</th>
                  <th>Stars</th>
                </tr>
              </thead>
              <tbody>
                {state.sessions.slice(-12).reverse().map((s) => (
                  <tr key={s.id}>
                    <td>{formatDate(s.at)}</td>
                    <td className="capitalize">{s.mode}</td>
                    <td>{Math.round((s.correct / s.total) * 100)}%</td>
                    <td>{Math.round((s.unfamiliarCount / s.total) * 100)}%</td>
                    <td>{s.newFactsCount}</td>
                    <td>{s.levelUps}</td>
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
