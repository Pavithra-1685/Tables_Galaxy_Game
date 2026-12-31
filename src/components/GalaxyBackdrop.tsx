/** Layered, illustrated galaxy world shared by the login, main menu and every game scene. */
const STARS = [
  [70, 60, 2.2, 0], [140, 130, 1.4, 1], [210, 48, 1.8, 2], [285, 165, 2.6, 0],
  [340, 82, 1.3, 1], [410, 210, 1.9, 2], [475, 62, 2.2, 0], [550, 148, 1.5, 1],
  [620, 44, 2.4, 2], [690, 180, 1.7, 0], [770, 90, 1.3, 1], [835, 210, 2.5, 2],
  [905, 55, 1.8, 0], [980, 140, 1.4, 1], [1050, 75, 2.3, 2], [1120, 195, 1.6, 0],
  [1190, 45, 2.5, 1], [1260, 160, 1.5, 2], [1340, 90, 2.1, 0], [1400, 215, 1.4, 1],
  [45, 320, 1.6, 2], [165, 385, 2.3, 0], [255, 290, 1.3, 1], [330, 420, 2.1, 2],
  [430, 345, 1.5, 0], [515, 445, 2.4, 1], [600, 300, 1.4, 2], [710, 390, 1.9, 0],
  [800, 310, 2.2, 1], [885, 430, 1.5, 2], [960, 340, 2.6, 0], [1065, 445, 1.4, 1],
  [1160, 320, 2.1, 2], [1250, 425, 1.6, 0], [1350, 345, 2.4, 1], [1420, 480, 1.3, 2],
  [85, 585, 2.2, 0], [190, 670, 1.4, 1], [275, 560, 1.8, 2], [365, 715, 2.5, 0],
  [460, 600, 1.5, 1], [545, 690, 2.1, 2], [640, 575, 1.4, 0], [735, 740, 2.3, 1],
  [820, 610, 1.7, 2], [915, 700, 2.4, 0], [1010, 580, 1.4, 1], [1105, 735, 2.0, 2],
  [1205, 620, 1.6, 0], [1300, 710, 2.5, 1], [1390, 590, 1.5, 2], [135, 820, 1.9, 0],
  [320, 860, 1.4, 1], [580, 830, 2.2, 2], [870, 845, 1.6, 0], [1150, 835, 2.3, 1],
  [1320, 860, 1.5, 2],
] as const

