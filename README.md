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

## Home screen

Simple and child-friendly: Pip the owl, one sentence, one big **Start mission**
button, two small links (**Browse a table** and **For parents & teachers**), and a
compact **Pick or enter a number (2–12)** card. Use the `−` / `+` stepper, type a
number and press **Learn N× table**, or tap a quick chip (`2×`–`12×`) to open a
focused learn-and-memorize screen for that table. No mode cards or settings.

The table screen shows skip-counting, a `familiar / mastered` memory progress bar,
and all 12 facts with their current memory status. **Hide answers to memorize**
turns every answer into `?`; tap a card to reveal and hear it. **Practice the N×
table** launches an adaptive mission limited to that table.

During a mission there are **no multiple-choice options**: the child types the
product using an on-screen numeric keypad (`0`–`9`, `⌫`, `✓`) or the keyboard
(`Enter` to check and continue). Pip's speech bubble explains why each question
was chosen (`New fact`, `Needs practice`, `Due review`, `Quick retry`, `Keep sharp`).

## Live adaptive learning model (`src/lib/learningModel.ts`)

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
quick retry.

**Online selection (adjusts after every answer)**: `selectNextQuestion` reads
the live memory snapshot from the mission so far, plus a short retry queue and
recent accuracy:

1. **Quick retries** — a missed fact returns a few questions later in the exact
   factor order it was missed; answering it correctly clears the retry.
2. **Focus facts** (~75–90% of slots, rising when recent answers are accurate) —
   unseen, weak, and overdue facts ranked by priority (familiarity base +
   forgetting risk + due bonus + difficulty + smaller products first for unseen
   facts), with fresh facts preferred over ones already asked in this mission.
3. **Reinforcement** — familiar facts for retention, capped at 2 in a row.

Factor order alternates when only one direction has been seen. Across missions,
the completed answers update persistent `LearningState`, so the next mission
starts from the child's full progress history.

**Forecasting** (`src/components/AnalyticsView.tsx`): computes facts due now /
retry soon, scheduled reviews over the next 7 days, the queue of unseen facts,
related adjacent or doubling facts around weak spots, and a **simulation of the
next 3 missions** using the same online selector (`simulateMission`), showing
likely questions and expected accuracy.

## Game features

- **Pip the astronaut owl** — custom animated SVG mascot in the palette: floats,
  blinks, waves, cheers on correct answers, wobbles on mistakes, thinks on hints,
  and speaks when tapped.
- **Interactive star map & planet guide** — skip-count with Pip and tap facts to
  hear them in **Browse a table**.
- **Mission flow** — instant feedback, hints, `+1 ★` bursts, star rating,
  confetti, gentle Web Audio chimes, and a mission log with mistake review.
- **Analytics tab** — for parents/teachers: KPI cards, accuracy trend chart
  (overall vs unfamiliar vs familiar), share of unfamiliar questions per
  mission, familiarity distribution, forecast panels, filterable per-question
  mastery table, mission history, and Reset progress.
- **Accessibility** — keyboard input (`0`–`9`, `Backspace`, `Enter`),
  `aria-live` / `aria-pressed` states, reduced-motion support.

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
    QuizView.tsx             Live adaptive mission + numeric keypad
    ResultView.tsx           Score, stars, confetti, adaptive impact note
    AnalyticsView.tsx        Parent/teacher metrics, trend, forecast, tables
    TrendChart.tsx           SVG accuracy trend chart
  hooks/
    useLearning.ts           State wrapper around localStorage
  lib/
    learningModel.ts         Memory, online selection, analytics, forecast
    store.ts                 Persistence for learning state (v2)
    questions.ts             Question building and star rating
    progress.ts / sound.ts / speech.ts
  lib/*.test.ts              Unit tests
```

Data is saved under `tables-galaxy-learning-v2` in `localStorage`. Use
**Reset progress** in the Analytics tab to clear memories, stars, and analytics.

## Next steps (ideas for later)

- Parent/child profiles and multi-device sync
- Division and inverse-operation missions
- Badge collections and unlockable mascot outfits
- Exportable progress reports (PDF/CSV) for teachers
