const NAVY = '#24344D'

function Stars({ points }: { points: Array<[number, number, number]> }) {
  return (
    <g fill="#C9A04B" opacity="0.85">
      {points.map(([x, y, s], i) => (
        <path
          key={i}
          className={`art-twinkle art-twinkle-${i % 3}`}
          d={`M${x} ${y - s}l${s * 0.28} ${s * 0.7} ${s * 0.72} ${s * 0.28}-${s * 0.72} ${s * 0.28}-${s * 0.28} ${s * 0.7}-${s * 0.28}-${s * 0.7}-${s * 0.72}-${s * 0.28} ${s * 0.72}-${s * 0.28}z`}
        />
      ))}
    </g>
  )
}

function CandyWorld() {
  return (
    <>
      <circle cx="126" cy="86" r="54" fill="#F7B7C8" stroke={NAVY} strokeWidth="3" />
      <path d="M78 64q48-22 96 4" fill="none" stroke="#FFF1F5" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
      <path d="M76 106q50 22 98-4" fill="none" stroke="#F8D6A3" strokeWidth="9" strokeLinecap="round" opacity="0.9" />
      <circle cx="106" cy="76" r="5" fill="#FFF1F5" /><circle cx="148" cy="98" r="4" fill="#9BE0C4" />
      <circle cx="132" cy="62" r="3.5" fill="#8FD3F4" /><circle cx="94" cy="100" r="3.5" fill="#C9B6F2" />
      {/* Lollipops */}
      <path d="M40 134v-34" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="92" r="17" fill="#FFF1F5" stroke={NAVY} strokeWidth="3" />
      <path d="M40 92m-10 0a10 10 0 1 1 20 0a10 10 0 1 1-20 0" fill="none" stroke="#E88FAE" strokeWidth="4" strokeDasharray="6 4" />
      <path d="M196 138v-28" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <circle cx="196" cy="100" r="14" fill="#9BE0C4" stroke={NAVY} strokeWidth="3" />
      <path d="M188 100h16M196 92v16" stroke="#FFF1F5" strokeWidth="3" />
      <Stars points={[[30, 40, 5], [208, 42, 6], [178, 28, 4]]} />
    </>
  )
}

function FizzyReef() {
  return (
    <>
      <circle cx="120" cy="82" r="52" fill="#8FD3F4" stroke={NAVY} strokeWidth="3" />
      <path d="M74 74q46-18 92 2" fill="none" stroke="#EDF9FD" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
      <path d="M80 105q40 16 84-2" fill="none" stroke="#9BE0C4" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
      {/* Bubbles */}
      <circle cx="108" cy="64" r="7" fill="#EDF9FD" stroke={NAVY} strokeWidth="2" />
      <circle cx="142" cy="96" r="5" fill="#EDF9FD" stroke={NAVY} strokeWidth="2" />
      <circle cx="126" cy="112" r="4" fill="#EDF9FD" stroke={NAVY} strokeWidth="2" />
      {/* Coral & seaweed */}
      <path d="M28 140q8-26 16 0M44 140q-2-34 10-16M52 140q10-22 14 0" fill="none" stroke="#F7B7C8" strokeWidth="5" strokeLinecap="round" />
      <path d="M182 140q6-34 16 0M198 140q14-18 16 0" fill="none" stroke="#9BE0C4" strokeWidth="5" strokeLinecap="round" />
      {/* Cute fish */}
      <path d="M188 62q12-9 22 0-10 9-22 0zM210 62l8-6v12z" fill="#FBC49D" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="195" cy="60" r="1.8" fill={NAVY} />
      <circle cx="52" cy="54" r="5" fill="#EDF9FD" stroke={NAVY} strokeWidth="2" />
      <circle cx="64" cy="40" r="3.5" fill="#EDF9FD" stroke={NAVY} strokeWidth="2" />
      <Stars points={[[210, 30, 5], [34, 28, 4]]} />
    </>
  )
}

function MultiplicationMountains() {
  return (
    <>
      <circle cx="122" cy="72" r="46" fill="#C9B6F2" stroke={NAVY} strokeWidth="3" />
      <path d="M92 60q30-18 60 2" fill="none" stroke="#F2EEFC" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
      {/* Snowy peaks */}
      <path d="M26 142l42-64 36 64z" fill="#9DC7EB" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M55 95l13-17 13 17-7-4-6 5-6-5z" fill="#FFF1F5" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
      <path d="M120 142l46-74 48 74z" fill="#A87CCF" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M152 90l14-22 15 22-8-5-7 6-7-6z" fill="#FFF1F5" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
      {/* Pine trees */}
      <path d="M96 142l8-24 8 24zM194 142l7-20 7 20z" fill="#64B98E" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      {/* Cloud */}
      <path d="M32 48q10-14 22-6 12-10 20 4 8 0 6 8H30q-6-4 2-6z" fill="#FFF1F5" stroke={NAVY} strokeWidth="2.5" />
      <Stars points={[[208, 36, 5], [178, 22, 4]]} />
    </>
  )
}

