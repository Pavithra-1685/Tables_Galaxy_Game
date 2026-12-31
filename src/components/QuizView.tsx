import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Mascot, type MascotMood } from './Mascot'
import { PlanetArt } from './PlanetArt'
import { RocketArt } from './RocketArt'
import { planetTheme } from '../lib/planetThemes'
import {
  FAMILIAR_LEVELS,
  OP_SYMBOL,
  PLANETS,
  REASON_LABELS,
  factKey,
  formatFact,
  levelSpec,
  poolForLevel,
  poolForTrainer,
  questionCue,
  selectNextQuestion,
  starsForScore,
  updateMemoryWithAnswer,
  updateRetryQueue,
  type Candidate,
  type RetryItem,
} from '../lib/adventure'
import { playSound } from '../lib/sound'
import { isSpeechAvailable, speak, speakSymbol } from '../lib/speech'
import type { AnswerRecord, FactMemory, Question, SessionConfig, SessionResult } from '../types'

const CHEERS = ['Brilliant!', 'Spot on!', 'Super flying!', 'You got it!']
const MAX_DIGITS = 5

interface SessionLive {
  answers: AnswerRecord[]
  memories: Record<string, FactMemory>
  retryQueue: RetryItem[]
  question: Question
  pool: Candidate[]
}

interface QuizViewProps {
  config: SessionConfig
  onComplete: (result: SessionResult) => void
  onExit: (answers: AnswerRecord[]) => void
}

function initialLive(config: SessionConfig): SessionLive {
  const pool = config.seed
    ? poolForTrainer(config.seed.op, config.seed.a, config.seed.b)
    : poolForLevel(levelSpec(config.levelId ?? 1))
  const question =
    config.seed ??
    selectNextQuestion({
      memories: config.memories,
      pool,
      seenKeys: new Set(),
      retryQueue: [],
      answeredCount: 0,
      recentAccuracy: 1,
      familiarRun: 0,
      now: Date.now(),
      levelId: config.levelId,
    })
  return { answers: [], memories: config.memories, retryQueue: [], question, pool }
}

function streakFrom(answers: readonly AnswerRecord[]): { streak: number; best: number } {
  let streak = 0
  let best = 0
  for (const answer of answers) {
    streak = answer.correct ? streak + 1 : 0
    best = Math.max(best, streak)
  }
  return { streak, best }
}

function hintFor(q: Question): string {
  switch (q.op) {
    case 'add':
      return `Start at ${q.a} and count on ${q.b}: ${q.a} + 1 = ${q.a + 1}, then keep going ${q.b} steps.`
    case 'sub':
      return `Start at ${q.a} and count back ${q.b} steps — or ask: ${q.b} + ? = ${q.a}.`
    case 'mul':
      return `${q.b} groups of ${q.a}: add ${q.a} together ${q.b} times.`
    case 'div':
      return `Ask: ${q.b} times what equals ${q.a}? (${q.b} × ${q.answer} = ${q.a})`
  }
}

