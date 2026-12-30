# Tables Galaxy

A children-friendly multiplication tables game built with **React 19 + TypeScript + Vite**.
Runs locally with no backend; all learning memory and analytics live in the browser.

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

## Adaptive learning model (`src/lib/learningModel.ts`)

The app keeps a **per-question memory** for all 77 canonical facts across tables
2×–12×. `3 × 7` and `7 × 3` share one record (with flags for which order was
practised), so familiarity reflects real understanding rather than memorised order.

Each `FactMemory` stores attempts, accuracy, current correct streak, lapses,
ease factor, spaced-repetition stability, next due time, average answer time,
and the last 12 answers.

**Familiarity levels** (shown in the Analytics tab):

| Level | Rule |
| --- | --- |
| Unseen | Never practised |
| Unfamiliar | Under 60% accuracy or fewer than 2 correct in a row |
| Learning | 2+ correct in a row or 60%+ accuracy |
| Familiar | 3+ in a row, 75%+ accuracy, still retrievable |
| Mastered | 5+ in a row, 90%+ accuracy, stability maintained |

**Forgetting curve**: retention = `2^(−days / stability)`. A correct answer
grows stability (and ease); a wrong answer resets stability and schedules a
retry in 2 minutes.

**Question selection**: roughly **75% of every mission is drawn from unseen,
weak, or overdue facts**, ranked by priority (familiarity base + forgetting
risk + due bonus + difficulty + unseen factor order). The remaining slots are
familiar facts for spaced reinforcement, capped at 2 in a row. Each fact can
appear at most once per mission, and the presentation order alternates when
only one direction has been seen. Every question carries a visible badge
(`New fact`, `Needs practice`, `Due review`, `Keep sharp`) explaining why Pip
picked it.

**Forecasting** ("Questions likely to appear next"): computes facts due now /
retry soon, scheduled reviews over the next 7 days, the queue of unseen facts
(smaller/neighbouring factors first), related adjacent or doubling facts around
weak spots, and a deterministic **simulation of the next 3 missions** (assuming
one mission per day) showing which questions are likely to appear and expected
accuracy.

## Game features

- **Pip the astronaut owl** — custom animated SVG mascot in the palette: floats,
  blinks, waves, cheers on correct answers, wobbles on mistakes, thinks on hints,
  and speaks when tapped.
- **Interactive star map** — animated planets 2×–12× with earned stars and a
  mastered crown.
- **Explore** — skip-count with Pip and tap facts to hear them.
- **Play / Quiz** — instant feedback, hints, `+1 ★` bursts, optional 20s timer,
  star rating, confetti, gentle Web Audio chimes, and a mission log.
- **Analytics tab** — for parents/teachers: KPI cards, accuracy trend chart
  (overall vs unfamiliar vs familiar), share of unfamiliar questions per
  mission, familiarity distribution, forecast panels, filterable per-question
  mastery table, and mission history.
- **Accessibility** — keyboard shortcuts (`1`–`4` to answer, `Enter` for next),
  `aria-pressed` / `aria-live` states, reduced-motion support.

## Project structure

```
src/
  App.tsx                    Navigation, tabs, adaptive mission launch
  types.ts                   Domain types and table constants
  index.css                  Palette, game layout, animations, analytics UI
  components/
    Header.tsx               Brand, Game/Analytics tabs, sound toggle, stars
    Mascot.tsx / OwlArt.tsx  Animated Pip mascot and speech bubble
    RocketArt.tsx            Rocket for the mission trail
    TablePicker.tsx          Animated planet selector
    LearnView.tsx            Planet guide, skip counting, read aloud
    QuizView.tsx             Play and quiz mission flow
    ResultView.tsx           Score, stars, confetti, adaptive impact note
    AnalyticsView.tsx        Parent/teacher metrics, trend, forecast, tables
    TrendChart.tsx           SVG accuracy trend chart
  hooks/
    useLearning.ts           State wrapper around localStorage
  lib/
    learningModel.ts         Memory, adaptive selection, analytics, forecast
    store.ts                 Persistence for learning state (v2)
    questions.ts             Question and answer-choice generation
    progress.ts              Legacy progress helpers
    sound.ts / speech.ts     Audio chimes and speech synthesis
  lib/*.test.ts              Unit tests
```

Data is saved under `tables-galaxy-learning-v2` in `localStorage`. Use
**Reset progress** on the map to clear memories, stars, and analytics.

## Next steps (ideas for later)

- Parent/child profiles and multi-device sync
- Division and inverse-operation missions
- Badge collections and unlockable mascot outfits
- Exportable progress reports (PDF/CSV) for teachers
