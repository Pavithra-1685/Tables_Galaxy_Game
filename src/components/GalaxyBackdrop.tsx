const NAVY = '#24344D'

/** Decorative, non-interactive cartoon space environment shared by login and home. */
export function GalaxyBackdrop({ variant }: { variant: 'login' | 'home' }) {
  const motes = [
    { x: 7, y: 14, s: 4, d: 0 }, { x: 18, y: 72, s: 3, d: 1.4 }, { x: 28, y: 28, s: 5, d: 2.2 },
    { x: 39, y: 86, s: 3, d: 0.8 }, { x: 47, y: 18, s: 4, d: 1.9 }, { x: 56, y: 62, s: 3, d: 2.8 },
    { x: 64, y: 34, s: 5, d: 0.4 }, { x: 73, y: 80, s: 3, d: 1.1 }, { x: 82, y: 22, s: 4, d: 2.5 },
    { x: 91, y: 64, s: 3, d: 1.6 }, { x: 96, y: 36, s: 4, d: 0.2 }, { x: 12, y: 46, s: 3, d: 2.1 },
    { x: 34, y: 54, s: 4, d: 1.2 }, { x: 68, y: 10, s: 3, d: 2.9 }, { x: 88, y: 90, s: 4, d: 0.6 },
  ]

  return (
    <div className={`galaxy-backdrop backdrop-${variant}`} aria-hidden="true">
      <div className="galaxy-nebula nebula-a" />
      <div className="galaxy-nebula nebula-b" />
      <div className="galaxy-nebula nebula-c" />
      <svg className="galaxy-svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" focusable="false">
        {/* Soft pastel space clouds */}
        <g className="space-cloud drift-slow" fill="#FFFFFF" opacity="0.62">
          <path d="M110 206q24-34 58-16 28-24 56 6 26-4 26 22H96q-14-10 14-12z" />
          <path d="M820 720q30-38 70-18 32-26 62 8 30-4 30 24H806q-16-10 14-14z" />
        </g>
        <g className="space-cloud drift-slow-alt" fill="#FFF0F5" opacity="0.7">
          <path d="M880 132q18-26 44-12 22-18 44 5 20-3 20 17H868q-12-8 12-10z" />
        </g>

        {/* Dotted orbital paths */}
        <g fill="none" stroke="#C9A04B" strokeWidth="2" strokeDasharray="5 12" opacity="0.28">
          <ellipse cx="1050" cy="170" rx="150" ry="52" transform="rotate(-16 1050 170)" />
          <ellipse cx="170" cy="720" rx="130" ry="44" transform="rotate(14 170 720)" />
        </g>

        {/* Distant ringed planet */}
        <g className="decor-planet float-slow">
          <ellipse cx="1050" cy="170" rx="76" ry="20" fill="none" stroke="#C9A04B" strokeWidth="5" transform="rotate(-16 1050 170)" opacity="0.75" />
          <circle cx="1050" cy="170" r="44" fill="#C9B6F2" stroke={NAVY} strokeWidth="3" opacity="0.72" />
          <path d="M1016 154q34-20 68 4" fill="none" stroke="#F3EFFC" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
          <circle cx="1036" cy="184" r="5" fill="#FFF1F5" opacity="0.8" />
        </g>

        {/* Distant candy planet */}
        <g className="decor-planet float-slow-alt">
          <circle cx="170" cy="720" r="34" fill="#F7B7C8" stroke={NAVY} strokeWidth="3" opacity="0.65" />
          <path d="M142 708q28-14 56 4" fill="none" stroke="#FFF1F5" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
          <circle cx="158" cy="732" r="4" fill="#9BE0C4" />
        </g>

        {/* Distant mint moon */}
        <g className="decor-planet float-mid">
          <circle cx="1130" cy="590" r="24" fill="#9BE0C4" stroke={NAVY} strokeWidth="2.5" opacity="0.6" />
          <circle cx="1122" cy="582" r="4" fill="#EDFAF2" />
          <circle cx="1138" cy="598" r="3" fill="#EDFAF2" />
        </g>

        {/* Tiny satellite */}
        <g className="decor-satellite float-mid" transform="translate(72 430)">
          <rect x="-22" y="-5" width="16" height="10" rx="2" fill="#9DC7EB" stroke={NAVY} strokeWidth="2" />
          <rect x="6" y="-5" width="16" height="10" rx="2" fill="#9DC7EB" stroke={NAVY} strokeWidth="2" />
          <rect x="-6" y="-7" width="12" height="14" rx="3" fill="#FFF1F5" stroke={NAVY} strokeWidth="2" />
          <path d="M0 -7v-10" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
          <circle cx="0" cy="-19" r="3" fill="#C9A04B" stroke={NAVY} strokeWidth="1.5" />
        </g>

        {/* Small cartoon spaceship */}
        <g className="decor-rocket float-rocket" transform="translate(980 430) rotate(14)">
          <RocketArt />
        </g>

        {/* Shooting star */}
        <g className="shooting-star">
          <path d="M760 90l-96 42" stroke="#C9A04B" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          <path d="M764 90l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#C9A04B" />
        </g>

        {/* Twinkling star field */}
        <g fill="#C9A04B" opacity="0.7">
          <path className="art-twinkle" d="M92 96l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path className="art-twinkle art-twinkle-1" d="M330 62l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
          <path className="art-twinkle art-twinkle-2" d="M540 118l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
          <path className="art-twinkle art-twinkle-1" d="M720 228l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path className="art-twinkle" d="M1140 310l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path className="art-twinkle art-twinkle-2" d="M240 340l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
          <path className="art-twinkle" d="M860 550l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
          <path className="art-twinkle art-twinkle-1" d="M420 760l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path className="art-twinkle art-twinkle-2" d="M660 830l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        </g>
      </svg>
      <div className="space-motes">
        {motes.map((m, i) => (
          <span
            key={i}
            className={`space-mote mote-${i % 3}`}
            style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.s}px`, height: `${m.s}px`, animationDelay: `${m.d}s` }}
          />
        ))}
      </div>
    </div>
  )
}

/** Small cartoon rocket used in the login entrance, hero and missions. */
export function RocketArt({ className = '' }: { className?: string }) {
  return (
    <svg className={`rocket-art ${className}`} viewBox="-30 -44 60 88" aria-hidden="true" focusable="false">
      <path className="rocket-flame" d="M-8 24q8 22 8 18t8-18z" fill="#FBC49D" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-16 10l-12 16 14-2zM16 10l12 16-14-2z" fill="#F7B7C8" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M0 -34c14 12 18 28 16 44l-16 14-16-14C-18 -6-14 -22 0 -34z" fill="#FFFDF8" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="0" cy="-4" r="8" fill="#8FD3F4" stroke={NAVY} strokeWidth="2.5" />
      <circle cx="-2.5" cy="-6.5" r="2" fill="#FFFFFF" />
      <path d="M-8 28l8 8 8-8z" fill="#C9A04B" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

/** Unique illustrated game-counter icons for the player progress strip. */
export function StatIcon({ kind }: { kind: 'stars' | 'levels' | 'planet' | 'streak' }) {
  return (
    <svg className="stat-icon-art" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <circle cx="22" cy="22" r="19" fill="#FFFDF8" stroke={NAVY} strokeWidth="2" opacity="0.9" />
      {kind === 'stars' && (
        <path d="M22 10l3.4 7 7.6 1.1-5.5 5.4 1.3 7.5L22 28l-6.8 3.5 1.3-7.5-5.5-5.4L18.6 17z" fill="#C9A04B" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
      )}
      {kind === 'levels' && (
        <>
          <rect x="12" y="23" width="6" height="10" rx="1.5" fill="#9BE0C4" stroke={NAVY} strokeWidth="2" />
          <rect x="19" y="17" width="6" height="16" rx="1.5" fill="#8FD3F4" stroke={NAVY} strokeWidth="2" />
          <rect x="26" y="11" width="6" height="22" rx="1.5" fill="#F7B7C8" stroke={NAVY} strokeWidth="2" />
        </>
      )}
      {kind === 'planet' && (
        <>
          <path d="M9 27q13-11 26 0" fill="none" stroke="#C9A04B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="22" r="9" fill="#C9B6F2" stroke={NAVY} strokeWidth="2" />
          <path d="M15 20q7-5 14 1" fill="none" stroke="#F3EFFC" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {kind === 'streak' && (
        <>
          <path d="M22 10c5 6 8 10 8 15a8 8 0 0 1-16 0c0-3 2-6 4-8 0 3 2 4 3 4-1-4 0-7 1-11z" fill="#FBC49D" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
          <path d="M22 22c2 2 3 4 3 6a3 3 0 0 1-6 0c0-2 1-4 3-6z" fill="#C9A04B" />
        </>
      )}
    </svg>
  )
}
