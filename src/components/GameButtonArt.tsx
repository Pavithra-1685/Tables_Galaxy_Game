import { useId } from 'react'

const NAVY = '#24344D'

/** Illustrated game-world emblems for the three main-menu actions. */
export function RocketArt() {
  return (
    <svg className="menu-btn-art" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="rocket-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="100%" stopColor="#D7E4F2" />
        </linearGradient>
        <linearGradient id="rocket-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6DD9E" />
          <stop offset="100%" stopColor="#C9A04B" />
        </linearGradient>
        <linearGradient id="rocket-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="60%" stopColor="#FBC49D" />
          <stop offset="100%" stopColor="#E88FAE" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="42" fill="#FFF8E4" opacity="0.22" />
      <path className="rocket-flame-art" d="M40 70q8 22 8 22t8-22q-8 6-16 0z" fill="url(#rocket-flame)" />
      <g transform="rotate(35 48 48)">
        <path d="M48 12q18 18 15 45l-15 11-15-11q-3-27 15-45z" fill="url(#rocket-body)" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
        <path d="M33 54l-12 15 14-4M63 54l12 15-14-4" fill="url(#rocket-gold)" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="48" cy="42" r="9" fill="#8FD3F4" stroke={NAVY} strokeWidth="2.5" />
        <circle cx="45" cy="39" r="2.6" fill="#FFFDF8" opacity="0.9" />
        <path d="M48 62v8" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <path className="art-twinkle" d="M18 26l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#F6DD9E" />
      <path className="art-twinkle art-twinkle-1" d="M79 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFFDF8" />
    </svg>
  )
}

export function PlanetMapArt() {
  return (
    <svg className="menu-btn-art" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="map-orb" cx="32%" cy="26%" r="75%">
          <stop offset="0%" stopColor="#E8F9FD" />
          <stop offset="55%" stopColor="#8FD3F4" />
          <stop offset="100%" stopColor="#4A93BC" />
        </radialGradient>
        <linearGradient id="map-ring" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F6DD9E" />
          <stop offset="50%" stopColor="#FFF6DE" />
          <stop offset="100%" stopColor="#C9A04B" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="42" fill="#BCE7F8" opacity="0.16" />
      <ellipse cx="48" cy="50" rx="40" ry="13" fill="none" stroke="url(#map-ring)" strokeWidth="5" transform="rotate(-20 48 50)" />
      <circle cx="48" cy="48" r="27" fill="url(#map-orb)" stroke={NAVY} strokeWidth="2.8" />
      <path d="M30 47q10-12 22-6t15 2" fill="none" stroke="#FFFDF8" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M36 38q10 6 22 2" fill="none" stroke="#F6DD9E" strokeWidth="2.5" strokeDasharray="4 5" strokeLinecap="round" />
      <circle cx="37" cy="39" r="4.5" fill="#F6DD9E" stroke={NAVY} strokeWidth="2" />
      <circle cx="58" cy="40" r="4" fill="#FFFDF8" stroke={NAVY} strokeWidth="2" />
      <circle cx="64" cy="59" r="4.5" fill="#F7B7C8" stroke={NAVY} strokeWidth="2" />
      <ellipse cx="48" cy="50" rx="40" ry="13" fill="none" stroke="url(#map-ring)" strokeWidth="5" transform="rotate(-20 48 50)" strokeDasharray="105 220" strokeDashoffset="-35" />
      <path d="M20 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFFDF8" />
    </svg>
  )
}

export function PracticeMathArt() {
  const uid = useId().replace(/[:]/g, '')
  const id = (name: string) => `math-${name}-${uid}`
  const plus = 'M39 23h18q4 0 4 4v12q0 4 4 4h8q4 0 4 4v2q0 4-4 4h-8q-4 0-4 4v12q0 4-4 4H39q-4 0-4-4V57q0-4-4-4h-8q-4 0-4-4v-2q0-4 4-4h8q4 0 4-4V27q0-4 4-4z'

  return (
    <svg className="menu-btn-art" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id('plus')} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#FFF4CE" />
          <stop offset="48%" stopColor="#F3D084" />
          <stop offset="100%" stopColor="#C9A04B" />
        </linearGradient>
        <linearGradient id={id('shine')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFFDF8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="42" fill="#E8F9F2" opacity="0.18" />
      <circle cx="48" cy="48" r="32" fill="none" stroke="#C9A04B" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.85" />

      {/* Floating operation tokens: −, ×, ÷, = */}
      <g stroke={NAVY} strokeWidth="2">
        <circle cx="16" cy="61" r="10.5" fill="#F7B7C8" />
        <circle cx="80" cy="61" r="10.5" fill="#9BE0C4" />
        <circle cx="22" cy="24" r="9.5" fill="#C9B6F2" />
        <circle cx="74" cy="24" r="9.5" fill="#8FD3F4" />
      </g>
      <g stroke={NAVY} strokeWidth="2.4" strokeLinecap="round">
        <path d="M11 61h10" />
        <path d="M17 19l10 10M27 19L17 29" />
        <path d="M75 56v10M70 61h10" />
        <path d="M70 21h8M70 27h8" />
      </g>

      {/* Dimensional golden plus — the hero maths symbol */}
      <path d={plus} transform="translate(0 4)" fill="#9A7122" stroke={NAVY} strokeWidth="2.8" strokeLinejoin="round" />
      <path d={plus} fill={`url(#${id('plus')})`} stroke={NAVY} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M41 28h14M28 46v4" fill="none" stroke={`url(#${id('shine')})`} strokeWidth="3.4" strokeLinecap="round" />

      {/* Twinkling star accents */}
      <path className="art-twinkle" fill="#FFFDF8" d="M48 5l1.5 3.5L53 10l-3.5 1.5L48 15l-1.5-3.5L43 10l3.5-1.5z" />
      <path className="art-twinkle art-twinkle-1" fill="#F6DD9E" d="M91 42l1.2 2.8L95 46l-2.8 1.2L91 50l-1.2-2.8L87 46l2.8-1.2z" />
    </svg>
  )
}
