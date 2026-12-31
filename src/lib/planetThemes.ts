/**
 * Frontend visual themes for the 8 adventure worlds.
 * The mathematical level rules and planet indices stay in lib/adventure.ts;
 * these names and colors only drive the illustrated UI.
 */
export interface PlanetTheme {
  index: number
  name: string
  tagline: string
  world: string
  opBadge: string
  tint: string
  soft: string
  accent: string
  ring: string
}

export const PLANET_THEMES: PlanetTheme[] = [
  {
    index: 0,
    name: 'Candy Start',
    tagline: 'Sweet addition surprises',
    world: 'Candy world',
    opBadge: 'Addition',
    tint: '#FAD9E4',
    soft: '#FFF1F5',
    accent: '#E88FAE',
    ring: '#F7B7C8',
  },
  {
    index: 1,
    name: 'Fizzy Reef',
    tagline: 'Bubbly underwater subtraction',
    world: 'Magical reef',
    opBadge: 'Subtraction',
    tint: '#CDEBF6',
    soft: '#EDF9FD',
    accent: '#63B7D9',
    ring: '#8FD3F4',
  },
  {
    index: 2,
    name: 'Multiplication Mountains',
    tagline: 'Climb the times-table peaks',
    world: 'Mountain adventure',
    opBadge: 'Multiplication',
    tint: '#DCD3F6',
    soft: '#F2EEFC',
    accent: '#9B86D8',
    ring: '#C9B6F2',
  },
  {
    index: 3,
    name: 'Division Desert',
    tagline: 'Share treasures across the sands',
    world: 'Desert kingdom',
    opBadge: 'Division',
    tint: '#FCE0C4',
    soft: '#FFF5EB',
    accent: '#E7A162',
    ring: '#FBC49D',
  },
  {
    index: 4,
    name: 'Number Forest',
    tagline: 'Enchanted plus-and-minus woods',
    world: 'Enchanted forest',
    opBadge: '+ and −',
    tint: '#CDEEDB',
    soft: '#EDFAF2',
    accent: '#64B98E',
    ring: '#9BE0C4',
  },
  {
    index: 5,
    name: 'Space Station',
    tagline: 'Orbital lab for × and ÷',
    world: 'Futuristic station',
    opBadge: '× and ÷',
    tint: '#D2E5F7',
    soft: '#EFF7FE',
    accent: '#6E9FD1',
    ring: '#9DC7EB',
  },
  {
    index: 6,
    name: 'Crystal Kingdom',
    tagline: 'All four math powers shine',
    world: 'Crystal kingdom',
    opBadge: 'All four',
    tint: '#E5D6F5',
    soft: '#F6F0FC',
    accent: '#A87CCF',
    ring: '#D5B7EE',
  },
  {
    index: 7,
    name: 'Galaxy Finale',
    tagline: 'The grand cosmic challenge',
    world: 'Final cosmic world',
    opBadge: 'All four · big numbers',
    tint: '#D8DCF0',
    soft: '#F0F2FB',
    accent: '#6B76A8',
    ring: '#C9A04B',
  },
]

export function planetTheme(index: number): PlanetTheme {
  return PLANET_THEMES[Math.min(PLANET_THEMES.length - 1, Math.max(0, index))]
}
