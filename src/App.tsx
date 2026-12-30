import { useState } from 'react'
import { Header } from './components/Header'
import { LearnView } from './components/LearnView'
import { Mascot } from './components/Mascot'
import { QuizView } from './components/QuizView'
import { ResultView } from './components/ResultView'
import { TablePicker } from './components/TablePicker'
import { useProgress } from './hooks/useProgress'
import { playSound, setSoundEnabled } from './lib/sound'
import type { Mode, SessionConfig, SessionResult } from './types'

type View = 'home' | 'learn' | 'session' | 'result'

const MODES: Array<{ id: Mode; icon: string; title: string; description: string }> = [
  {
    id: 'learn',
    icon: '🪐',
    title: 'Explore',
    description: 'Visit a planet, skip-count with Pip, and tap facts to hear them.',
  },
  {
    id: 'practice',
    icon: '🎯',
    title: 'Play',
    description: 'Collect stars with hints and instant cheers from Pip.',
  },
  {
    id: 'quiz',
    icon: '🏆',
    title: 'Quiz',
    description: 'Fly a timed or relaxed mission, then review your answers.',
  },
]

export default function App() {
  const { progress, recordResult, resetProgress } = useProgress()
  const [view, setView] = useState<View>('home')
  const [mode, setMode] = useState<Mode>('learn')
  const [selectedTables, setSelectedTables] = useState<number[]>([2])
  const [questionCount, setQuestionCount] = useState(10)
  const [timed, setTimed] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const totalStars = Object.values(progress.tables).reduce((sum, stat) => sum + stat.stars, 0)
  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0

  const heroMessage =
    mode === 'learn'
      ? 'Pick a planet and I’ll show you its secrets!'
      : `Ready to fly around ${selectedTables.length === 1 ? `Planet ${selectedTables[0]}×` : `${selectedTables.length} planets`}?`

  function toggleSound() {
    const next = !soundOn
    setSoundEnabled(next)
    setSoundOn(next)
    if (next) playSound('tap')
  }

  function chooseMode(next: Mode) {
    playSound('tap')
    setMode(next)
    if (next === 'learn') setSelectedTables([selectedTables[0] ?? 2])
  }

  function startSession(override?: { mode: 'practice' | 'quiz'; tables: number[] }) {
    const sessionMode = override?.mode ?? (mode === 'learn' ? 'practice' : mode)
    const tables = override?.tables ?? selectedTables
    playSound('tap')
    setConfig({
      mode: sessionMode,
      tables,
      questionCount,
      timed: sessionMode === 'quiz' && timed,
    })
    setSessionKey((key) => key + 1)
    setView('session')
  }

  function handleComplete(sessionResult: SessionResult) {
    recordResult(sessionResult)
    setResult(sessionResult)
    setView('result')
  }

  function handleReset() {
    if (window.confirm('Reset all stars and scores on this device?')) {
      resetProgress()
    }
  }

  return (
    <div className="app-shell">
      <Header
        stars={totalStars}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onBack={view !== 'home' && view !== 'session' ? () => setView('home') : undefined}
      />

      <main className="app-main">
        {view === 'home' && (
          <div className="view home-view">
            <section className="hero card">
              <Mascot
                mood="idle"
                message={heroMessage}
                size="large"
                onTapMessage="Tap a planet, then let’s blast off together!"
              />
              <div className="hero-copy">
                <span className="eyebrow">Pip’s multiplication adventure</span>
                <h2>Blast off into times tables!</h2>
                <p>
                  Help Pip the astronaut owl collect stars by exploring planets and
                  answering multiplication questions. Tap Pip any time for a cheer!
                </p>
                <div className="hero-stats">
                  <div className="stat-box">
                    <span className="stat-value">★ {totalStars}</span>
                    <span className="stat-label">Stars earned</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">{progress.totalSessions}</span>
                    <span className="stat-label">Missions</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">{overallAccuracy}%</span>
                    <span className="stat-label">Accuracy</span>
                  </div>
                </div>
              </div>
            </section>

            <section aria-labelledby="mode-title">
              <h2 id="mode-title" className="section-title">Choose your mission</h2>
              <div className="mode-grid">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`mode-card card ${mode === m.id ? 'mode-active' : ''}`}
                    aria-pressed={mode === m.id}
                    onClick={() => chooseMode(m.id)}
                  >
                    <span className="mode-icon" aria-hidden="true">{m.icon}</span>
                    <strong>{m.title}</strong>
                    <span className="muted">{m.description}</span>
                  </button>
                ))}
              </div>
            </section>

            <TablePicker
              mode={mode}
              selected={selectedTables}
              onSelect={setSelectedTables}
              progress={progress}
            />

            {mode !== 'learn' && (
              <section className="card settings-bar" aria-label="Mission settings">
                <div className="setting">
                  <span>Questions</span>
                  <div className="segmented" role="group" aria-label="Number of questions">
                    {[5, 10, 15].map((count) => (
                      <button
                        key={count}
                        type="button"
                        className={questionCount === count ? 'active' : ''}
                        aria-pressed={questionCount === count}
                        onClick={() => {
                          playSound('tap')
                          setQuestionCount(count)
                        }}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                {mode === 'quiz' && (
                  <label className="toggle-setting">
                    <input
                      type="checkbox"
                      checked={timed}
                      onChange={(e) => setTimed(e.target.checked)}
                    />
                    <span>⏱️ Timed mission (20s per question)</span>
                  </label>
                )}
              </section>
            )}

            <div className="cta-row">
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={() =>
                  mode === 'learn'
                    ? (playSound('tap'), setView('learn'))
                    : startSession()
                }
              >
                {mode === 'learn'
                  ? `🪐 Explore Planet ${selectedTables[0]}×`
                  : `🚀 Launch ${mode} (${selectedTables.length} ${
                      selectedTables.length === 1 ? 'planet' : 'planets'
                    })`}
              </button>
              {progress.totalSessions > 0 && (
                <button type="button" className="btn btn-ghost" onClick={handleReset}>
                  Reset progress
                </button>
              )}
            </div>
          </div>
        )}

        {view === 'learn' && (
          <LearnView
            table={selectedTables[0] ?? 2}
            onChangeTable={(table) => setSelectedTables([table])}
            onPractice={(table) => startSession({ mode: 'practice', tables: [table] })}
            onBack={() => setView('home')}
          />
        )}

        {view === 'session' && config && (
          <QuizView
            key={sessionKey}
            config={config}
            onComplete={handleComplete}
            onExit={() => setView('home')}
          />
        )}

        {view === 'result' && result && (
          <ResultView
            result={result}
            onRetry={() => startSession({ mode: result.mode, tables: result.tables })}
            onLearnTable={(table) => {
              setSelectedTables([table])
              setMode('learn')
              setView('learn')
            }}
            onHome={() => setView('home')}
          />
        )}
      </main>
    </div>
  )
}
