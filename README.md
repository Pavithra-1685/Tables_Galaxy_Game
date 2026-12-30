# Tables Galaxy

A children-friendly multiplication tables game built with **React 19 + TypeScript + Vite**.
This is an interactive prototype designed to run locally with no backend required.

## Palette

| Role | Hex |
| --- | --- |
| Deep navy (outlines, text, headings) | `#1f304b` |
| Warm gold (stars, highlights, rewards) | `#c39943` |
| Warm cream (background, mascot, planet surfaces) | `#e8e2d8` |
| Slate gray (secondary text, hints) | `#6c706d` |
| Soft gray (orbits, muted accents) | `#aaaaaa` |

## Getting started

```bash
npm install
npm run dev
```

Open the URL shown by Vite (default: http://localhost:5173).

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the local dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run TypeScript checks only |
| `npm test` | Run unit tests with Vitest |

## What's in the prototype

- **Pip the astronaut owl** — a custom animated SVG mascot drawn in the palette.
  Pip floats, blinks, waves, cheers on correct answers, wobbles encouragingly on
  mistakes, thinks when a hint is requested, and speaks when tapped.
- **Interactive star map** — tables 2×–12× are animated planets with earned
  stars and a mastered crown. Tap planets to choose your mission.
- **Explore mode** — skip-count with Pip and tap any times-table fact to make
  Pip cheer and read the fact aloud.
- **Play mode** — multiple-choice questions with instant feedback, a `+1 ★`
  burst, animated "Ask Pip for a hint", and streak tracking.
- **Quiz mode** — single or mixed-planet missions, optional 20-second timer,
  star rating (1–3 stars), and a mission log filterable to mistakes.
- **Game feedback** — a rocket flies along the mission progress trail, confetti
  falls on the results screen, and gentle Web Audio chimes play (with a sound
  toggle in the header). Speech synthesis reads questions and praise aloud.
- **Progress** — best scores, stars, and accuracy are saved in `localStorage`,
  with a reset button on the map.
- **Accessibility** — keyboard shortcuts (`1`–`4` to answer, `Enter` for next),
  `aria-pressed` / `aria-live` states, and reduced-motion support.

## Project structure

```
src/
  App.tsx                  Screen navigation and mission setup
  types.ts                 Shared domain types and table constants
  index.css                Palette, game layout, and CSS animations
  components/
    Header.tsx             Top bar, sound toggle, and star counter
    Mascot.tsx             Interactive Pip stage and speech bubble
    OwlArt.tsx             Animated SVG mascot artwork
    RocketArt.tsx          Animated rocket for the mission trail
    TablePicker.tsx        Animated planet selector with earned stars
    LearnView.tsx          Planet guide, skip counting, read aloud
    QuizView.tsx           Play and quiz mission flow
    ResultView.tsx         Score, stars, confetti, and mission log
  hooks/
    useProgress.ts         React state wrapper around localStorage
  lib/
    questions.ts           Question and answer-choice generation
    progress.ts            Progress persistence and scoring
    sound.ts               Gentle Web Audio chimes
    speech.ts              Optional Web Speech API helper
  lib/*.test.ts            Unit tests
```

## Next steps (ideas for later)

- New mascot outfits, unlockable planets, and badge collections
- Division and inverse-operation missions
- Parent/child profiles and a progress dashboard over time
- More animated characters and interactive mini-games
