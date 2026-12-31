import type { MascotMood } from './Mascot'

interface OwlArtProps {
  mood: MascotMood
}

/**
 * Hand-drawn vector mascot "Pip" the astronaut owl, using only the
 * requested palette. Individual parts are animated with CSS classes.
 */
export function OwlArt({ mood }: OwlArtProps) {
  const isHappy = mood === 'happy' || mood === 'cheer' || mood === 'success'
  const isOops = mood === 'oops' || mood === 'error'
  const isThinking = mood === 'thinking' || mood === 'pin' || mood === 'loading'
  const isWaving = mood === 'welcome' || mood === 'signin' || mood === 'signup'
  const isBright = mood === 'welcome' || mood === 'signup' || mood === 'success'
  const isPin = mood === 'pin'
  const isLoading = mood === 'loading'

  return (
    <svg
      className={`owl-art owl-mood-${mood}`}
      viewBox="0 0 220 220"
      role="img"
      aria-label={
        isHappy
          ? 'Pip cheering happily'
          : isOops
            ? 'Pip looking encouraging'
            : isLoading
              ? 'Pip getting the spaceship ready'
              : 'Pip the astronaut owl'
      }
    >
      {/* Orbit sparkles */}
      <g className="owl-sparkles" fill="#c39943">
        {isBright ? (
          <>
            <path className="spark-a" d="M30 46l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" />
            <path className="spark-b" d="M188 38l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
            <path className="spark-c" d="M186 132l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          </>
        ) : (
          <>
            <path className="spark-a" d="M32 48l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
            <path className="spark-b" d="M186 60l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
          </>
        )}
      </g>

      {/* Feet */}
      <g fill="#c39943" stroke="#1f304b" strokeWidth="4" strokeLinejoin="round">
        <path d="M84 178q-10 10-2 14t16-4z" />
        <path d="M136 178q10 10 2 14t-16-4z" />
      </g>

      {/* Left wing */}
      <g className={`owl-wing owl-wing-left ${isHappy ? 'wing-up' : ''}`}>
        <path
          d={isHappy ? 'M62 118q-32-34-20-48 14-10 30 20z' : 'M62 118q-30-8-26 16 4 18 26 10z'}
          fill="#e8e2d8"
          stroke="#1f304b"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      </g>

      {/* Right wing */}
      <g
        className={`owl-wing owl-wing-right ${isHappy ? 'wing-up' : ''} ${isWaving ? 'wing-wave' : ''} ${isThinking ? 'wing-think' : ''}`}
      >
        <path
          d={isHappy ? 'M158 118q32-34 20-48-14-10-30 20z' : 'M158 118q30-8 26 16-4 18-26 10z'}
          fill="#e8e2d8"
          stroke="#1f304b"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      </g>

      {/* Body */}
      <ellipse cx="110" cy="124" rx="50" ry="56" fill="#e8e2d8" stroke="#1f304b" strokeWidth="4.5" />
      <path d="M78 126q32 34 64 0-6 42-32 42t-32-42z" fill="#c39943" opacity="0.35" />
      <path d="M96 146l14 10 14-10" fill="none" stroke="#c39943" strokeWidth="3" strokeLinecap="round" />

      {/* Gold space scarf */}
      <path
        d="M72 88q38 18 76 0l-4 16q-34 16-68 0z"
        fill="#c39943"
        stroke="#1f304b"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M146 96l18 26-14 4-12-22z" fill="#c39943" stroke="#1f304b" strokeWidth="4" strokeLinejoin="round" />

      {/* Owl ear tufts */}
      <path d="M70 66l-8-20 22 10z" fill="#e8e2d8" stroke="#1f304b" strokeWidth="4" strokeLinejoin="round" />
      <path d="M150 66l8-20-22 10z" fill="#e8e2d8" stroke="#1f304b" strokeWidth="4" strokeLinejoin="round" />

      {/* Head / helmet */}
      <circle cx="110" cy="74" r="48" fill="#e8e2d8" stroke="#1f304b" strokeWidth="4.5" />
      <circle cx="110" cy="74" r="55" fill="none" stroke="#c39943" strokeWidth="5" strokeDasharray="4 0" opacity="0.85" />
      <path d="M76 42q16-14 34-14" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />

      {/* Eyes */}
      {isHappy ? (
        <g fill="none" stroke="#1f304b" strokeWidth="5" strokeLinecap="round">
          <path d="M82 74q10-13 20 0" />
          <path d="M118 74q10-13 20 0" />
        </g>
      ) : (
        <g className="owl-eyes">
          <g className="owl-eye">
            <circle cx="92" cy="74" r="13" fill="#1f304b" />
            <circle cx="96" cy={isPin ? '73' : '69'} r="4" fill="#ffffff" />
            {isBright && <circle cx="88" cy="80" r="2" fill="#ffffff" opacity="0.85" />}
            {isOops && <path d="M78 56l22-5" stroke="#1f304b" strokeWidth="4" strokeLinecap="round" />}
          </g>
          <g className="owl-eye">
            <circle cx="128" cy="74" r="13" fill="#1f304b" />
            <circle cx={isThinking ? '134' : '132'} cy={isPin ? '73' : isThinking ? '68' : '69'} r="4" fill="#ffffff" />
            {isBright && <circle cx="124" cy="80" r="2" fill="#ffffff" opacity="0.85" />}
            {isOops && <path d="M120 51l22 5" stroke="#1f304b" strokeWidth="4" strokeLinecap="round" />}
          </g>
        </g>
      )}

      {/* Beak / mouth */}
      {isHappy ? (
        <path d="M101 88q9 14 18 0z" fill="#c39943" stroke="#1f304b" strokeWidth="3.5" strokeLinejoin="round" />
      ) : isOops ? (
        <ellipse cx="110" cy="93" rx="5" ry="6" fill="#c39943" stroke="#1f304b" strokeWidth="3" />
      ) : isThinking ? (
        <path d="M103 89q7 5 14 0" fill="none" stroke="#1f304b" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M102 87l8 8 8-8z" fill="#c39943" stroke="#1f304b" strokeWidth="3.5" strokeLinejoin="round" />
      )}

      {/* Cheeks */}
      <circle cx="74" cy="88" r="6" fill="#c39943" opacity="0.45" />
      <circle cx="146" cy="88" r="6" fill="#c39943" opacity="0.45" />

      {/* Props */}
      {mood === 'thinking' && (
        <text x="164" y="48" fontSize="34" fontWeight="900" fill="#c39943" className="owl-question">?</text>
      )}
      {isPin && (
        <path className="owl-question" d="M178 28l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#c39943" stroke="#1f304b" strokeWidth="2" />
      )}
      {isLoading && (
        <g className="owl-loader">
          <circle cx="110" cy="14" r="7" fill="none" stroke="#c39943" strokeWidth="3" strokeDasharray="28 16" />
          <circle cx="110" cy="14" r="3" fill="#c39943" />
        </g>
      )}
      {isHappy && (
        <path className="owl-star" d="M110 14l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z" fill="#c39943" stroke="#1f304b" strokeWidth="2.5" />
      )}
    </svg>
  )
}
