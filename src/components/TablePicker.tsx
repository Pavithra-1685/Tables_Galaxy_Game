import type { CSSProperties } from 'react'
import { playSound } from '../lib/sound'
import { TABLES } from '../types'
import type { Mode, Progress } from '../types'

interface TablePickerProps {
  mode: Mode
  selected: number[]
  onSelect: (tables: number[]) => void
  progress: Progress
}

export function TablePicker({ mode, selected, onSelect, progress }: TablePickerProps) {
  const isSingle = mode === 'learn'

  function toggle(table: number) {
    playSound('tap')
    if (isSingle) {
      onSelect([table])
      return
    }
    if (selected.includes(table)) {
      if (selected.length > 1) onSelect(selected.filter((t) => t !== table))
    } else {
      onSelect([...selected, table].sort((a, b) => a - b))
    }
  }

  return (
    <section className="card planet-section" aria-labelledby="planet-picker-title">
      <div className="section-head">
        <div>
          <span className="eyebrow">Star map</span>
          <h2 id="planet-picker-title">Pick a planet</h2>
          <p className="muted">
            {isSingle
              ? 'Choose one planet to explore with Pip.'
              : 'Tap one or more planets for your mission.'}
          </p>
        </div>
        {!isSingle && (
          <div className="picker-actions">
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => {
                playSound('tap')
                onSelect([...TABLES])
              }}
            >
              All planets
            </button>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => {
                playSound('tap')
                onSelect([selected[0] ?? 2])
              }}
            >
              Just one
            </button>
          </div>
        )}
      </div>

      <div className="planet-grid" role="group" aria-label="Multiplication planets 2 to 12">
        {TABLES.map((table, i) => {
          const stat = progress.tables[table]
          const stars = stat?.stars ?? 0
          const isSelected = selected.includes(table)
          const mastered = stars === 3
          return (
            <button
              key={table}
              type="button"
              className={`planet-tile ${isSelected ? 'is-selected' : ''} ${mastered ? 'is-mastered' : ''}`}
              style={{ '--planet-delay': `${i * 90}ms` } as CSSProperties}
              aria-pressed={isSelected}
              onClick={() => toggle(table)}
            >
              <span className="planet-orbit" aria-hidden="true" />
              <span className="planet-sphere">
                <span className="planet-number">{table}×</span>
              </span>
              <span className="planet-stars" aria-label={`${stars} out of 3 stars`}>
                {'★'.repeat(stars)}
                {'☆'.repeat(3 - stars)}
              </span>
              {mastered && <span className="planet-crown" aria-label="Mastered">♛</span>}
            </button>
          )
        })}
      </div>
    </section>
  )
}
