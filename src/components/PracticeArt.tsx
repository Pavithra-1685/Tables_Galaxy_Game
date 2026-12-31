import type { Operation } from '../types'

const NAVY = '#24344D'
const GOLD = '#C9A04B'

/** Minimal cartoon illustrations for the four independent practice categories. */
export function PracticeArt({ op }: { op: Operation }) {
  return (
    <svg className="practice-art" viewBox="0 0 120 90" role="img" aria-hidden="true" focusable="false">
      {op === 'add' && (
        <g>
          <circle cx="38" cy="46" r="20" fill="#F7B7C8" stroke={NAVY} strokeWidth="2.5" />
          <circle cx="82" cy="46" r="20" fill="#8FD3F4" stroke={NAVY} strokeWidth="2.5" />
          <path d="M38 36v20M28 46h20" stroke="#FFFDF8" strokeWidth="4" strokeLinecap="round" />
          <path d="M82 36v20M72 46h20" stroke="#FFFDF8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="14" r="4" fill={GOLD} />
          <circle cx="60" cy="78" r="3" fill={GOLD} />
        </g>
      )}
      {op === 'sub' && (
        <g>
          <rect x="20" y="34" width="22" height="22" rx="6" fill="#F7B7C8" stroke={NAVY} strokeWidth="2.5" />
          <rect x="49" y="34" width="22" height="22" rx="6" fill="#FBC49D" stroke={NAVY} strokeWidth="2.5" />
          <rect x="78" y="34" width="22" height="22" rx="6" fill="none" stroke={GOLD} strokeWidth="2.5" strokeDasharray="4 4" />
          <path d="M84 40l10 10M94 40l-10 10" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {op === 'mul' && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={`a${i}`} transform={`translate(${18 + i * 28} 28)`}>
              <circle cx="0" cy="0" r="10" fill="#C9B6F2" stroke={NAVY} strokeWidth="2" />
              <path d="M-7 -3q7-5 14 0" fill="none" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <g key={`b${i}`} transform={`translate(${18 + i * 28} 62)`}>
              <circle cx="0" cy="0" r="10" fill="#9BE0C4" stroke={NAVY} strokeWidth="2" />
              <path d="M-7 -3q7-5 14 0" fill="none" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
      {op === 'div' && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={18 + i * 22} y="30" width="17" height="17" rx="5"
              fill={i % 2 === 0 ? '#FBC49D' : '#F7B7C8'} stroke={NAVY} strokeWidth="2" />
          ))}
          <circle cx="38" cy="70" r="11" fill="#8FD3F4" stroke={NAVY} strokeWidth="2" />
          <circle cx="82" cy="70" r="11" fill="#9BE0C4" stroke={NAVY} strokeWidth="2" />
          <path d="M60 50v8" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
