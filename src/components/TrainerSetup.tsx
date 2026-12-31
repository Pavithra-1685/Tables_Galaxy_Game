import { useState } from 'react'
import { Mascot } from './Mascot'
import { OP_LABEL, OP_SYMBOL, OPERATIONS } from '../types'
import type { Operation, Question } from '../types'
import { PRACTICE_DEFAULTS, makePracticeSeed } from '../lib/practice'
import { playSound } from '../lib/sound'
import { speak, speakSymbol } from '../lib/speech'

interface TrainerSetupProps {
  initialOp?: Operation
  onStart: (seed: Question) => void
  onBack: () => void
}

const PRESETS: Array<[number, number]> = [[1, 1], [2, 1], [3, 2], [5, 3], [10, 2]]

export function TrainerSetup({ initialOp = 'add', onStart, onBack }: TrainerSetupProps) {
  const [op, setOp] = useState<Operation>(initialOp)
  const [first, setFirst] = useState(String(PRACTICE_DEFAULTS[initialOp][0]))
  const [second, setSecond] = useState(String(PRACTICE_DEFAULTS[initialOp][1]))
  const [error, setError] = useState('')
  const [message, setMessage] = useState('Pick an operation and choose your numbers!')

  function setNumber(which: 'first' | 'second', value: string) {
    const clean = value.replace(/[^0-9]/g, '')
    if (which === 'first') setFirst(clean)
    else setSecond(clean)
    setError('')
  }

  function step(which: 'first' | 'second', delta: number) {
    playSound('tap')
    const current = Number((which === 'first' ? first : second) || '0')
    const min = which === 'second' && op === 'div' ? 1 : 0
    const next = Math.max(min, Math.min(999, current + delta))
    if (which === 'first') setFirst(String(next))
    else setSecond(String(next))
    setError('')
  }

  function chooseOp(next: Operation) {
    playSound('tap')
    setOp(next)
    setError('')
    setMessage(`${OP_LABEL[next]} - choose two numbers to practice!`)
    setFirst(String(PRACTICE_DEFAULTS[next][0]))
    setSecond(String(PRACTICE_DEFAULTS[next][1]))
  }

  function startWith(a: number, b: number) {
    const seed = makePracticeSeed(op, a, b)
    playSound('tap')
    const spoken = speakSymbol(OP_SYMBOL[op], seed.a, seed.b, seed.answer)
    setMessage(`${spoken}! Let's practice!`)
    speak(spoken)
    onStart(seed)
  }

  function submit() {
    const a = Number(first.trim())
    const b = Number(second.trim())
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a > 999 || b > 999) {
      setError('Please choose whole numbers from 0 to 999.')
      setMessage('Pick whole numbers from 0 to 999.')
      return
    }
    if (op === 'div') {
      if (b < 1) {
        setError('Please choose a second number that is 1 or more.')
        setMessage('For division, the second number must be at least 1.')
        return
      }
      if (a % b !== 0) {
        setError(`For division, pick a first number that can be shared equally by ${b}.`)
        setMessage(`Try a number that divides evenly by ${b}.`)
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
    const max = op === 'mul' ? 12 : 20
    const a = Math.floor(Math.random() * max) + 1
    const b = Math.floor(Math.random() * max) + 1
    setFirst(String(a))
    setSecond(String(b))
    startWith(a, b)
  }

  function applyPreset(a: number, b: number) {
    playSound('tap')
    if (op === 'div') {
      setFirst(String(a * b))
      setSecond(String(b === 0 ? 1 : b))
    } else {
      setFirst(String(a))
      setSecond(String(b))
    }
    setError('')
    setMessage(`You picked ${op === 'div' ? a * b : a} and ${op === 'div' ? (b === 0 ? 1 : b) : b}. Ready!`)
  }

  return (
    <div className="view trainer-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">Maths practice</span>
          <h2>Choose your own numbers</h2>
          <p className="muted">Pick an operation and two numbers. Practice does not change your adventure stars.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          Back
        </button>
      </div>

      <div className="trainer-layout">
        <Mascot mood={error ? 'oops' : 'idle'} message={message} size="medium" onTapMessage="Pick any two numbers you like!" />
        <div className="trainer-content">
          <section className="card">
            <h3>1. Pick an operation</h3>
            <div className="op-grid" role="group" aria-label="Operation">
              {OPERATIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`op-btn ${op === item ? 'op-active' : ''}`}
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
            <h3>2. Pick two numbers</h3>
            <p className="muted" style={{ marginBottom: 10 }}>Try examples like 1 and 1, 2 and 1, or 3 and 2.</p>
            <div className="trainer-presets" aria-label="Example number pairs">
              {PRESETS.map(([a, b]) => (
                <button key={`${a}-${b}`} type="button" className="trainer-preset-btn" onClick={() => applyPreset(a, b)}>
                  {a} and {b}
                </button>
              ))}
            </div>

            <div className="trainer-inputs trainer-inputs-pickers">
              <div className="number-picker">
                <span className="number-picker-label">First number</span>
                <div className="number-picker-controls">
                  <button type="button" className="number-step-btn" aria-label="Decrease first number" onClick={() => step('first', -1)}>-</button>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={3}
                    value={first}
                    placeholder="0"
                    aria-label={op === 'div' ? 'Dividend' : 'First number'}
                    onChange={(e) => setNumber('first', e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
                  />
                  <button type="button" className="number-step-btn" aria-label="Increase first number" onClick={() => step('first', 1)}>+</button>
                </div>
              </div>

              <span className="trainer-op" aria-hidden="true">{OP_SYMBOL[op]}</span>

              <div className="number-picker">
                <span className="number-picker-label">Second number</span>
                <div className="number-picker-controls">
                  <button type="button" className="number-step-btn" aria-label="Decrease second number" onClick={() => step('second', -1)}>-</button>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={3}
                    value={second}
                    placeholder="0"
                    aria-label={op === 'div' ? 'Divisor' : 'Second number'}
                    onChange={(e) => setNumber('second', e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
                  />
                  <button type="button" className="number-step-btn" aria-label="Increase second number" onClick={() => step('second', 1)}>+</button>
                </div>
              </div>
            </div>

            {error && <p className="input-error" role="alert">{error}</p>}
            <div className="cta-row trainer-actions">
              <button type="button" className="btn btn-primary btn-large" onClick={submit}>
                Calculate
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
