# Tables Galaxy

A children-friendly **planet-to-planet math adventure** built with **React 19 + TypeScript + Vite**.
Runs locally with no backend; all learning memory and analytics live in the browser.

## Palette

| Role | Hex |
| --- | --- |
| Deep navy (outlines, text, headings) | `#1f304b` |
| Warm gold (stars, highlights, rewards) | `#c39943` |
| Warm cream (background, mascot, planet surfaces) | `#e8e2d8` |
| Slate gray (secondary text, hints) | `#6c706d` |
| Soft gray (locked nodes, muted accents) | `#aaaaaa` |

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

## Adventure map

A winding Candy-Crush-style trail of **8 planets × 5 levels = 40 levels**, each with
6 questions. Earn **1+ star (2 of 6 correct)** to unlock the next level; 3 stars
means all 6 right. Planets introduce skills in order:

| Planets | Focus |
| --- | --- |
| Candy Start, Fizzy Reef | Addition, then subtraction (small numbers) |
| Sugar Spire, Caramel Core | Multiplication, then exact division |
| Mint Moon, Berry Belt | Mixed `+ / −`, then mixed `× / ÷` |
| Honey Comet, Starlight Peak | All four operations, ramping up to bigger numbers |

**Train any numbers** lets a child pick `+`, `−`, `×` or `÷` and enter any two whole
numbers (0–999; division uses exact quotients). Pip starts with that fact and drills
nearby numbers with the same live adaptive selector.

During a level there are **no multiple-choice options**: the child types the answer
with the on-screen numeric keypad (`0`–`9`, `⌫`, `✓`) or the keyboard (`Enter` to
check and continue). Pip's speech bubble gives a short, plain-language cue for each
question (`New fact`, `Needs practice`, `Due review`, `Quick retry`, `Keep sharp`).

Emojis are used only for the sound button (`🔊` / `🔇`) and level/planet markers
(planet icons and `🔒` for locked levels). Everything else uses plain text and
typographic symbols (`★`, `☆`, `✓`, `✗`, `⌫`).

## Audio on / off

The header sound button (`🔊` / `🔇`) controls **both** Web Audio chimes and Pip's
speech. Turning sound off immediately cancels any speech in progress and persists
`off` under `tables-galaxy-sound` in `localStorage`; it stays off across reloads and
no chimes or spoken lines play until it is turned back on.

## Live adaptive learning model (`src/lib/adventure.ts`)

Every answered fact is stored canonically by operation: `add` and `mul` are
commutative (`3 × 7` = `7 × 3`), `sub` is stored larger − smaller, and `div` is
stored dividend | divisor. Each `FactMemory` keeps attempts, accuracy, consecutive
correct streak, lapses, ease factor, spaced-repetition stability, next due time,
average response time, and the last 12 answers.

**Familiarity levels** (used to pick questions and shown in Analytics as friendly labels):

| Level | Rule |
| --- | --- |
| Unseen | Never practised |
| Unfamiliar | Under 60% accuracy or fewer than 2 correct in a row |
| Learning | 2+ correct in a row or 60%+ accuracy |
| Familiar | 3+ in a row, 75%+ accuracy, still retrievable |
| Mastered | 5+ in a row, 90%+ accuracy, stability maintained |

**Forgetting curve**: retention = `2^(−days / stability)`. A correct answer grows
stability and ease; a wrong answer resets stability and schedules a quick retry.

**Online selection (adjusts after every answer)**: `selectNextQuestion` reads the
live memory snapshot from the mission so far, plus a short retry queue and recent
accuracy:

1. **Quick retries** — a missed fact returns a few questions later.
2. **Focus facts** (~75–90% of slots, rising when recent answers are accurate) —
   unseen, weak, and overdue facts ranked by priority (familiarity base + forgetting
   risk + due bonus + difficulty), preferring fresh facts over repeats.
3. **Reinforcement** — familiar facts for retention, capped at 2 in a row.

## Parent & teacher analytics

The **Analytics** tab is written for parents and teachers in plain language. It
records every answer (including partial or abandoned missions) and shows:

- Four simple totals: questions answered, percent correct, stars earned, levels completed.
- A progress bar for each operation (addition, subtraction, multiplication, division).
- Facts that need more practice, and a bar chart of the last 10 sessions with a short mission list.
- A filterable table of **every fact** the learner has answered, with times asked,
  percent correct, a simple score bar, and a friendly status (`New`, `Needs practice`,
  `Getting there`, `Good`, `Mastered`).

**Reset progress** clears all saved answers, stars, and unlocks on this device.

## Game features

- **Pip the astronaut owl** — custom animated SVG mascot in the palette: floats,
  blinks, waves, cheers on correct answers, wobbles on mistakes, thinks on hints,
  and speaks when tapped (when audio is on).
- **Candy-style level trail** — bobbing planet badges, dotted winding path, star
  counters, glowing current-level node, and lock icons for upcoming levels.
- **Mission flow** — instant feedback, operation-specific hints, `+1 ★` bursts,
  star rating, confetti, gentle Web Audio chimes, and a mission log with mistake review.
- **Accessibility** — keyboard input (`0`–`9`, `Backspace`, `Enter`),
  `aria-live` / `aria-pressed` states, reduced-motion support.

## Project structure

```
src/
  App.tsx                    Navigation, tabs, level & trainer mission launch
  types.ts                   Domain types (4 operations, levels, memory, sessions)
  index.css                  Palette, adventure map, game layout, animations
  components/
    Header.tsx               Brand, Game/Analytics tabs, sound toggle, stars
    Mascot.tsx / OwlArt.tsx  Animated Pip mascot and speech bubble
    RocketArt.tsx            Rocket for the mission trail
    PlanetMap.tsx            Winding 40-level planet map
    TrainerSetup.tsx         Pick any operation and any two numbers
    QuizView.tsx             Live adaptive mission + numeric keypad
    ResultView.tsx           Stars, unlock notice, confetti, mistake review
    AnalyticsView.tsx        Simple parent/teacher summary, practice list, fact table
  hooks/
    useLearning.ts           State wrapper around localStorage
  lib/
    adventure.ts             Levels, memory, online selection, analytics
    store.ts                 Persistence for learning state (v3)
    sound.ts / speech.ts     Persisted audio switch, chimes, speech
    adventure.test.ts / sound.test.ts
```

Data is saved under `tables-galaxy-adventure-v3` in `localStorage` (audio switch
under `tables-galaxy-sound`). Use **Reset progress** in the Analytics tab to clear
stars, unlocks, memories, and analytics.

## Next steps (ideas for later)

- Parent/child profiles and multi-device sync
- Badge collections and unlockable mascot outfits
- Exportable progress reports (PDF/CSV) for teachers
