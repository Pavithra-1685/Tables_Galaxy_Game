import type { MascotMood } from './Mascot'

interface CatArtProps {
  mood: MascotMood
}

const NAVY = '#24344D'
const GOLD = '#C9A04B'
const PINK = '#F7B7C8'
const CREAM = '#FFFDF8'

/** Minimal cartoon space-cat mascot "Mochi", drawn with clean shapes. */
export function CatArt({ mood }: CatArtProps) {
  const isHappy = mood === 'happy' || mood === 'cheer' || mood === 'success' || mood === 'welcome' || mood === 'signup'
  const isOops = mood === 'oops' || mood === 'error'
  const isThinking = mood === 'thinking' || mood === 'pin' || mood === 'loading'

  return (
    <svg
      className={`cat-art cat-mood-${mood}`}
      viewBox="0 0 200 200"
      role="img"
      aria-label={
        isHappy
          ? 'Mochi the space cat smiling'
          : isOops
            ? 'Mochi the space cat looking encouraging'
            : 'Mochi the space cat'
      }
    >
      {/* Tail */}
      <path d="M136 160q26 6 24-22" fill="none" stroke={NAVY} strokeWidth="12" strokeLinecap="round" />
      <path d="M136 160q26 6 24-22" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />

      {/* Body */}
      <path
        d="M62 168q0-42 38-42t38 42z"
        fill={CREAM}
        stroke={NAVY}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <ellipse cx="80" cy="168" rx="11" ry="6.5" fill={CREAM} stroke={NAVY} strokeWidth="3.5" />
      <ellipse cx="120" cy="168" rx="11" ry="6.5" fill={CREAM} stroke={NAVY} strokeWidth="3.5" />

      {/* Collar */}
      <path d="M78 129q22 10 44 0" fill="none" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="138" r="4.5" fill={GOLD} stroke={NAVY} strokeWidth="2" />

      {/* Ears */}
      <path d="M66 76l-4-28 27 15z" fill={CREAM} stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
      <path d="M134 76l4-28-27 15z" fill={CREAM} stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
      <path d="M68 68l-2-13 13 8z" fill={PINK} />
      <path d="M132 68l2-13-13 8z" fill={PINK} />

      {/* Head */}
      <circle cx="100" cy="86" r="44" fill={CREAM} stroke={NAVY} strokeWidth="4" />

      {/* Simple space helmet ring */}
      <circle className="cat-ring" cx="100" cy="86" r="53" fill="none" stroke={GOLD} strokeWidth="3" />
      <path d="M67 57q11-11 25-12" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />

      {/* Whiskers */}
      <g stroke={NAVY} strokeWidth="2" strokeLinecap="round" opacity="0.55">
        <path d="M62 93l-11-3M62 100l-11 2" />
        <path d="M138 93l11-3M138 100l11 2" />
      </g>

      {/* Eyes */}
      {isHappy ? (
        <g fill="none" stroke={NAVY} strokeWidth="3.8" strokeLinecap="round">
          <path d="M77 85q8-9 16 0" />
          <path d="M107 85q8-9 16 0" />
        </g>
      ) : (
        <g>
          <circle className="cat-eye" cx={isThinking ? 86 : 84} cy={isThinking ? 80 : 84} r="5" fill={NAVY} />
          <circle className="cat-eye" cx={isThinking ? 118 : 116} cy={isThinking ? 80 : 84} r="5" fill={NAVY} />
          <circle cx={isThinking ? 88 : 86} cy={isThinking ? 78 : 82} r="1.6" fill="#FFFFFF" />
          <circle cx={isThinking ? 120 : 118} cy={isThinking ? 78 : 82} r="1.6" fill="#FFFFFF" />
          {isOops && (
            <g stroke={NAVY} strokeWidth="2.5" strokeLinecap="round">
              <path d="M76 71q7-4 14-1" />
              <path d="M110 70q7-3 14 1" />
            </g>
          )}
        </g>
      )}

      {/* Nose & mouth */}
      <path d="M96 94h8l-4 4z" fill={PINK} stroke={NAVY} strokeWidth="1.6" strokeLinejoin="round" />
      {isHappy ? (
        <path
          d="M100 98q-6 7-11 2M100 98q6 7 11 2"
          fill="none"
          stroke={NAVY}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : isOops ? (
        <ellipse cx="100" cy="104" rx="3.5" ry="4.5" fill={NAVY} />
      ) : (
        <path d="M94 103q6 4 12 0" fill="none" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
      )}

      {/* Cheeks */}
      <circle cx="72" cy="97" r="5" fill={PINK} opacity="0.7" />
      <circle cx="128" cy="97" r="5" fill={PINK} opacity="0.7" />
    </svg>
  )
}
