import { useId } from 'react'
import type { Operation } from '../types'

const NAVY = '#24344D'

/** Large dimensional math symbols for the four independent practice cards. */
export function PracticeArt({ op }: { op: Operation }) {
  const uid = useId().replace(/[:]/g, '')
  const gradId = `practice-sym-${uid}`

  // Line segments that draw the operation's symbol (+, −, ×, ÷).
  const lines = (
    <>
      {op === 'add' && (
        <>
          <line x1="60" y1="28" x2="60" y2="66" strokeWidth="16" />
          <line x1="34" y1="49" x2="86" y2="49" strokeWidth="16" />
        </>
      )}
      {op === 'sub' && <line x1="34" y1="49" x2="86" y2="49" strokeWidth="16" />}
      {op === 'mul' && (
        <>
          <line x1="34" y1="26" x2="86" y2="64" strokeWidth="16" />
          <line x1="86" y1="26" x2="34" y2="64" strokeWidth="16" />
        </>
      )}
      {op === 'div' && <line x1="60" y1="26" x2="60" y2="64" strokeWidth="16" />}
    </>
  )

  return (
    <svg className="practice-symbol" viewBox="0 0 120 90" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF6D8" />
          <stop offset="55%" stopColor="#F2D38A" />
          <stop offset="100%" stopColor="#C9A04B" />
        </linearGradient>
      </defs>
      {/* Soft ground shadow */}
      <ellipse className="practice-symbol-shadow" cx="60" cy="68" rx="36" ry="8" fill={NAVY} opacity="0.14" />
      {/* Under-stroke for a dimensional, extruded look */}
      <g transform="translate(2 3)" fill="none" stroke={NAVY} strokeWidth="17" strokeLinecap="round" opacity="0.5">
        {lines}
      </g>
      {/* Main symbol */}
      <g className="practice-symbol-main-lines" fill="none" stroke={`url(#${gradId})`} strokeWidth="15" strokeLinecap="round">
        {lines}
        {op === 'div' && (
          <>
            <circle cx="45" cy="45" r="7.5" fill={`url(#${gradId})`} stroke="none" />
            <circle cx="75" cy="45" r="7.5" fill={`url(#${gradId})`} stroke="none" />
          </>
        )}
      </g>
    </svg>
  )
}