function DivisionDesert() {
  return (
    <>
      <circle cx="122" cy="72" r="42" fill="#FBC49D" stroke={NAVY} strokeWidth="3" />
      <path d="M88 62q34-14 68 4" fill="none" stroke="#FFF5EB" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
      <circle cx="122" cy="72" r="52" fill="none" stroke="#E7A162" strokeWidth="2.5" strokeDasharray="5 7" opacity="0.6" />
      {/* Dunes */}
      <path d="M0 138q48-32 96-4t144-6v42H0z" fill="#F8D6A3" stroke={NAVY} strokeWidth="3" />
      <path d="M0 148q58-20 118 2t122-6" fill="none" stroke="#E7A162" strokeWidth="3" />
      {/* Pyramid */}
      <path d="M160 136l28-44 28 44z" fill="#FCE0C4" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M188 92v44" stroke={NAVY} strokeWidth="2" />
      {/* Cactus */}
      <path d="M46 142v-34q0-8 8-8t8 8v34M62 122h10v-12M46 116h-9v-10" fill="#9BE0C4" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <Stars points={[[28, 40, 5], [212, 46, 5], [188, 26, 4]]} />
    </>
  )
}

function NumberForest() {
  return (
    <>
      <circle cx="122" cy="78" r="50" fill="#9BE0C4" stroke={NAVY} strokeWidth="3" />
      <path d="M80 70q42-20 84 2" fill="none" stroke="#EDFAF2" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
      <circle cx="104" cy="68" r="4" fill="#FFF1F5" /><circle cx="142" cy="92" r="5" fill="#FBC49D" />
      {/* Trees */}
      <path d="M34 142v-26" stroke={NAVY} strokeWidth="3" />
      <circle cx="34" cy="102" r="20" fill="#64B98E" stroke={NAVY} strokeWidth="3" />
      <circle cx="24" cy="110" r="12" fill="#9BE0C4" stroke={NAVY} strokeWidth="2.5" />
      <path d="M202 142v-22" stroke={NAVY} strokeWidth="3" />
      <circle cx="202" cy="106" r="18" fill="#64B98E" stroke={NAVY} strokeWidth="3" />
      {/* Mushroom */}
      <path d="M66 142v-12h12v12z" fill="#FFF1F5" stroke={NAVY} strokeWidth="2.5" />
      <path d="M60 130q12-20 24 0z" fill="#F7B7C8" stroke={NAVY} strokeWidth="2.5" />
      <circle cx="69" cy="123" r="2.5" fill="#FFF1F5" /><circle cx="77" cy="125" r="2" fill="#FFF1F5" />
      {/* Fireflies */}
      <circle cx="80" cy="46" r="3" fill="#C9A04B" /><circle cx="184" cy="54" r="3" fill="#C9A04B" />
      <Stars points={[[196, 30, 5], [44, 34, 4]]} />
    </>
  )
}

function SpaceStation() {
  return (
    <>
      <circle cx="120" cy="82" r="44" fill="#9DC7EB" stroke={NAVY} strokeWidth="3" />
      <ellipse cx="120" cy="82" rx="74" ry="20" fill="none" stroke="#C9A04B" strokeWidth="4" transform="rotate(-18 120 82)" />
      {/* Station core */}
      <rect x="104" y="66" width="32" height="32" rx="8" fill="#FFF1F5" stroke={NAVY} strokeWidth="3" />
      <circle cx="120" cy="82" r="7" fill="#8FD3F4" stroke={NAVY} strokeWidth="2.5" />
      {/* Solar panels */}
      <rect x="56" y="72" width="38" height="20" rx="3" fill="#6E9FD1" stroke={NAVY} strokeWidth="2.5" />
      <path d="M69 72v20M81 72v20M94 82h10" stroke={NAVY} strokeWidth="2" />
      <rect x="146" y="72" width="38" height="20" rx="3" fill="#6E9FD1" stroke={NAVY} strokeWidth="2.5" />
      <path d="M159 72v20M171 72v20M136 82h10" stroke={NAVY} strokeWidth="2" />
      {/* Antenna */}
      <path d="M120 66V44" stroke={NAVY} strokeWidth="3" /><circle cx="120" cy="42" r="4" fill="#C9A04B" stroke={NAVY} strokeWidth="2" />
      <Stars points={[[32, 40, 5], [206, 38, 6], [188, 126, 4]]} />
    </>
  )
}

