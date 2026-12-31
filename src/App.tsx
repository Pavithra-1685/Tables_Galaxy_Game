import { useEffect, useState } from 'react'
import { AnalyticsView } from './components/AnalyticsView'
import { GalaxyBackdrop } from './components/GalaxyBackdrop'
import { GalaxyMapView } from './components/GalaxyMapView'
import { GameMenu } from './components/GameMenu'
import { Header, type NavKey } from './components/Header'
import { HomeView } from './components/HomeView'
import { LoginView } from './components/LoginView'
import { Mascot } from './components/Mascot'
import { PracticeView } from './components/PracticeView'
import { ProfileView } from './components/ProfileView'
import { QuizView } from './components/QuizView'
import { ResultView } from './components/ResultView'
import { TrainerSetup } from './components/TrainerSetup'
import { useAuth } from './hooks/useAuth'
import { useLearning } from './hooks/useLearning'
import { TOTAL_LEVELS, currentLevel, levelSpec, totalStars } from './lib/adventure'
import { readMochiMotion, saveMochiMotion, type MochiMotion } from './lib/motion'
import { PRACTICE_DEFAULTS, makePracticeSeed } from './lib/practice'
import { isSoundEnabled, playSound, setSoundEnabled } from './lib/sound'
import type { AnswerRecord, Operation, Question, SessionConfig, SessionResult } from './types'
import type { Student } from './lib/api'

type MenuView = 'home' | 'map' | 'profile' | 'practice' | 'trainer'
type View = MenuView | 'session' | 'result'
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
          <Mascot mood="loading" message="Getting Mochi ready…" size="medium" showSpeech />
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
  const [nav, setNav] = useState<NavKey>('home')
  const [view, setView] = useState<View>('home')
  const [lastMenu, setLastMenu] = useState<MenuView>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [config, setConfig] = useState<SessionConfig | null>(null)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const [mochiMotion, setMochiMotion] = useState<MochiMotion>(() => readMochiMotion())
  const nextLevel = currentLevel(state)

  useEffect(() => {
    document.documentElement.dataset.mochiMotion = mochiMotion
  }, [mochiMotion])

  function handleMotionChange(motion: MochiMotion) {
    setMochiMotion(motion)
    saveMochiMotion(motion)
  }

  const stars = totalStars(state)

  function navigate(next: NavKey) {
    playSound('tap')
    setMenuOpen(false)
    setNav(next)
    if (next === 'analytics') return
    setView(next)
    setLastMenu(next)
  }

  /** Start the current unlocked adventure level (or Level 1 for a new player). */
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
    setMenuOpen(false)
    setNav('home')
    setLastMenu(view === 'map' ? 'map' : 'home')
    setView('session')
  }

  /** Independent practice: never affects adventure levels or stars. */
  function startPracticeSession(sessionConfig: SessionConfig, menu: MenuView) {
    setConfig(sessionConfig)
    setSessionKey((key) => key + 1)
    setMenuOpen(false)
    setNav('profile')
    setLastMenu(menu)
    setView('session')
  }

  function startPracticeCategory(op: Operation) {
    playSound('tap')
    const [a, b] = PRACTICE_DEFAULTS[op]
    startPracticeSession({
      mode: 'trainer',
      levelId: null,
      op,
      count: TRAINER_QUESTIONS,
      memories: state.memories,
      seed: makePracticeSeed(op, a, b),
    }, 'practice')
  }

  function startTrainer(seed: Question) {
    playSound('tap')
    startPracticeSession({
      mode: 'trainer',
      levelId: null,
      op: seed.op,
      count: TRAINER_QUESTIONS,
      memories: state.memories,
      seed,
    }, 'trainer')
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
    setView(lastMenu)
  }

  function handleReset() {
    if (window.confirm(`Reset all stars, level unlocks, question memories, and analytics for ${student.name}?`)) {
      reset()
      setView('home')
      setNav('home')
    }
  }

  async function handleSignOut() {
    try {
      await onSignOut()
    } catch {
      window.alert('Could not sign out right now. Please check your connection and try again.')
    }
  }

  const backLabel = lastMenu === 'map' ? 'Galaxy map'
    : lastMenu === 'profile' ? 'Profile'
      : lastMenu === 'practice' ? 'Practice'
        : lastMenu === 'trainer' ? 'Practice'
          : 'Main menu'

  const showBack = nav === 'analytics' || (view !== 'home' && view !== 'map' && view !== 'profile')

  return (
    <div className="app-shell">
      <GalaxyBackdrop />
      <Header
        stars={stars}
        soundOn={soundOn}
        onToggleSound={onToggleSound}
        studentName={student.name}
        onNavigate={navigate}
        menuOpen={menuOpen}
        onToggleMenu={() => { playSound('tap'); setMenuOpen((open) => !open) }}
        onBack={showBack ? () => {
          playSound('tap')
          setMenuOpen(false)
          if (nav === 'analytics') navigate('home')
          else setView(lastMenu)
        } : undefined}
        backLabel={nav === 'analytics' ? 'Main menu' : backLabel}
        hideAvatar={view === 'home'}
      />

      {menuOpen && (
        <GameMenu
          studentName={student.name}
          stars={stars}
          soundOn={soundOn}
          currentLevel={nextLevel}
          motion={mochiMotion}
          onMotionChange={handleMotionChange}
          onToggleSound={onToggleSound}
          onNavigate={navigate}
          onSignOut={() => void handleSignOut()}
          onClose={() => setMenuOpen(false)}
        />
      )}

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
        ) : nav === 'analytics' ? (
          <AnalyticsView state={state} onReset={handleReset} />
        ) : (
          <>
            {view === 'home' && (
              <HomeView
                name={student.name}
                state={state}
                motion={mochiMotion}
                onMotionChange={handleMotionChange}
                onStartAdventure={() => startLevel(nextLevel)}
                onExplore={() => navigate('map')}
                onPractice={() => {
                  playSound('tap')
                  setView('practice')
                  setLastMenu('practice')
                }}
              />
            )}

            {view === 'map' && (
              <GalaxyMapView state={state} onPlayLevel={startLevel} onHome={() => navigate('home')} />
            )}

            {view === 'profile' && (
              <ProfileView
                name={student.name}
                state={state}
                onPractice={() => {
                  playSound('tap')
                  setView('practice')
                  setLastMenu('practice')
                }}
                onHome={() => navigate('home')}
              />
            )}

            {view === 'practice' && (
              <PracticeView
                onSelect={startPracticeCategory}
                onCustom={() => { playSound('tap'); setView('trainer'); setLastMenu('trainer') }}
                onBack={() => navigate('profile')}
              />
            )}

            {view === 'trainer' && (
              <TrainerSetup
                onStart={startTrainer}
                onBack={() => { setView('practice'); setLastMenu('practice') }}
              />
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
                  if (result.mode === 'level' && result.levelId !== null) startLevel(result.levelId)
                  else if (config) {
                    setSessionKey((key) => key + 1)
                    setView('session')
                  }
                }}
                onHome={() => navigate(result.mode === 'trainer' ? 'profile' : 'map')}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}