export function QuizView({ config, onComplete, onExit }: QuizViewProps) {
  const [live, setLive] = useState<SessionLive>(() => initialLive(config))
  const [draft, setDraft] = useState('')
  const [showFeedback, setShowFeedback] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [mood, setMood] = useState<MascotMood>('idle')
  const [message, setMessage] = useState(() => questionCue(initialLive(config).question))

  const startedAt = useRef(Date.now())
  const questionStartedAt = useRef(Date.now())
  const liveRef = useRef(live)
  liveRef.current = live
  const feedbackRef = useRef(showFeedback)
  feedbackRef.current = showFeedback
  const draftRef = useRef(draft)
  draftRef.current = draft

  const { answers, question } = live
  const { streak } = streakFrom(answers)
  const correctSoFar = answers.filter((a) => a.correct).length
  const answeredCorrectly = draft !== '' && Number(draft) === question.answer
  const questionNumber = answers.length + 1
  const progressPercent = ((answers.length + (showFeedback ? 1 : 0)) / config.count) * 100
  const levelTitle = config.levelId !== null ? levelSpec(config.levelId).name : 'Any-numbers drill'
  const planet = config.levelId !== null ? levelSpec(config.levelId).planet : null
  const theme = planet !== null ? planetTheme(planet) : null
  const remaining = Math.max(0, config.count - answers.length - (showFeedback ? 1 : 0))

  function submit() {
    const current = liveRef.current
    if (feedbackRef.current || draftRef.current === '') return
    const q = current.question
    const given = Number(draftRef.current)
    const correct = given === q.answer
    const now = Date.now()
    const record: AnswerRecord = {
      question: q,
      given,
      correct,
      responseMs: Math.max(100, now - questionStartedAt.current),
      familiarityAtAsk: q.familiarity,
      reason: q.reason,
    }
    const nextAnswers = [...current.answers, record]
    const nextMemories = updateMemoryWithAnswer(current.memories, record, now)
    const nextRetryQueue = updateRetryQueue(current.retryQueue, q, correct, nextAnswers.length)

    playSound(correct ? 'correct' : 'wrong')
    setMood(correct ? 'happy' : 'oops')
    const cheer = CHEERS[(current.answers.length + streak) % CHEERS.length]
    const line = correct
      ? cheer
      : `Almost! ${formatFact(q.op, q.a, q.b)} = ${q.answer}. Let’s try again soon!`
    setMessage(line)
    if (correct) speak(cheer)

    setLive({ ...current, answers: nextAnswers, memories: nextMemories, retryQueue: nextRetryQueue })
    setShowFeedback(true)
    setShowHint(false)
  }

  function advance() {
    if (!feedbackRef.current) return
    const current = liveRef.current
    const nextAnswers = current.answers
    if (nextAnswers.length >= config.count) {
      const correct = nextAnswers.filter((a) => a.correct).length
      const percent = Math.round((correct / nextAnswers.length) * 100)
      playSound('win')
      speak(`Mission complete! ${correct} out of ${nextAnswers.length} correct.`)
      onComplete({
        mode: config.mode,
        levelId: config.levelId,
        op: config.op,
        answers: nextAnswers,
        correct,
        total: nextAnswers.length,
        bestStreak: streakFrom(nextAnswers).best,
        stars: starsForScore(percent),
        elapsedSeconds: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
      })
      return
    }

    const recent = nextAnswers.slice(-4)
    const familiarRun = nextAnswers
      .slice(-2)
      .every((a) => FAMILIAR_LEVELS.includes(a.familiarityAtAsk))
      ? 2
      : 0
    const seenKeys = new Set(nextAnswers.map((a) => factKey(a.question.op, a.question.a, a.question.b)))
    const nextQuestion = selectNextQuestion({
      memories: current.memories,
      pool: current.pool,
      seenKeys,
      retryQueue: current.retryQueue,
      answeredCount: nextAnswers.length,
      recentAccuracy: recent.filter((a) => a.correct).length / recent.length,
      familiarRun,
      lastKey: factKey(current.question.op, current.question.a, current.question.b),
      now: Date.now(),
      levelId: config.levelId,
    })
    setLive({ ...current, question: nextQuestion })
    setDraft('')
    setShowFeedback(false)
    setShowHint(false)
    setMood('idle')
    setMessage(questionCue(nextQuestion))
    questionStartedAt.current = Date.now()
  }

  function pressDigit(digit: string) {
    if (feedbackRef.current) return
    playSound('tap')
    setDraft((prev) => (prev.length < MAX_DIGITS ? prev + digit : prev))
  }

  function pressBackspace() {
    if (feedbackRef.current) return
    playSound('tap')
    setDraft((prev) => prev.slice(0, -1))
  }

  function toggleHint() {
    playSound('hint')
    const next = !showHint
    setShowHint(next)
    setMood(next ? 'thinking' : 'idle')
    setMessage(next ? 'Here’s a little help!' : questionCue(question))
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter') {
        event.preventDefault()
        if (feedbackRef.current) advance()
        else submit()
        return
      }
      if (feedbackRef.current) return
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault()
        pressDigit(event.key)
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        pressBackspace()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  return (
    <div
      className="view session-view"
      style={
        theme
          ? ({ '--world-tint': theme.tint, '--world-soft': theme.soft, '--world-accent': theme.accent } as CSSProperties)
          : undefined
      }
    >
      <div className="session-top">
        <button type="button" className="btn btn-ghost" onClick={() => onExit(liveRef.current.answers)}>
          ← Quit
        </button>
        <span className="eyebrow session-place">
          {theme ? theme.name : 'Any-numbers drill'}
          <span className="session-subtitle">
            {planet !== null ? `${PLANETS[planet].icon} ` : ''}{levelTitle}
          </span>
        </span>
        <div className="session-stats">
          <span className="pill">★ {correctSoFar}</span>
          {streak >= 2 && <span className="pill pill-streak">{streak} in a row</span>}
          <span className="pill pill-neutral">{remaining} left · {questionNumber}/{config.count}</span>
        </div>
      </div>

      <div className="mission-trail">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={answers.length + (showFeedback ? 1 : 0)}
          aria-valuemin={0}
          aria-valuemax={config.count}
          aria-label="Mission progress"
        >
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <span className="rocket-holder" style={{ left: `${Math.min(94, Math.max(3, progressPercent))}%` }}>
          <RocketArt />
        </span>
      </div>

      <div className="game-stage">
        <Mascot
          mood={mood}
          message={message}
          size="small"
          onTapMessage="You can do it! Keep flying!"
        />

        <div className="game-question-area">
          <section className="card question-card" aria-live="polite">
            <div className="question-banner" aria-hidden="true">
              {planet !== null && <PlanetArt index={planet} className="question-scene-art" />}
              <span className="question-banner-label">{theme ? theme.world : 'Free practice'}</span>
              <span className="question-banner-stars">✦ ✦ ✦</span>
            </div>

            <div className="question-body" key={question.id}>
              {showFeedback && answeredCorrectly && (
                <span className="star-burst" aria-hidden="true">+1 ★</span>
              )}
              <span className={`reason-badge reason-${question.reason}`}>
                {REASON_LABELS[question.reason]}
              </span>
              <p className="question-label">What is</p>
              <div className="question-equation">
                <span>{question.a}</span>
                <span className="op">{OP_SYMBOL[question.op]}</span>
                <span>{question.b}</span>
                <span className="equals">= ?</span>
              </div>
              {isSpeechAvailable() && (
                <button
                  type="button"
                  className="btn btn-small btn-ghost hear-btn"
                  onClick={() => speak(speakSymbol(OP_SYMBOL[question.op], question.a, question.b))}
                >
                  Hear question
                </button>
              )}

              <div className={`answer-display ${showFeedback ? (answeredCorrectly ? 'answer-correct' : 'answer-wrong') : ''}`}>
                <span className="answer-value">{draft || '?'}</span>
                {!showFeedback && <span className="answer-caret" aria-hidden="true">_</span>}
              </div>
            </div>

            <div className="keypad" role="group" aria-label="Number pad">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  className="key-btn"
                  disabled={showFeedback}
                  onClick={() => pressDigit(digit)}
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                className="key-btn key-minor"
                disabled={showFeedback || draft === ''}
                onClick={pressBackspace}
                aria-label="Erase last digit"
              >
                ⌫
              </button>
              <button
                type="button"
                className="key-btn"
                disabled={showFeedback}
                onClick={() => pressDigit('0')}
              >
                0
              </button>
              <button
                type="button"
                className="key-btn key-check"
                disabled={showFeedback || draft === ''}
                onClick={submit}
              >
                ✓
              </button>
            </div>

            {!showFeedback && (
              <div className="hint-area">
                <button type="button" className="btn btn-small btn-ghost hint-btn" onClick={toggleHint}>
                  {showHint ? 'Hide hint' : 'Ask Pip for a hint'}
                </button>
                {showHint && (
                  <div className="hint-box">
                    <p>{hintFor(question)}</p>
                  </div>
                )}
              </div>
            )}

            {showFeedback && (
              <div
                className={`feedback-banner ${answeredCorrectly ? 'feedback-good' : 'feedback-try'}`}
                role="status"
              >
                <span className="feedback-spark" aria-hidden="true">{answeredCorrectly ? '★ ✦ ★' : '✦'}</span>
                <div>
                  <strong>
                    {answeredCorrectly ? 'Brilliant! ' : 'Almost! '}
                  </strong>
                  {answeredCorrectly ? (
                    <span>{formatFact(question.op, question.a, question.b)} = {question.answer}</span>
                  ) : (
                    <span>
                      {formatFact(question.op, question.a, question.b)} = <strong>{question.answer}</strong> — Pip will ask this again soon
                    </span>
                  )}
                </div>
                <button type="button" className="btn btn-primary" onClick={advance}>
                  {answers.length >= config.count ? 'See results →' : 'Next →'}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      <p className="keyboard-tip">Tip: type the answer on your keyboard, press Enter to check and continue.</p>
    </div>
  )
}
