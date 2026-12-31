import { Mascot } from './Mascot'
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
      <section className="practice-intro game-world-stage">
        <div>
          <span className="eyebrow">✦ PRACTICE MATHS ✦</span>
          <h2>Choose your training ground</h2>
          <p className="muted">Practice is separate from the planet adventure — it never unlocks levels or changes stars.</p>
          <button type="button" className="btn btn-small game-pill-btn" onClick={onBack}>
            ← Character card
          </button>
        </div>
        <Mascot
          mood="excited"
          message="Pick an exercise to train with me!"
          size="small"
          onTapMessage="Any numbers are welcome!"
        />
      </section>

      <div className="practice-grid">
        {OPERATIONS.map((op) => (
          <section key={op} className={`practice-card practice-${op}`} aria-labelledby={`practice-${op}`}>
            <div className="practice-art-stage">
              <PracticeArt op={op} />
            </div>
            <h3 id={`practice-${op}`}>{OP_LABEL[op]} <span aria-hidden="true">{OP_SYMBOL[op]}</span></h3>
            <p className="muted">{BLURB[op]}</p>
            <button type="button" className="btn btn-primary practice-start-btn" onClick={() => onSelect(op)}>
              Start {OP_LABEL[op]} Practice →
            </button>
          </section>
        ))}
      </div>

      <div className="practice-custom">
        <button type="button" className="btn game-pill-btn" onClick={onCustom}>
          Or choose your own numbers →
        </button>
      </div>
    </div>
  )
}
