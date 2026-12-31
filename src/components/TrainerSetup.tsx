import { useState, type CSSProperties } from 'react'
import { Mascot } from './Mascot'
import { OP_LABEL, OP_SYMBOL, OPERATIONS } from '../types'
import type { Operation, Question } from '../types'
import { playSound } from '../lib/sound'
import { speak, speakSymbol } from '../lib/speech'

const OP_TINTS: Record<Operation, string> = {
  add: '#FFF0F5',
  sub: '#E8F6FD',
  mul: '#F3EFFC',
  div: '#FFF3E8',
}

interface TrainerSetupProps {
  onStart: (seed: Question) => void
  onBack: () => void
}

function answerFor(op: Operation, a: number, b: number): number {
  switch (op) {
    case 'add': return a + b
    case 'sub': return Math.max(a, b) - Math.min(a, b)
    case 'mul': return a * b
    case 'div': return b ? a / b : 0
  }
}

function makeSeed(op: Operation, a: number, b: number): Question {
  const normA = op === 'sub' ? Math.max(a, b) : a
  const normB = op === 'sub' ? Math.min(a, b) : b
  return {
    id: 'seed',
    op,
    a: normA,
    b: normB,
    answer: answerFor(op, normA, normB),
    reason: 'new',
    familiarity: 'unseen',
    levelId: null,
  }
}

export function TrainerSetup({ onStart, onBack }: TrainerSetupProps) {
  const [op, setOp] = useState<Operation>('add')
  const [first, setFirst] = useState('12')
  const [second, setSecond] = useState('8')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('Pick an operation and any numbers!')

  function chooseOp(next: Operation) {
    playSound('tap')
    setOp(next)
    setError('')
    setMessage(`${OP_LABEL[next]} — enter any numbers you like!`)
    if (next === 'div') {
      setFirst('24')
      setSecond('6')
    } else if (next === 'mul' || next === 'sub') {
      setFirst('12')
      setSecond('8')
    } else {
      setFirst('12')
      setSecond('8')
    }
  }

  function startWith(a: number, b: number) {
    const seed = makeSeed(op, a, b)
    playSound('tap')
    const spoken = speakSymbol(OP_SYMBOL[op], seed.a, seed.b, seed.answer)
    setMessage(`${spoken}! Let’s practice!`)
    speak(spoken)
    onStart(seed)
  }

  function submit() {
    const a = Number(first.trim())
    const b = Number(second.trim())
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a > 999 || b > 999) {
      setError('Enter whole numbers from 0 to 999.')
      setMessage('Oops! Whole numbers from 0 to 999, please.')
      return
    }
    if (op === 'div') {
      if (b < 1) {
        setError('The divisor must be at least 1.')
        setMessage('The divisor needs to be at least 1!')
        return
      }
      if (a % b !== 0) {
        setError(`For whole-number division, make the first number a multiple of ${b} (e.g. ${Math.round(a / b) * b}).`)
        setMessage(`Try a multiple of ${b} so division comes out whole!`)
        return
      }
    }
    setError('')
    startWith(a, b)
  }

  function surprise() {
    playSound('tap')
    if (op === 'div') {
      const b = 2 + Math.floor(Math.random() * 11)
      const quotient = 2 + Math.floor(Math.random() * 15)
      setFirst(String(b * quotient))
      setSecond(String(b))
      startWith(b * quotient, b)
      return
    }
    const max = op === 'mul' ? 20 : 50
    const a = Math.floor(Math.random() * max) + 1
    const b = Math.floor(Math.random() * max) + 1
    setFirst(String(a))
    setSecond(String(b))
    startWith(a, b)
  }

  return (
    <div className="view trainer-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">Free practice</span>
          <h2>Train any numbers</h2>
          <p className="muted">
            Choose an operation and type any two numbers. Pip will drill that fact and
            nearby ones, remembering every answer for parents and teachers.
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          ← Back to map
        </button>
      </div>

      <div className="trainer-layout">
        <Mascot
          mood={error ? 'oops' : 'idle'}
          message={message}
          size="medium"
          onTapMessage="Any numbers are welcome!"
        />
        <div className="trainer-content">
          <section className="card">
            <h3>1. Pick an operation</h3>
            <div className="op-grid" role="group" aria-label="Operation">
              {OPERATIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`op-btn ${op === item ? 'op-active' : ''}`}
                  style={{ '--op-tint': OP_TINTS[item] } as CSSProperties}
                  aria-pressed={op === item}
                  onClick={() => chooseOp(item)}
                >
                  <span className="op-symbol" aria-hidden="true">{OP_SYMBOL[item]}</span>
                  <span>{OP_LABEL[item]}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <h3>2. Enter any two numbers</h3>
            <div className="trainer-inputs">
              <label>
                {op === 'div' ? 'Dividend' : 'First number'}
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={999}
                  value={first}
                  aria-label={op === 'div' ? 'Dividend' : 'First number'}
                  onChange={(e) => { setFirst(e.target.value); setError('') }}
                  onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
                />
              </label>
              <span className="trainer-op" aria-hidden="true">{OP_SYMBOL[op]}</span>
              <label>
                {op === 'div' ? 'Divisor (1–999)' : 'Second number'}
                <input
                  type="number"
                  inputMode="numeric"
                  min={op === 'div' ? 1 : 0}
                  max={999}
                  value={second}
                  aria-label={op === 'div' ? 'Divisor' : 'Second number'}
                  onChange={(e) => { setSecond(e.target.value); setError('') }}
                  onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
                />
              </label>
            </div>
            {error && <p className="input-error" role="alert">{error}</p>}
            <div className="cta-row trainer-actions">
              <button type="button" className="btn btn-primary btn-large" onClick={submit}>
                Start training
              </button>
              <button type="button" className="btn btn-ghost" onClick={surprise}>
                Surprise me
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
