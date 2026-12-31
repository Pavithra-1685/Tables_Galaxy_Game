import { PracticeArt } from './PracticeArt'
import { OP_LABEL, OP_SYMBOL, OPERATIONS } from '../types'
import type { Operation } from '../types'

interface PracticeViewProps {
  onSelect: (op: Operation) => void
  onCustom: () => void
  onBack: () => void
}

const BLURB: Record<Operation, string> = {
  add: 'Put number stars together and count the total.',
  sub: 'Watch candies disappear and find what is left.',
  mul: 'Count equal groups of colourful planets.',
  div: 'Share candies evenly between friends.',
}

/** Four independent maths-practice categories, separate from adventure progress. */
export function PracticeView({ onSelect, onCustom, onBack }: PracticeViewProps) {
  return (
    <div className="view practice-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">Maths practice</span>
          <h2>Choose what to practise</h2>
          <p className="muted">Practice is separate from the planet adventure — it never unlocks levels or changes stars.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          ← My profile
        </button>
      </div>

      <div className="practice-grid">
        {OPERATIONS.map((op) => (
          <section key={op} className={`practice-card practice-${op}`} aria-labelledby={`practice-${op}`}>
            <PracticeArt op={op} />
            <h3 id={`practice-${op}`}>{OP_LABEL[op]} <span aria-hidden="true">{OP_SYMBOL[op]}</span></h3>
            <p className="muted">{BLURB[op]}</p>
            <button type="button" className="btn btn-primary" onClick={() => onSelect(op)}>
              Start {OP_LABEL[op]} Practice
            </button>
          </section>
        ))}
      </div>

      <div className="practice-custom">
        <button type="button" className="btn btn-ghost" onClick={onCustom}>
          Or choose your own numbers →
        </button>
      </div>
    </div>
  )
}
