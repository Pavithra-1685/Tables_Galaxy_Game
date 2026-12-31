import mascotUrl from '../assets/mascot.png'
import type { MascotMood } from './Mascot'

interface CatArtProps {
  mood: MascotMood
  className?: string
}

type Pose = 'idle' | 'happy' | 'excited' | 'thinking' | 'oops' | 'wave' | 'fly' | 'celebrate'

const POSE_BY_MOOD: Record<MascotMood, Pose> = {
  idle: 'idle',
  signin: 'idle',
  thinking: 'thinking',
  pin: 'thinking',
  loading: 'thinking',
  happy: 'happy',
  welcome: 'happy',
  signup: 'happy',
  excited: 'excited',
  cheer: 'celebrate',
  celebrate: 'celebrate',
  success: 'celebrate',
  oops: 'oops',
  error: 'oops',
  wave: 'wave',
  fly: 'fly',
}

const GOLD = '#C9A04B'
const NAVY = '#24344D'

function Star({ x, y, s, cls = 'cat-sparkle' }: { x: number; y: number; s: number; cls?: string }) {
  return (
    <path
      className={cls}
      fill={GOLD}
      d={`M${x} ${y - s}l${s * 0.28} ${s * 0.7} ${s * 0.72} ${s * 0.28}-${s * 0.72} ${s * 0.28}-${s * 0.28} ${s * 0.7}-${s * 0.28}-${s * 0.7}-${s * 0.72}-${s * 0.28} ${s * 0.72}-${s * 0.28}z`}
    />
  )
}

/**
 * Mochi — Tables Galaxy's space companion.
 * One consistent illustrated character portrait with eight expressive pose overlays.
 */
export function CatArt({ mood, className = '' }: CatArtProps) {
  const pose = POSE_BY_MOOD[mood] ?? 'idle'

  return (
    <span
      className={`cat-art cat-pose-${pose} cat-mood-${mood} ${className}`}
      role="img"
      aria-label={`Mochi, ${pose} pose`}
    >
      <span className="cat-art-portrait">
        <img className="cat-art-image" src={mascotUrl} alt="" draggable={false} />
      </span>
      <svg className="cat-art-fx" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
        {(pose === 'happy' || pose === 'excited' || pose === 'wave') && (
          <g>
            <Star x={26} y={38} s={9} />
            <Star x={214} y={52} s={7} cls="cat-sparkle cat-sparkle-b" />
            <Star x={198} y={208} s={6} cls="cat-sparkle cat-sparkle-c" />
          </g>
        )}
        {pose === 'thinking' && (
          <g className="cat-thought">
            <circle cx="204" cy="44" r="20" fill="#FFFDF8" stroke={GOLD} strokeWidth="3" />
            <circle cx="188" cy="66" r="5" fill="#FFFDF8" stroke={GOLD} strokeWidth="2.5" />
            <text x="204" y="53" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="25" fontWeight="600" fill={NAVY}>?</text>
          </g>
        )}
        {pose === 'oops' && (
          <g className="cat-sweat">
            <path d="M206 34q11 16 0 22-11-6 0-22z" fill="#8FD3F4" stroke={NAVY} strokeWidth="2" />
            <path d="M24 54l-10 8M34 38l-12 2" stroke={GOLD} strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}
        {pose === 'fly' && (
          <g className="cat-thrust">
            <path d="M110 232q10-26 20 0" fill="none" stroke="#FBC49D" strokeWidth="6" strokeLinecap="round" />
            <path d="M96 224q14-18 28 0" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
            <path d="M16 120h-12M20 146h-10M224 120h12M220 146h10" stroke="#FFFDF8" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          </g>
        )}
        {pose === 'celebrate' && (
          <g>
            <Star x={24} y={34} s={11} />
            <Star x={216} y={42} s={10} cls="cat-sparkle cat-sparkle-b" />
            <Star x={210} y={198} s={8} cls="cat-sparkle cat-sparkle-c" />
            <Star x={32} y={204} s={8} cls="cat-sparkle cat-sparkle-b" />
            <circle cx="64" cy="14" r="5" fill="#F7B7C8" className="cat-sparkle" />
            <circle cx="184" cy="18" r="4.5" fill="#9BE0C4" className="cat-sparkle cat-sparkle-c" />
            <circle cx="14" cy="112" r="4" fill="#8FD3F4" className="cat-sparkle cat-sparkle-b" />
            <circle cx="228" cy="118" r="4" fill="#C9B6F2" className="cat-sparkle" />
          </g>
        )}
      </svg>
    </span>
  )
}
