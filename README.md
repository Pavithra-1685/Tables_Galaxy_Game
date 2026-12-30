# Tables Galaxy

A kid-friendly multiplication tables learning app built with **React 19 + TypeScript + Vite**.
This is an initial MVP/prototype designed to run locally with no backend required.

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

## What's in the MVP

- **Learn mode** — browse a full times table (2× to 12×), see the skip-counting
  sequence, and tap any fact to hear it read aloud (browser speech synthesis).
- **Practice mode** — multiple-choice questions with instant feedback, a
  skip-counting hint, and a streak counter.
- **Quiz mode** — mixed or single-table quiz with optional 20-second timer per
  question, star rating, and an answer review that can be filtered to mistakes.
- **Progress** — best scores, stars, and session stats are saved in
  `localStorage` on this device, with a reset button on the home screen.
- **Accessibility** — keyboard shortcuts (`1`–`4` to answer, `Enter` for next),
  `aria-pressed` / `aria-live` states, and reduced-motion support.

## Project structure

```
src/
  App.tsx                  Screen navigation and session setup
  types.ts                 Shared domain types and table constants
  index.css                Styles (no CSS framework required)
  components/
    Header.tsx             Top bar and star counter
    TablePicker.tsx        Table selection with earned stars
    LearnView.tsx          Table facts, skip counting, read aloud
    QuizView.tsx           Practice and quiz session flow
    ResultView.tsx         Score, stars, and answer review
  hooks/
    useProgress.ts         React state wrapper around localStorage
  lib/
    questions.ts           Question and answer-choice generation
    progress.ts            Progress persistence and scoring
    speech.ts              Optional Web Speech API helper
  lib/*.test.ts            Unit tests
```

## Next steps (ideas for later)

- Parent/child profiles and a progress dashboard over time
- Timed tables challenges and badges
- Division and inverse-operation questions
- Sound effects / celebration animations
- Backend sync and multi-device accounts