export function GalaxyBackdrop() {
  return (
    <div className="galaxy-backdrop" aria-hidden="true">
      <div className="galaxy-sky" />
      <div className="nebula nebula-lavender" />
      <div className="nebula nebula-sky" />
      <div className="nebula nebula-gold" />
      <svg className="galaxy-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <radialGradient id="tg-candy" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFE6EE" />
            <stop offset="55%" stopColor="#F7B7C8" />
            <stop offset="100%" stopColor="#C86E90" />
          </radialGradient>
          <radialGradient id="tg-mint" cx="30%" cy="26%" r="75%">
            <stop offset="0%" stopColor="#E6FFF5" />
            <stop offset="55%" stopColor="#9BE0C4" />
            <stop offset="100%" stopColor="#4A9E85" />
          </radialGradient>
          <radialGradient id="tg-lavender" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#F5EEFF" />
            <stop offset="58%" stopColor="#C9B6F2" />
            <stop offset="100%" stopColor="#806BB8" />
          </radialGradient>
          <linearGradient id="tg-ring" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F6DD9E" />
            <stop offset="50%" stopColor="#FFF6DE" />
            <stop offset="100%" stopColor="#C9A04B" />
          </linearGradient>
          <linearGradient id="tg-cloud" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C9B6F2" stopOpacity="0" />
            <stop offset="50%" stopColor="#D8E8FA" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F7B7C8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tg-rocket" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="100%" stopColor="#D5E0EE" />
          </linearGradient>
        </defs>

        {/* Distant star clusters */}
        <g className="stars-layer">
          {STARS.map(([x, y, r, kind], i) => (
            <circle
              key={i}
              className={`sky-star sky-star-${kind}`}
              cx={x}
              cy={y}
              r={r}
              fill={kind === 1 ? '#8FD3F4' : kind === 2 ? '#F6DD9E' : '#FFFDF8'}
            />
          ))}
          <g className="constellation" stroke="#FFFDF8" strokeWidth="1" strokeOpacity="0.18" fill="none">
            <path d="M70 60L140 130L210 48L285 165L340 82" />
            <path d="M1050 75L1120 195L1190 45L1260 160L1340 90" />
          </g>
          <g fill="#F6DD9E" opacity="0.8">
            <path d="M160 250l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
            <path d="M1000 490l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
            <path d="M1310 250l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" />
          </g>
        </g>

        {/* Soft space cloud bands */}
        <path className="space-cloud" d="M-60 240q220-70 420-10t500-20 640 30v70q-300-45-620 0T-60 310z" fill="url(#tg-cloud)" />
        <path className="space-cloud space-cloud-slow" d="M-60 680q260-50 520 10t520-25 500 20v60q-320-35-620 5t-540-5T-60 745z" fill="url(#tg-cloud)" />

        {/* Floating planets and moons */}
        <g className="scene-planet planet-drift-a">
          <ellipse cx="1240" cy="220" rx="92" ry="24" fill="none" stroke="url(#tg-ring)" strokeWidth="7" transform="rotate(-18 1240 220)" opacity="0.85" />
          <circle cx="1240" cy="220" r="56" fill="url(#tg-candy)" />
          <circle cx="1222" cy="204" r="11" fill="#FFFDF8" opacity="0.28" />
          <circle cx="1258" cy="238" r="16" fill="#C86E90" opacity="0.25" />
          <ellipse cx="1240" cy="220" rx="92" ry="24" fill="none" stroke="url(#tg-ring)" strokeWidth="7" transform="rotate(-18 1240 220)" strokeDasharray="120 300" strokeDashoffset="-40" />
        </g>
        <g className="scene-planet planet-drift-b">
          <circle cx="170" cy="690" r="46" fill="url(#tg-mint)" />
          <circle cx="156" cy="678" r="9" fill="#3E8B75" opacity="0.22" />
          <circle cx="184" cy="706" r="13" fill="#3E8B75" opacity="0.18" />
          <circle cx="186" cy="672" r="5" fill="#3E8B75" opacity="0.2" />
        </g>
        <g className="scene-planet planet-drift-c">
          <circle cx="980" cy="760" r="34" fill="url(#tg-lavender)" />
          <path d="M956 770q24 10 48-8" fill="none" stroke="#FFFDF8" strokeWidth="3" opacity="0.35" strokeLinecap="round" />
        </g>
        <g className="scene-planet planet-drift-d">
          <circle cx="420" cy="150" r="20" fill="url(#tg-candy)" opacity="0.85" />
          <ellipse cx="420" cy="150" rx="34" ry="9" fill="none" stroke="url(#tg-ring)" strokeWidth="3" transform="rotate(20 420 150)" />
        </g>

        {/* Little spaceship drifting across the sky */}
        <g className="scene-rocket">
          <g transform="rotate(-24 780 120)">
            <path d="M780 96q15 14 13 36l-13 9-13-9q-2-22 13-36z" fill="url(#tg-rocket)" stroke="#24344D" strokeWidth="2.5" />
            <circle cx="780" cy="119" r="6" fill="#8FD3F4" stroke="#24344D" strokeWidth="2" />
            <path d="M767 126l-10 13 12-3M793 126l10 13-12-3" fill="#C9A04B" stroke="#24344D" strokeWidth="2" strokeLinejoin="round" />
            <path d="M775 141q5 16 5 22 0-6 5-22z" fill="#FBC49D" />
          </g>
        </g>
      </svg>
    </div>
  )
}