function CrystalKingdom() {
  return (
    <>
      <circle cx="120" cy="74" r="46" fill="#D5B7EE" stroke={NAVY} strokeWidth="3" />
      <path d="M94 62l26-22 26 22-26 22z" fill="#F2EEFC" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M120 40v44M94 62h52" stroke="#A87CCF" strokeWidth="2" />
      {/* Crystal spires */}
      <path d="M34 142l16-60 16 60z" fill="#9BE0C4" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 82v60" stroke="#EDFAF2" strokeWidth="2.5" />
      <path d="M174 142l16-50 16 50z" fill="#F7B7C8" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <path d="M190 92v50" stroke="#FFF1F5" strokeWidth="2.5" />
      <path d="M84 142l12-30 12 30z" fill="#C9B6F2" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <Stars points={[[52, 44, 5], [198, 42, 6], [120, 20, 4]]} />
    </>
  )
}

function GalaxyFinale() {
  return (
    <>
      <ellipse cx="120" cy="84" rx="82" ry="24" fill="none" stroke="#C9A04B" strokeWidth="5" transform="rotate(-14 120 84)" />
      <circle cx="120" cy="84" r="48" fill="#24344D" stroke={NAVY} strokeWidth="3" />
      <circle cx="120" cy="84" r="40" fill="#6B76A8" opacity="0.55" />
      <path d="M88 70q32-20 64 2" fill="none" stroke="#C9A04B" strokeWidth="6" strokeLinecap="round" opacity="0.9" />
      <path d="M92 98q28 14 58-2" fill="none" stroke="#F7B7C8" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      {/* Moonlets */}
      <circle cx="44" cy="112" r="10" fill="#FCE0C4" stroke={NAVY} strokeWidth="2.5" />
      <circle cx="200" cy="54" r="8" fill="#9BE0C4" stroke={NAVY} strokeWidth="2.5" />
      <path d="M40 62l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#C9A04B" />
      <Stars points={[[28, 38, 5], [176, 28, 5], [212, 128, 6], [72, 34, 4]]} />
    </>
  )
}

const SCENES = [
  CandyWorld,
  FizzyReef,
  MultiplicationMountains,
  DivisionDesert,
  NumberForest,
  SpaceStation,
  CrystalKingdom,
  GalaxyFinale,
]

export function PlanetArt({ index, className = '' }: { index: number; className?: string }) {
  const Scene = SCENES[Math.min(SCENES.length - 1, Math.max(0, index))]
  return (
    <svg
      className={`planet-art ${className}`}
      viewBox="0 0 240 170"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <Scene />
    </svg>
  )
}

/** Cute padlock illustration used on locked levels. */
export function LockArt() {
  return (
    <svg className="lock-art" viewBox="0 0 28 32" aria-hidden="true" focusable="false">
      <path d="M9 13V9a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <rect x="4" y="13" width="20" height="16" rx="5" fill="currentColor" />
      <circle cx="14" cy="20" r="2" fill="#F7F4EC" />
      <path d="M14 21v3" stroke="#F7F4EC" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Small achievement badge illustrations, all vector so they stay crisp on mobile. */
export function BadgeArt({ icon }: { icon: 'star' | 'rocket' | 'trophy' | 'spark' | 'book' | 'crown' }) {
  return (
    <svg className="badge-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="22" fill="currentColor" opacity="0.22" />
      <circle cx="24" cy="24" r="17" fill="#FFFDF8" stroke="#24344D" strokeWidth="2.5" />
      {icon === 'star' && <path d="M24 13l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L24 29.6 17.5 33l1.3-7.2-5.3-5.1 7.3-1z" fill="#C9A04B" stroke="#24344D" strokeWidth="1.8" strokeLinejoin="round" />}
      {icon === 'spark' && <path d="M24 11l3.5 9.5L37 24l-9.5 3.5L24 37l-3.5-9.5L11 24l9.5-3.5z" fill="#C9A04B" stroke="#24344D" strokeWidth="1.8" strokeLinejoin="round" />}
      {icon === 'rocket' && <path d="M24 12c6 4 8 10 7 17l-7 5-7-5c-1-7 1-13 7-17zM18 30l-4 5 7-2M30 30l4 5-7-2" fill="#8FD3F4" stroke="#24344D" strokeWidth="2" strokeLinejoin="round" />}
      {icon === 'trophy' && <path d="M16 14h16v9a8 8 0 0 1-16 0zM16 17h-5v4a5 5 0 0 0 5 5M32 17h5v4a5 5 0 0 1-5 5M24 31v5M19 36h10" fill="#C9A04B" stroke="#24344D" strokeWidth="2" strokeLinejoin="round" />}
      {icon === 'book' && <path d="M14 14q10-3 10 3v18q0-4-10-2zM34 14q-10-3-10 3v18q0-4 10-2z" fill="#9BE0C4" stroke="#24344D" strokeWidth="2" strokeLinejoin="round" />}
      {icon === 'crown' && <path d="M12 31l2-13 7 6 3-9 3 9 7-6 2 13z" fill="#C9A04B" stroke="#24344D" strokeWidth="2" strokeLinejoin="round" />}
    </svg>
  )
}
