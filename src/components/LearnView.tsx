import { useEffect, useRef, useState } from 'react'
import { Mascot, type MascotMood } from './Mascot'
import {
  FAMILIARITY_LABELS,
  classifyFamiliarity,
  factKey,
  getMemory,
} from '../lib/learningModel'
import { playSound } from '../lib/sound'
import { speak } from '../lib/speech'
import { TABLES } from '../types'
import type { FactMemory, Familiarity } from '../types'

interface LearnViewProps {
  table: number
  memories: Record<string, FactMemory>
  onChangeTable: (table: number) => void
  onPractice: (table: number) => void
  onBack: () => void
}

const SHORT_STATUS: Record<Familiarity, string> = {
  unseen: 'New',
  unfamiliar: 'Tricky',
  learning: 'Learning',
  familiar: 'Known',
  mastered: '★',
}

export function LearnView({ table, memories, onChangeTable, onPractice, onBack }: LearnViewProps) {
  const facts = Array.from({ length: 12 }, (_, i) => i + 1)
  const skipCounting = facts.map((n) => table * n)
  const [mood, setMood] = useState<MascotMood>('idle')
  const [message, setMessage] = useState(`Learn the ${table}× table with me!`)
  const [hideAnswers, setHideAnswers] = useState(false)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const timer = useRef<number | null>(null)

  useEffect(() => {
    setMood('idle')
    setMessage(`Learn the ${table}× table with me!`)
    setRevealed(new Set())
  }, [table])

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  const now = Date.now()
  const statuses = facts.map((n) =>
    classifyFamiliarity(getMemory(memories, factKey(table, n)), now),
  )
  const masteredCount = statuses.filter((level) => level === 'mastered').length
  const familiarCount = statuses.filter((level) => level === 'familiar' || level === 'mastered').length

  function tapFact(n: number) {
    playSound('correct')
    speak(`${table} times ${n} equals ${table * n}`)
    setMood('happy')
    setMessage(`${table} × ${n} = ${table * n}! Say it with me!`)
    if (hideAnswers) {
      setRevealed((prev) => new Set(prev).add(n))
    }
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMood('idle'), 1100)
  }

  return (
    <div className="view learn-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">Learn & memorize</span>
          <h2>The {table}× table</h2>
          <p className="muted">
            Skip-count with Pip, tap any fact to hear it, or hide the answers to test
            what you remember.
          </p>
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
          <div className="table-switcher" role="group" aria-label="Switch table">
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

          <section className="card memorize-progress" aria-label={`${table} times table progress`}>
            <div className="memorize-head">
              <strong>Your {table}× memory</strong>
              <span className="muted">
                {masteredCount}/12 mastered · {familiarCount}/12 familiar
              </span>
            </div>
            <div className="memorize-track" role="progressbar" aria-valuenow={familiarCount} aria-valuemin={0} aria-valuemax={12} aria-label="Familiar facts in this table">
              <div className="memorize-fill" style={{ width: `${(familiarCount / 12) * 100}%` }} />
            </div>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              aria-pressed={hideAnswers}
              onClick={() => {
                playSound('tap')
                setHideAnswers((v) => !v)
                setRevealed(new Set())
                setMood('idle')
                setMessage(
                  hideAnswers
                    ? `Here are all the ${table}× answers again!`
                    : `Try to remember ${table} × 1 to ${table} × 12 — tap to check!`,
                )
              }}
            >
              {hideAnswers ? '👀 Show answers' : '🙈 Hide answers to memorize'}
            </button>
          </section>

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
        {facts.map((n, i) => {
          const level = statuses[i]
          const isHidden = hideAnswers && !revealed.has(n)
          return (
            <button
              key={n}
              type="button"
              className={`fact-card fact-${level}`}
              onClick={() => tapFact(n)}
              title={`${FAMILIARITY_LABELS[level]} — tap to hear`}
            >
              <span className="fact-equation">
                {table} <span className="op">×</span> {n}
              </span>
              <span className="fact-right">
                <span className="fact-answer">{isHidden ? '?' : `= ${table * n}`}</span>
                <span className={`fact-status status-${level}`}>{SHORT_STATUS[level]}</span>
              </span>
            </button>
          )
        })}
      </section>

      <div className="cta-row">
        <button type="button" className="btn btn-primary btn-large" onClick={() => onPractice(table)}>
          🎯 Practice the {table}× table
        </button>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Back to map
        </button>
      </div>
    </div>
  )
}
