import { TABLES } from '../types'
import { isSpeechAvailable, speak } from '../lib/speech'

interface LearnViewProps {
  table: number
  onChangeTable: (table: number) => void
  onPractice: (table: number) => void
  onBack: () => void
}

export function LearnView({ table, onChangeTable, onPractice, onBack }: LearnViewProps) {
  const facts = Array.from({ length: 12 }, (_, i) => i + 1)
  const skipCounting = facts.map((n) => table * n)

  return (
    <div className="view learn-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">Learn mode</span>
          <h2>The {table} times table</h2>
          <p className="muted">Tap any fact to hear it read aloud.</p>
        </div>
        {isSpeechAvailable() && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => speak(`The ${table} times table`)}
          >
            🔊 Read aloud
          </button>
        )}
      </div>

      <div className="table-switcher" role="group" aria-label="Switch table">
        {TABLES.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip ${t === table ? 'chip-active' : ''}`}
            aria-pressed={t === table}
            onClick={() => onChangeTable(t)}
          >
            {t}×
          </button>
        ))}
      </div>

      <section className="card" aria-label="Skip counting sequence">
        <h3>Skip counting by {table}</h3>
        <div className="skip-strip">
          {skipCounting.map((value, i) => (
            <span key={value} className="skip-bubble">
              {value}
              {i < skipCounting.length - 1 && <span className="skip-arrow">›</span>}
            </span>
          ))}
        </div>
      </section>

      <section className="fact-grid" aria-label={`${table} times table facts`}>
        {facts.map((n) => (
          <button
            key={n}
            type="button"
            className="fact-card"
            onClick={() => speak(`${table} times ${n} equals ${table * n}`)}
          >
            <span className="fact-equation">
              {table} <span className="op">×</span> {n}
            </span>
            <span className="fact-answer">= {table * n}</span>
          </button>
        ))}
      </section>

      <div className="cta-row">
        <button type="button" className="btn btn-primary btn-large" onClick={() => onPractice(table)}>
          🎯 Practise the {table}× table
        </button>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Back to home
        </button>
      </div>
    </div>
  )
}
