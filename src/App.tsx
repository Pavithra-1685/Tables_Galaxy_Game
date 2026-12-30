import { useState } from 'react'
import { AnalyticsView } from './components/AnalyticsView'
import { Header, type AppTab } from './components/Header'
import { PlanetMap } from './components/PlanetMap'
import { QuizView } from './components/QuizView'
import { ResultView } from './components/ResultView'
import { TrainerSetup } from './components/TrainerSetup'
import { useLearning } from './hooks/useLearning'
import { TOTAL_LEVELS, levelSpec, totalStars } from './lib/adventure'
import { isSoundEnabled, playSound, setSoundEnabled } from './lib/sound'
import type { AnswerRecord, Question, SessionConfig, SessionResult } from './types'

type View = 'map' | 'trainer' | 'session' | 'result'
const TRAINER_QUESTIONS = 6

export default function App() {
  const { state, addSession, reset } = useLearning()
  const [tab, setTab] = useState<AppTab>('play')
  const [view, setView] = useState<View>('map')
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled())
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const stars = totalStars(state)

  function toggleSound() {
    const next = !soundOn
    setSoundEnabled(next)
    setSoundOn(next)
  }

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
    if (window.confirm('Reset all stars, level unlocks, question memories, and analytics on this device?')) {
      reset()
      setView('map')
    }
  }

  return (
    <div className="app-shell">
      <Header
        stars={stars}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        activeTab={tab}
        onTabChange={changeTab}
        onBack={tab === 'play' && view !== 'map' ? () => setView('map') : undefined}
        backLabel="Map"
      />

      <main className="app-main">
        {tab === 'analytics' ? (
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
                onOpenAnalytics={() => changeTab('analytics')}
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
