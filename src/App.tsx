import { useState } from 'react'
import { AnalyticsView } from './components/AnalyticsView'
import { Header, type AppTab } from './components/Header'
import { LearnView } from './components/LearnView'
import { Mascot } from './components/Mascot'
import { QuizView } from './components/QuizView'
import { ResultView } from './components/ResultView'
import { useLearning } from './hooks/useLearning'
import { playSound, setSoundEnabled } from './lib/sound'
import { TABLES } from './types'
import type { SessionConfig, SessionResult } from './types'

type View = 'home' | 'learn' | 'session' | 'result'
const QUESTIONS_PER_MISSION = 10

export default function App() {
  const { state, addSession, reset } = useLearning()
  const [tab, setTab] = useState<AppTab>('play')
  const [view, setView] = useState<View>('home')
  const [browseTable, setBrowseTable] = useState(2)
  const [tableInput, setTableInput] = useState('2')
  const [inputError, setInputError] = useState('')
  const [soundOn, setSoundOn] = useState(true)
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const progress = state.progress
  const totalStars = Object.values(progress.tables).reduce((sum, stat) => sum + stat.stars, 0)
  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0

  function toggleSound() {
    const next = !soundOn
    setSoundEnabled(next)
    setSoundOn(next)
    if (next) playSound('tap')
  }

  function changeTab(next: AppTab) {
    playSound('tap')
    setTab(next)
    if (next === 'play' && view === 'session') setView('home')
  }

  function startSession(tables: number[] = [...TABLES]) {
    playSound('tap')
    setConfig({
      mode: 'practice',
      tables,
      memories: state.memories,
      questionCount: QUESTIONS_PER_MISSION,
    })
    setSessionKey((key) => key + 1)
    setTab('play')
    setView('session')
  }

  function handleComplete(sessionResult: SessionResult) {
    addSession(sessionResult)
    setResult(sessionResult)
    setView('result')
  }

  function handleReset() {
    if (window.confirm('Reset all stars, question memories, and analytics on this device?')) {
      reset()
    }
  }

  function parsedTable(raw: string): number | null {
    const value = Number(raw.trim())
    return Number.isInteger(value) && value >= 2 && value <= 12 ? value : null
  }

  function stepTable(delta: number) {
    const current = parsedTable(tableInput) ?? browseTable
    const next = Math.min(12, Math.max(2, current + delta))
    setTableInput(String(next))
    setInputError('')
    playSound('tap')
  }

  function openTable(explicit?: number) {
    const next = explicit ?? parsedTable(tableInput)
    if (next === null) {
      setInputError('Enter a number from 2 to 12.')
      return
    }
    setInputError('')
    setTableInput(String(next))
    setBrowseTable(next)
    playSound('tap')
    setView('learn')
  }

  return (
    <div className="app-shell">
      <Header
        stars={totalStars}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        activeTab={tab}
        onTabChange={changeTab}
        onBack={tab === 'play' && (view === 'learn' || view === 'result') ? () => setView('home') : undefined}
      />

      <main className="app-main">
        {tab === 'analytics' ? (
          <AnalyticsView state={state} selectedTables={[...TABLES]} onReset={handleReset} />
        ) : (
          <>
            {view === 'home' && (
              <div className="view home-view">
                <section className="hero card home-hero">
                  <Mascot
                    mood="idle"
                    message="Hi, I’m Pip! Ready to play?"
                    size="large"
                    onTapMessage="Tap Start mission and let’s fly! 🚀"
                  />
                  <div className="hero-copy">
                    <span className="eyebrow">Pip’s multiplication adventure</span>
                    <h2>Let’s learn times tables!</h2>
                    <p>
                      Pip remembers every answer and picks questions that help you learn what
                      you don’t know yet. No options — just type your answer!
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary btn-large start-button"
                      onClick={() => startSession()}
                    >
                      🚀 Start mission
                    </button>
                    <div className="home-links">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          playSound('tap')
                          setView('learn')
                        }}
                      >
                        📖 Browse a table
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => changeTab('analytics')}
                      >
                        📊 For parents & teachers
                      </button>
                    </div>
                    {progress.totalSessions > 0 && (
                      <p className="home-progress">
                        ★ {totalStars} stars · {progress.totalSessions}{' '}
                        {progress.totalSessions === 1 ? 'mission' : 'missions'} · {overallAccuracy}% accuracy
                      </p>
                    )}
                  </div>
                </section>

                <section className="card pick-table-card" aria-labelledby="pick-table-title">
                  <div className="pick-table-head">
                    <span className="eyebrow">Learn one table</span>
                    <h3 id="pick-table-title">Pick or enter a number (2–12)</h3>
                  </div>
                  <div className="table-entry-row">
                    <div className="number-stepper" role="group" aria-label="Table number">
                      <button
                        type="button"
                        onClick={() => stepTable(-1)}
                        aria-label="Smaller number"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={2}
                        max={12}
                        value={tableInput}
                        aria-label="Table number (2 to 12)"
                        onChange={(e) => {
                          setTableInput(e.target.value)
                          setInputError('')
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') openTable()
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => stepTable(1)}
                        aria-label="Larger number"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => openTable()}
                    >
                      Learn {parsedTable(tableInput) ?? browseTable}× table →
                    </button>
                  </div>
                  {inputError && <p className="input-error" role="alert">{inputError}</p>}
                  <div className="pick-table-chips" role="group" aria-label="Quick table pick">
                    {TABLES.map((t) => (
                      <button key={t} type="button" className="chip" onClick={() => openTable(t)}>
                        {t}×
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {view === 'learn' && (
              <LearnView
                table={browseTable}
                memories={state.memories}
                onChangeTable={(table) => {
                  setBrowseTable(table)
                  setTableInput(String(table))
                }}
                onPractice={(table) => startSession([table])}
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
                onRetry={() => startSession(result.tables)}
                onLearnTable={(table) => {
                  setBrowseTable(table)
                  setView('learn')
                }}
                onHome={() => setView('home')}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}
