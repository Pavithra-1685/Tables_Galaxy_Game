import { useEffect, useRef, useState } from 'react'
import { Mascot, type MascotMood } from './Mascot'
import { playSound } from '../lib/sound'
import { speak } from '../lib/speech'
import { TABLES } from '../types'

interface LearnViewProps {
  table: number
  onChangeTable: (table: number) => void
  onPractice: (table: number) => void
  onBack: () => void
}

export function LearnView({ table, onChangeTable, onPractice, onBack }: LearnViewProps) {
  const facts = Array.from({ length: 12 }, (_, i) => i + 1)
  const skipCounting = facts.map((n) => table * n)
  const [mood, setMood] = useState<MascotMood>('idle')
  const [message, setMessage] = useState(`Welcome to Planet ${table}! Tap a fact to hear it.`)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    setMood('idle')
    setMessage(`Welcome to Planet ${table}! Tap a fact to hear it.`)
  }, [table])

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  function tapFact(n: number) {
    playSound('correct')
    speak(`${table} times ${n} equals ${table * n}`)
    setMood('happy')
    setMessage(`${table} × ${n} = ${table * n}! Great job!`)
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMood('idle'), 1100)
  }

  return (
    <div className="view learn-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">Planet guide</span>
          <h2>Explore the {table}× planet</h2>
          <p className="muted">Skip-count with Pip, then tap any fact to make him cheer.</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            playSound('hint')
            speak(`The ${table} times table`)
          }}
        >
          🔊 Read aloud
        </button>
      </div>

      <div className="learn-layout">
        <Mascot
          mood={mood}
          message={message}
          size="medium"
          onTapMessage={`Count by ${table}s with me!`}
        />
        <div className="learn-content">
          <div className="table-switcher" role="group" aria-label="Switch planet">
            {TABLES.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip ${t === table ? 'chip-active' : ''}`}
                aria-pressed={t === table}
                onClick={() => {
                  playSound('tap')
                  onChangeTable(t)
                }}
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
        </div>
      </div>

      <section className="fact-grid" aria-label={`${table} times table facts`}>
        {facts.map((n) => (
          <button
            key={n}
            type="button"
            className="fact-card"
            onClick={() => tapFact(n)}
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
          🎯 Play the {table}× planet
        </button>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Back to map
        </button>
      </div>
    </div>
  )
}
