# Tables Galaxy

A children-friendly **planet-to-planet math adventure** built with **React 19 + TypeScript + Vite**
and a small **Node.js + SQLite backend** for student accounts and progress.
Requires Node.js 22.18+ or 24+ (uses built-in `node:sqlite` and native TypeScript stripping;
no server framework or native modules to install).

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

This starts both the API server (`http://127.0.0.1:3001`) and Vite with `/api` proxied
to it. Open the URL shown by Vite (default: http://localhost:5173), create a student
account with a name and 4-digit PIN, and start playing.

For a single production server:

```bash
npm run build
npm start
```

Then open `http://localhost:3001` (the server serves both the API and the built `dist/`).
It binds to all network interfaces by default and prints the Wi-Fi address you can
open on a phone or tablet (for example `http://192.168.1.10:3001`). Set `HOST`, `PORT`,
`DB_PATH`, and `CORS_ORIGINS` as environment variables if needed.

## Mobile app (Android)

The Android app is a **Capacitor** wrapper around the same React game, so it keeps all
levels, Pip's animations, sound, and per-account progress. The native project lives in
`android/` and is ready to open in Android Studio.

**Prerequisites for building the APK** (not installed in this workspace):
[JDK 17+](https://adoptium.net/) and [Android Studio](https://developer.android.com/studio)
with an Android SDK platform.

**Connect a phone on the same Wi-Fi**

There is no server-address field in the app. Set the backend address once when building
the web bundle (or leave it blank when the app is served by the same server):

```powershell
$env:VITE_API_URL = "http://10.0.0.5:3001"   # address printed by npm start
npm run android:sync
```

On macOS/Linux: `VITE_API_URL=http://10.0.0.5:3001 npm run android:sync`.
For phone browser testing without building the native app, run `npm run dev:lan` and
open the printed network URL on the phone.

**Build & install the APK**

```bash
npm run assets          # regenerate the Pip icon and splash images (optional)
npm run android:sync    # rebuild dist/ (using VITE_API_URL if set) and sync into android/
npm run android:open    # open the Android project in Android Studio
```

In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**, then install the
resulting APK on the phone (enable "Install unknown apps" when prompted), or use
**Run** with USB debugging enabled.

The Android WebView uses `androidScheme: "http"` and `cleartext: true` in
`capacitor.config.ts` so it can reach a LAN `http://` server during local/home use.
For public distribution, host the backend over HTTPS, point the app at that URL, and
set `cleartext: false` and `allowMixedContent: false`.

**How mobile sign-in works**: the backend supports both `HttpOnly` session cookies (web)
and `Authorization: Bearer` tokens (native WebView), returned on sign-up/sign-in. The
native app stores its token in the WebView's own storage and sends it on every request;
all progress reads/writes remain scoped to the authenticated student. CORS allows the
app's origin by default, or a comma-separated allowlist via `CORS_ORIGINS`.

## Deploy

This app needs a **long-running Node server** and a **persistent database**. It is not a
static-only site.

The backend uses `@libsql/client` and supports:
- a local SQLite file (default: `server/data/tables-galaxy.db`, or `DB_PATH`)
- a hosted Turso/libSQL database (`TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`)

**Free deploy (Render + Turso, persistent)**

1. Create a free Turso database at https://turso.tech and copy its database URL and auth token.
2. Repo is already pushed: `https://github.com/Pavithra-1685/Tables_Galaxy_Game.git`.
3. Open: `https://render.com/deploy?repo=https://github.com/Pavithra-1685/Tables_Galaxy_Game`
   (or Render: **New + → Blueprint** → select the repo).
4. Render reads `render.yaml`. Set the environment variables when prompted:
   - `TURSO_DATABASE_URL` = your Turso database URL (`libsql://...`)
   - `TURSO_AUTH_TOKEN` = your Turso auth token
5. Deploy on the free plan. After deploy, open the Render URL — it serves the built app and `/api`.

This keeps student accounts/progress persistent on the free tier because data lives in Turso (not on Render's ephemeral disk).

**Docker**

```bash
docker build -t tables-galaxy .
docker run -p 3001:3001 -v tables-galaxy-data:/data tables-galaxy
```

Open `http://localhost:3001`. The SQLite database is stored in the `/data` volume.

**Any Node host** (Railway/Fly/VM)

- Runtime: Node 22.18+ / 24+.
- Build: `npm ci && npm run build`
- Start: `node server/index.ts`
- Set `HOST=0.0.0.0`, `PORT` (platform-provided), and either `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` or `DB_PATH` to a persistent local path.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the API server and Vite dev server together |
| `npm run dev:server` | Run only the API server (`node --watch`) |
| `npm run dev:web` | Run only the Vite dev server |
| `npm run dev:lan` | Start server + Vite bound to all interfaces for phone testing |
| `npm start` | Serve the API and the built frontend from one server |
| `npm run assets` | Regenerate the Android/web icon and splash images |
| `npm run android:sync` | Rebuild and sync the web app into the Android project |
| `npm run android:open` | Open the Android project in Android Studio |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run TypeScript checks only |
| `npm test` | Run unit and API tests with Vitest |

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

## Student accounts, authentication & authorization

Children sign in with a **name + 4-digit PIN** (no email required). On the sign-in screen
they can switch to **Create account**, choose a name and a 4-number PIN (confirmed once),
and are signed in automatically. The on-screen keypad and the keyboard both work.

- **Authentication (`server/auth.ts`, `server/app.ts`)**: PINs are hashed with `scrypt`
  and a random salt; a successful sign-in issues an opaque, random session token stored
  as a SHA-256 hash in SQLite and sent as an `HttpOnly; SameSite=Lax` cookie. Sessions
  expire after 30 days; **Sign out** deletes the session immediately. Failed sign-ins are
  throttled (10 tries per 5 minutes per name/IP) to discourage PIN guessing.
- **Authorization**: every `/api/progress` read and write is tied to the authenticated
  session's `student_id`. A student can only read and update their own memories, level
  stars, and session log — there is no way to view or overwrite another account's data.
  Invalid or missing sessions get `401`.
- **No usage limits**: accounts have no daily question, time, level, or star caps. Each
  student keeps their own full progress and analytics.
- **Migration**: if this browser still has progress from the older browser-only version
  (`tables-galaxy-adventure-v3`), the first new account created on that device imports it
  once and the old key is removed so it never leaks to a second student.

A 4-digit PIN is a kid-friendly convenience, not a strong password — use this on a
trusted home or supervised classroom device.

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
    Header.tsx               Brand, tabs, sound toggle, stars, account chip, sign out
    LoginView.tsx            Child-friendly name + 4-digit PIN sign-in / sign-up
    Mascot.tsx / OwlArt.tsx  Animated Pip mascot and speech bubble
    RocketArt.tsx            Rocket for the mission trail
    PlanetMap.tsx            Winding 40-level planet map
    TrainerSetup.tsx         Pick any operation and any two numbers
    QuizView.tsx             Live adaptive mission + numeric keypad
    ResultView.tsx           Stars, unlock notice, confetti, mistake review
    AnalyticsView.tsx        Simple parent/teacher summary, practice list, fact table
  hooks/
    useAuth.ts               Session state, sign-up, sign-in, sign-out
    useLearning.ts           Per-student progress loaded from and saved to the API
  lib/
    api.ts                   Typed fetch client for the backend
    adventure.ts             Levels, memory, online selection, analytics
    store.ts                 One-time migration of old browser-only progress
    sound.ts / speech.ts     Persisted audio switch, chimes, speech
    adventure.test.ts / sound.test.ts
server/
  index.ts                   Server entry point (PORT, HOST, DB_PATH, CORS_ORIGINS)
  app.ts                     HTTP API, CORS, static file serving, validation
  auth.ts                    PIN hashing, cookies + bearer tokens, login throttling
  db.ts                      SQLite schema and queries
  validation.ts              Saved-progress shape checks
  auth.test.ts               API authentication, CORS, and isolation tests
capacitor.config.ts          Android app id, scheme, cleartext LAN access
assets/                      Source icon.svg + icon.png / splash.png for Android
public/                      Web icon.png, icon-512.png, manifest.webmanifest
scripts/generate-assets.mjs  Rasterizes icon and splash with sharp
android/                     Generated Capacitor Android Studio project
```

Accounts, sessions, and per-student progress are stored in SQLite at
`server/data/tables-galaxy.db` (override with `DB_PATH`). The sound switch is saved
per browser under `tables-galaxy-sound` in `localStorage`. Use **Reset progress** in
the Analytics tab to clear the signed-in student's stars, unlocks, memories, and analytics.

## Next steps (ideas for later)

- Parent dashboard across multiple children and optional password reset
- Badge collections and unlockable mascot outfits
- Exportable progress reports (PDF/CSV) for teachers
