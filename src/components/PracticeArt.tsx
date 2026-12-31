import { useId } from 'react'
import type { Operation } from '../types'

const NAVY = '#24344D'

/** Large dimensional math symbols for the four independent practice cards. */
export function PracticeArt({ op }: { op: Operation }) {
  const uid = useId().replace(/[:]/g, '')
  const gradId = `practice-sym-${uid}`
  const shineId = `practice-shine-${uid}`

  // Line segments that draw the operation's symbol (+, -, x, div).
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
      {op === 'div' && <line x1="32" y1="49" x2="88" y2="49" strokeWidth="16" />}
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
        <radialGradient id={shineId} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFFBEA" />
          <stop offset="100%" stopColor="#F2D38A" />
        </radialGradient>
      </defs>
      {/* Soft ground shadow */}
      <ellipse className="practice-symbol-shadow" cx="60" cy="72" rx="36" ry="7" fill={NAVY} opacity="0.14" />
      {/* Under-stroke for a dimensional, extruded look */}
      <g transform="translate(2 3)" fill="none" stroke={NAVY} strokeWidth="17" strokeLinecap="round" opacity="0.45">
        {lines}
      </g>
      {/* Main symbol */}
      <g className="practice-symbol-main-lines" fill="none" stroke={`url(#${gradId})`} strokeWidth="15" strokeLinecap="round">
        {lines}
      </g>
      {op === 'div' && (
        <g className="practice-div-dots">
          <g transform="translate(2 3)">
            <circle cx="60" cy="29" r="8.5" fill={NAVY} opacity="0.45" />
            <circle cx="60" cy="69" r="8.5" fill={NAVY} opacity="0.45" />
          </g>
          <circle cx="60" cy="29" r="8.5" fill={`url(#${shineId})`} stroke={NAVY} strokeWidth="1.5" />
          <circle cx="60" cy="69" r="8.5" fill={`url(#${shineId})`} stroke={NAVY} strokeWidth="1.5" />
          <circle cx="57.5" cy="26.5" r="2.4" fill="#FFFDF8" opacity="0.9" />
          <circle cx="57.5" cy="66.5" r="2.4" fill="#FFFDF8" opacity="0.9" />
        </g>
      )}
    </svg>
  )
}
