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
    if (isSingle) {
      onSelect([table])
      return
    }
    if (selected.includes(table)) {
      // Always keep at least one table selected.
      if (selected.length > 1) onSelect(selected.filter((t) => t !== table))
    } else {
      onSelect([...selected, table].sort((a, b) => a - b))
    }
  }

  return (
    <section className="card table-picker" aria-labelledby="table-picker-title">
      <div className="section-head">
        <div>
          <h2 id="table-picker-title">Pick your tables</h2>
          <p className="muted">
            {isSingle
              ? 'Choose one table to explore.'
              : 'Tap one or more tables to practise.'}
          </p>
        </div>
        {!isSingle && (
          <div className="picker-actions">
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => onSelect([...TABLES])}
            >
              Select all
            </button>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => onSelect([selected[0] ?? 2])}
            >
              Just one
            </button>
          </div>
        )}
      </div>

      <div className="table-grid" role="group" aria-label="Multiplication tables 2 to 12">
        {TABLES.map((table) => {
          const stat = progress.tables[table]
          const stars = stat?.stars ?? 0
          const isSelected = selected.includes(table)
          return (
            <button
              key={table}
              type="button"
              className={`table-tile ${isSelected ? 'is-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => toggle(table)}
            >
              <span className="table-tile-label">{table}×</span>
              <span className="table-tile-stars" aria-label={`${stars} out of 3 stars`}>
                {'★'.repeat(stars)}
                {'☆'.repeat(3 - stars)}
              </span>
              {stat && stat.bestScore > 0 && (
                <span className="table-tile-score">Best {stat.bestScore}%</span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
