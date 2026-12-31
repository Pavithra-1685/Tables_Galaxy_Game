import { useEffect, useState } from 'react'
import { AnalyticsView } from './components/AnalyticsView'
import { Header, type AppTab } from './components/Header'
import { LoginView } from './components/LoginView'
import { Mascot } from './components/Mascot'
import { PlanetMap } from './components/PlanetMap'
import { QuizView } from './components/QuizView'
import { ResultView } from './components/ResultView'
import { TrainerSetup } from './components/TrainerSetup'
import { useAuth } from './hooks/useAuth'
import { useLearning } from './hooks/useLearning'
import { TOTAL_LEVELS, levelSpec, totalStars } from './lib/adventure'
import { isSoundEnabled, playSound, setSoundEnabled } from './lib/sound'
import type { AnswerRecord, Question, SessionConfig, SessionResult } from './types'
import type { Student } from './lib/api'

type View = 'map' | 'trainer' | 'session' | 'result'
const TRAINER_QUESTIONS = 6

export default function App() {
  const { student, loading, signUp, logIn, logOut } = useAuth()
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled())
  const [entrySuccess, setEntrySuccess] = useState(false)

  useEffect(() => {
    if (student) setEntrySuccess(false)
  }, [student])

  function toggleSound() {
    const next = !soundOn
    setSoundEnabled(next)
    setSoundOn(next)
  }

  /** Brief celebration beat before the game main menu opens. */
  async function celebrateEntry() {
    playSound('win')
    setEntrySuccess(true)
    await new Promise((resolve) => window.setTimeout(resolve, 700))
  }

  if (loading) {
    return (
      <div className="login-shell game-entry">
        <div className="card login-loading" role="status">
          <Mascot mood="loading" message="Warming up the starship…" size="medium" showSpeech />
          <p>Getting your space account ready…</p>
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <LoginView
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onSignUp={(name, pin) => signUp(name, pin, celebrateEntry)}
        onLogIn={(name, pin) => logIn(name, pin, celebrateEntry)}
        success={entrySuccess}
      />
    )
  }

  return (
    <LearningApp
      key={student.id}
      student={student}
      soundOn={soundOn}
      onToggleSound={toggleSound}
      onSignOut={logOut}
    />
  )
}

interface LearningAppProps {
  student: Student
  soundOn: boolean
  onToggleSound: () => void
  onSignOut: () => Promise<void>
}

function LearningApp({ student, soundOn, onToggleSound, onSignOut }: LearningAppProps) {
  const { state, ready, syncError, addSession, reset } = useLearning(student.id)
  const [tab, setTab] = useState<AppTab>('play')
  const [view, setView] = useState<View>('map')
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const stars = totalStars(state)

  function changeTab(next: AppTab) {
    playSound('tap')
    setTab(next)
    if (next === 'play' && view === 'session') setView('map')
  }

  function startLevel(levelId: number) {
    const spec = levelSpec(levelId)
    playSound('tap')
    setConfig({
      mode: 'level',
      levelId: spec.id,
      op: spec.op,
      count: spec.count,
      memories: state.memories,
    })
    setSessionKey((key) => key + 1)
    setTab('play')
    setView('session')
  }

  function startTrainer(seed: Question) {
    playSound('tap')
    setConfig({
      mode: 'trainer',
      levelId: null,
      op: seed.op,
      count: TRAINER_QUESTIONS,
      memories: state.memories,
      seed,
    })
    setSessionKey((key) => key + 1)
    setTab('play')
    setView('session')
  }

  function handleComplete(sessionResult: SessionResult) {
    addSession({ ...sessionResult, finalized: true })
    setResult(sessionResult)
    setView('result')
  }

  function handleAbandon(answers: AnswerRecord[]) {
    if (answers.length > 0 && config) {
      const correct = answers.filter((a) => a.correct).length
      addSession({
        finalized: false,
        mode: config.mode,
        levelId: config.levelId,
        op: config.op,
        answers,
        correct,
        total: answers.length,
        bestStreak: 0,
        stars: 0,
        elapsedSeconds: 0,
      })
    }
    setView('map')
  }

  function handleReset() {
    if (window.confirm(`Reset all stars, level unlocks, question memories, and analytics for ${student.name}?`)) {
      reset()
      setView('map')
    }
  }

  async function handleSignOut() {
    try {
      await onSignOut()
    } catch {
      window.alert('Could not sign out right now. Please check your connection and try again.')
    }
  }

  return (
    <div className="app-shell">
      <Header
        stars={stars}
        soundOn={soundOn}
        onToggleSound={onToggleSound}
        activeTab={tab}
        onTabChange={changeTab}
        onBack={tab === 'play' && view !== 'map' ? () => setView('map') : undefined}
        backLabel="Map"
        studentName={student.name}
        onSignOut={() => void handleSignOut()}
      />

      <main className="app-main">
        {syncError && (
          <div className="sync-error" role="alert">
            {syncError}
          </div>
        )}

        {!ready ? (
          <div className="card login-loading" role="status">
            <Mascot mood="thinking" message="Charting your planet trail…" size="medium" showSpeech />
            <p>Loading {student.name}’s planet trail…</p>
          </div>
        ) : tab === 'analytics' ? (
          <AnalyticsView state={state} onReset={handleReset} />
        ) : (
          <>
            {view === 'map' && (
              <PlanetMap
                state={state}
                onPlayLevel={startLevel}
                onOpenTrainer={() => {
                  playSound('tap')
                  setView('trainer')
                }}
              />
            )}

            {view === 'trainer' && (
              <TrainerSetup onStart={startTrainer} onBack={() => setView('map')} />
            )}

            {view === 'session' && config && (
              <QuizView
                key={sessionKey}
                config={config}
                onComplete={handleComplete}
                onExit={handleAbandon}
              />
            )}

            {view === 'result' && result && (
              <ResultView
                result={result}
                nextLevelId={result.levelId !== null && result.levelId < TOTAL_LEVELS ? result.levelId + 1 : null}
                onNextLevel={startLevel}
                onRetry={() => {
                  if (result.levelId !== null) startLevel(result.levelId)
                  else if (config) {
                    setSessionKey((key) => key + 1)
                    setView('session')
                  }
                }}
                onHome={() => setView('map')}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}
