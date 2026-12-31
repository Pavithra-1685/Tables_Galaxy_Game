import { useId } from 'react'
import mascotUrl from '../assets/mascot.png'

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
  const clipId = `practice-mochi-${useId().replace(/[:]/g, '')}`
  return (
    <svg className="menu-btn-art" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clipId}>
          <circle cx="48" cy="50" r="23" />
        </clipPath>
      </defs>
      <circle cx="48" cy="48" r="42" fill="#E8F9F2" opacity="0.18" />
      {/* Mochi portrait emblem */}
      <circle cx="48" cy="50" r="24" fill="#FFFDF8" stroke={NAVY} strokeWidth="3" />
      <image href={mascotUrl} x="24" y="26" width="48" height="48" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
      <circle cx="48" cy="50" r="24" fill="none" stroke={NAVY} strokeWidth="3" />
      <circle cx="48" cy="50" r="30" fill="none" stroke="#C9A04B" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.8" />
      {/* Colourful floating math tokens */}
      <g stroke={NAVY} strokeWidth="2">
        <circle cx="18" cy="62" r="11" fill="#F7B7C8" />
        <circle cx="78" cy="62" r="11" fill="#9BE0C4" />
        <circle cx="24" cy="26" r="10" fill="#C9B6F2" />
        <circle cx="73" cy="26" r="10" fill="#8FD3F4" />
      </g>
      <g stroke={NAVY} strokeWidth="2.4" strokeLinecap="round">
        <path d="M13 62h10M18 57v10" />
        <path d="M73 62h10" />
        <path d="M19 21l10 10M29 21L19 31" />
        <path d="M69 26h8" />
      </g>
    </svg>
  )
}
