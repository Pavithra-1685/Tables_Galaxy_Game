import { useId } from 'react'
import type { MascotMood } from './Mascot'

export type MascotPose =
  | 'welcome'
  | 'happy'
  | 'excited'
  | 'thinking'
  | 'celebrate'
  | 'encourage'
  | 'wave'
  | 'idle'

interface CatArtProps {
  mood: MascotMood
  className?: string
}

const POSE_BY_MOOD: Record<MascotMood, MascotPose> = {
  welcome: 'welcome',
  signup: 'welcome',
  happy: 'happy',
  signin: 'happy',
  success: 'happy',
  excited: 'excited',
  cheer: 'celebrate',
  celebrate: 'celebrate',
  thinking: 'thinking',
  pin: 'thinking',
  loading: 'thinking',
  oops: 'encourage',
  error: 'encourage',
  wave: 'wave',
  idle: 'idle',
  fly: 'excited',
}

const NAVY = '#24344D'
const NAVY_DEEP = '#162238'
const GOLD = '#C9A04B'
const CREAM = '#FFFDF8'

/** Mochi — Tables Galaxy's original 3D-cartoon astronaut companion. */
export function CatArt({ mood, className = '' }: CatArtProps) {
  const uid = useId().replace(/[:]/g, '')
  const id = (name: string) => `mochi-${name}-${uid}`
  const pose = POSE_BY_MOOD[mood] ?? 'idle'

  const closedEyes = pose === 'celebrate' || pose === 'happy'
  const starryEyes = pose === 'excited' || pose === 'welcome'
  const lookingUp = pose === 'thinking'
  const armsUp = pose === 'celebrate' || pose === 'excited'
  const thumbUp = pose === 'encourage'
  const waving = pose === 'wave' || pose === 'welcome'
  const showFlame = pose === 'excited' || pose === 'celebrate'

  return (
    <svg
      className={`cat-art cat-pose-${pose} cat-mood-${mood} ${className}`}
      viewBox="0 0 240 240"
      role="img"
      aria-label={`Mochi the space explorer, ${pose} pose`}
    >
      <defs>
        <radialGradient id={id('fur')} cx="36%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="55%" stopColor="#F9EFE3" />
          <stop offset="100%" stopColor="#E6D2C0" />
        </radialGradient>
        <linearGradient id={id('suit')} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#4B6589" />
          <stop offset="42%" stopColor="#2D4363" />
          <stop offset="100%" stopColor={NAVY_DEEP} />
        </linearGradient>
        <linearGradient id={id('gold')} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor="#FFF1C6" />
          <stop offset="35%" stopColor="#F2D38A" />
          <stop offset="75%" stopColor={GOLD} />
          <stop offset="100%" stopColor="#9D742C" />
        </linearGradient>
        <radialGradient id={id('glass')} cx="32%" cy="22%" r="78%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#DDF2FF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#8FD3F4" stopOpacity="0.28" />
        </radialGradient>
        <radialGradient id={id('eye')} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#7FD8E8" />
          <stop offset="52%" stopColor="#2F90B8" />
          <stop offset="100%" stopColor={NAVY_DEEP} />
        </radialGradient>
        <radialGradient id={id('cheek')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F7A8BD" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F7A8BD" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('flame')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="55%" stopColor="#FBC49D" />
          <stop offset="100%" stopColor="#F7B7C8" stopOpacity="0.2" />
        </linearGradient>
        <filter id={id('soft')} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#0E1930" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse className="cat-shadow" cx="120" cy="220" rx="48" ry="9" fill="#0E1930" opacity="0.22" />

      <g className="cat-figure" filter={`url(#${id('soft')})`}>
        {/* Curling striped tail */}
        <g className="cat-tail">
          <path
            d="M158 176q28 6 34-14 5-18-9-22-11-3-15 8"
            fill="none"
            stroke={NAVY}
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M158 176q28 6 34-14 5-18-9-22-11-3-15 8"
            fill="none"
            stroke={`url(#${id('gold')})`}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="9 11"
          />
          <circle cx="168" cy="148" r="6.5" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2" />
        </g>

        {/* Mini jetpack */}
        <rect x="77" y="132" width="18" height="42" rx="8" fill={`url(#${id('suit')})`} stroke={NAVY_DEEP} strokeWidth="2.5" />
        <rect x="145" y="132" width="18" height="42" rx="8" fill={`url(#${id('suit')})`} stroke={NAVY_DEEP} strokeWidth="2.5" />
        <rect x="79" y="145" width="14" height="5" rx="2.5" fill={`url(#${id('gold')})`} />
        <rect x="147" y="145" width="14" height="5" rx="2.5" fill={`url(#${id('gold')})`} />
        {showFlame && (
          <g className="cat-thrust">
            <path d="M81 174q6 22 10 0z" fill={`url(#${id('flame')})`} />
            <path d="M149 174q6 22 10 0z" fill={`url(#${id('flame')})`} />
          </g>
        )}

        {/* Legs and gold-trimmed boots */}
        <path d="M96 178v18" stroke={NAVY_DEEP} strokeWidth="19" strokeLinecap="round" />
        <path d="M144 178v18" stroke={NAVY_DEEP} strokeWidth="19" strokeLinecap="round" />
        <rect x="82" y="188" width="30" height="21" rx="10" fill={`url(#${id('suit')})`} stroke={NAVY_DEEP} strokeWidth="2.5" />
        <rect x="128" y="188" width="30" height="21" rx="10" fill={`url(#${id('suit')})`} stroke={NAVY_DEEP} strokeWidth="2.5" />
        <path d="M85 202h24M131 202h24" stroke={`url(#${id('gold')})`} strokeWidth="4" strokeLinecap="round" />

        {/* Left arm (viewer's left) */}
        <g className={`cat-arm-left ${armsUp ? 'is-celebrating' : ''}`}>
          {armsUp ? (
            <g transform="rotate(24 88 152)">
              <path d="M90 146q-18-14-20-32" fill="none" stroke={`url(#${id('suit')})`} strokeWidth="17" strokeLinecap="round" />
              <circle cx="69" cy="112" r="10.5" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.5" />
            </g>
          ) : thumbUp ? (
            <g>
              <path d="M90 150q-18 12-16 28" fill="none" stroke={`url(#${id('suit')})`} strokeWidth="16" strokeLinecap="round" />
              <circle cx="73" cy="180" r="10" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.5" />
            </g>
          ) : (
            <g>
              <path d="M90 148q-15 14-13 30" fill="none" stroke={`url(#${id('suit')})`} strokeWidth="16" strokeLinecap="round" />
              <circle cx="76" cy="180" r="10" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.5" />
            </g>
          )}
        </g>

        {/* Right arm (viewer's right) */}
        <g className={`cat-arm-right ${waving ? 'is-waving' : ''} ${armsUp ? 'is-celebrating' : ''}`}>
          {armsUp ? (
            <g transform="rotate(-24 152 152)">
              <path d="M150 146q18-14 20-32" fill="none" stroke={`url(#${id('suit')})`} strokeWidth="17" strokeLinecap="round" />
              <circle cx="171" cy="112" r="10.5" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.5" />
            </g>
          ) : waving ? (
            <g>
              <path d="M150 146q18-8 24-25" fill="none" stroke={`url(#${id('suit')})`} strokeWidth="16" strokeLinecap="round" />
              <circle cx="175" cy="118" r="11" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.5" />
              <path d="M170 112l2-8 4 7M179 110l4-7 2 8" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
            </g>
          ) : thumbUp ? (
            <g>
              <path d="M150 149q18-10 22-24" fill="none" stroke={`url(#${id('suit')})`} strokeWidth="16" strokeLinecap="round" />
              <circle cx="174" cy="122" r="11" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.5" />
              <path d="M174 113v-9" stroke={`url(#${id('fur')})`} strokeWidth="7" strokeLinecap="round" />
              <path d="M174 113v-9" stroke={NAVY} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            </g>
          ) : (
            <g>
              <path d="M150 148q15 14 13 30" fill="none" stroke={`url(#${id('suit')})`} strokeWidth="16" strokeLinecap="round" />
              <circle cx="164" cy="180" r="10" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.5" />
            </g>
          )}
        </g>

        {/* Spacesuit torso */}
        <path
          d="M88 136q32-12 64 0 12 26 4 50-36 12-72 0-8-24 4-50z"
          fill={`url(#${id('suit')})`}
          stroke={NAVY_DEEP}
          strokeWidth="3"
        />
        <path d="M96 143q24-8 48 0" fill="none" stroke="#7C98BC" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        <rect x="88" y="176" width="64" height="9" rx="4.5" fill={`url(#${id('gold')})`} stroke={NAVY_DEEP} strokeWidth="1.8" />
        {/* Chest control panel with star badge */}
        <rect x="102" y="147" width="36" height="23" rx="8" fill={CREAM} stroke={GOLD} strokeWidth="2.5" />
        <path d="M120 151l2.8 5.6 6.2.9-4.5 4.4 1.1 6.1-5.6-2.9-5.6 2.9 1.1-6.1-4.5-4.4 6.2-.9z" fill={`url(#${id('gold')})`} stroke={NAVY} strokeWidth="1.2" />
        <circle cx="108" cy="165" r="2" fill="#9BE0C4" />
        <circle cx="132" cy="165" r="2" fill="#F7B7C8" />

        {/* Helmet outer gold collar and rim */}
        <ellipse cx="120" cy="132" rx="38" ry="10" fill={`url(#${id('gold')})`} stroke={NAVY_DEEP} strokeWidth="2.5" />
        <circle cx="120" cy="84" r="56" fill={`url(#${id('gold')})`} stroke={NAVY_DEEP} strokeWidth="3" />
        <circle cx="120" cy="84" r="49" fill="#DDEFFA" stroke={NAVY} strokeWidth="2.5" />

        {/* Rounded ears inside helmet */}
        <path d="M88 58l-4-18 18 9z" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M152 58l4-18-18 9z" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M89 52l-2-9 9 5z" fill="#F7B7C8" />
        <path d="M151 52l2-9-9 5z" fill="#F7B7C8" />

        {/* Face */}
        <circle cx="120" cy="89" r="40" fill={`url(#${id('fur')})`} stroke={NAVY} strokeWidth="2.2" />
        {/* Forehead star tuft */}
        <path d="M120 52l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill={`url(#${id('gold')})`} />
        {/* Cheeks */}
        <ellipse cx="96" cy="100" rx="11" ry="7" fill={`url(#${id('cheek')})`} />
        <ellipse cx="144" cy="100" rx="11" ry="7" fill={`url(#${id('cheek')})`} />

        {/* Expressive eyes */}
        <g className="cat-eye">
          {closedEyes ? (
            <g fill="none" stroke={NAVY_DEEP} strokeWidth="3.8" strokeLinecap="round">
              <path d="M95 90q9-10 18 0" />
              <path d="M127 90q9-10 18 0" />
            </g>
          ) : (
            <g>
              <ellipse cx="104" cy="88" rx="10.5" ry="12.5" fill={CREAM} stroke={NAVY_DEEP} strokeWidth="2" />
              <ellipse cx="136" cy="88" rx="10.5" ry="12.5" fill={CREAM} stroke={NAVY_DEEP} strokeWidth="2" />
              <ellipse
                className={lookingUp ? 'cat-pupil cat-pupil-up' : 'cat-pupil'}
                cx={lookingUp ? 107 : 104}
                cy={lookingUp ? 84 : 89}
                rx="7.4"
                ry="9.4"
                fill={`url(#${id('eye')})`}
              />
              <ellipse
                className={lookingUp ? 'cat-pupil cat-pupil-up' : 'cat-pupil'}
                cx={lookingUp ? 139 : 136}
                cy={lookingUp ? 84 : 89}
                rx="7.4"
                ry="9.4"
                fill={`url(#${id('eye')})`}
              />
              {starryEyes ? (
                <g fill="#FFFDF8">
                  <path d="M104 82l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" />
                  <path d="M136 82l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" />
                </g>
              ) : (
                <g fill="#FFFDF8">
                  <circle cx="101" cy="85" r="3" />
                  <circle cx="133" cy="85" r="3" />
                  <circle cx="107" cy="93" r="1.4" opacity="0.85" />
                  <circle cx="139" cy="93" r="1.4" opacity="0.85" />
                </g>
              )}
            </g>
          )}
        </g>

        {/* Brows */}
        <g fill="none" stroke={NAVY} strokeWidth="2.4" strokeLinecap="round">
          <path d={lookingUp ? 'M96 71q8-5 15-2' : 'M96 72q8-4 15 0'} />
          <path d={lookingUp ? 'M129 69q8-3 15 2' : 'M129 72q8-4 15 0'} />
        </g>

        {/* Nose and mouth */}
        <path d="M116 101l4 3.5 4-3.5z" fill="#E88FAE" stroke={NAVY} strokeWidth="1.4" strokeLinejoin="round" />
        {lookingUp ? (
          <ellipse cx="120" cy="112" rx="4" ry="4.5" fill="#C46D89" stroke={NAVY} strokeWidth="1.8" />
        ) : armsUp || pose === 'happy' ? (
          <g>
            <path d="M108 109q12 14 24 0z" fill="#C46D89" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
            <path d="M114 116q6 4 12 0" fill="#F7B7C8" />
          </g>
        ) : (
          <g fill="none" stroke={NAVY} strokeWidth="2.4" strokeLinecap="round">
            <path d="M111 110q9 8 18 0" />
          </g>
        )}
        {/* Whiskers */}
        <g stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" opacity="0.6">
          <path d="M84 99l-9-2M84 106l-9 3M156 99l9-2M156 106l9 3" />
        </g>

        {/* Helmet glass glare */}
        <path d="M84 66q14-30 48-30" fill="none" stroke="#FFFDF8" strokeWidth="7" strokeLinecap="round" opacity="0.72" />
        <circle cx="88" cy="74" r="4" fill="#FFFDF8" opacity="0.85" />
        <circle cx="120" cy="84" r="49" fill={`url(#${id('glass')})`} />
        {/* Helmet side clasps */}
        <circle cx="66" cy="86" r="6" fill={`url(#${id('gold')})`} stroke={NAVY_DEEP} strokeWidth="2" />
        <circle cx="174" cy="86" r="6" fill={`url(#${id('gold')})`} stroke={NAVY_DEEP} strokeWidth="2" />
      </g>

      {/* Pose accents */}
      <svg className="cat-art-fx" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
        {(pose === 'welcome' || pose === 'happy' || pose === 'wave') && (
          <g>
            <path className="cat-sparkle" fill={GOLD} d="M26 40l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" />
            <path className="cat-sparkle cat-sparkle-b" fill="#FFFDF8" d="M214 48l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" />
          </g>
        )}
        {pose === 'excited' && (
          <g>
            <path className="cat-sparkle" fill={GOLD} d="M24 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
            <path className="cat-sparkle cat-sparkle-b" fill={GOLD} d="M216 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
            <path className="cat-sparkle cat-sparkle-c" fill="#F7B7C8" d="M120 6l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
          </g>
        )}
        {pose === 'celebrate' && (
          <g>
            <path className="cat-sparkle" fill={GOLD} d="M24 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
            <path className="cat-sparkle cat-sparkle-b" fill={GOLD} d="M216 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
            <path className="cat-sparkle cat-sparkle-c" fill="#F7B7C8" d="M32 190l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
            <path className="cat-sparkle" fill="#9BE0C4" d="M208 190l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
            <circle className="cat-sparkle cat-sparkle-b" cx="120" cy="10" r="4" fill="#8FD3F4" />
          </g>
        )}
        {pose === 'thinking' && (
          <g className="cat-thought">
            <circle cx="206" cy="42" r="19" fill={CREAM} stroke={GOLD} strokeWidth="3" />
            <circle cx="191" cy="63" r="5" fill={CREAM} stroke={GOLD} strokeWidth="2.5" />
            <text x="206" y="50" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="23" fontWeight="600" fill={NAVY}>?</text>
          </g>
        )}
        {pose === 'encourage' && (
          <g>
            <path className="cat-sparkle" fill="#F7B7C8" d="M204 36c8-10 20-2 12 9l-12 13-12-13c-8-11 4-19 12-9z" />
            <path className="cat-sparkle cat-sparkle-b" fill={GOLD} d="M26 46l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" />
          </g>
        )}
        {waving && (
          <g className="cat-wave-lines" fill="none" stroke={GOLD} strokeWidth="3" strokeLinecap="round">
            <path d="M194 104q7 8 2 18" />
            <path d="M203 98q10 12 3 26" opacity="0.7" />
          </g>
        )}
      </svg>
    </svg>
  )
}
