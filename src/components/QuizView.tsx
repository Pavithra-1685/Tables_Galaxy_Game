import { useEffect, useRef, useState } from 'react'
import { Mascot, type MascotMood } from './Mascot'
import { RocketArt } from './RocketArt'
import {
  FAMILIAR_LEVELS,
  REASON_LABELS,
  factKey,
  questionCue,
  selectNextQuestion,
  updateMemoryWithAnswer,
  updateRetryQueue,
  type RetryItem,
} from '../lib/learningModel'
import { starsForScore } from '../lib/questions'
import { playSound } from '../lib/sound'
import { isSpeechAvailable, speak } from '../lib/speech'
import type { AnswerRecord, FactMemory, Question, SessionConfig, SessionResult } from '../types'

const CHEERS = ['Brilliant! 🎉', 'Spot on! ⭐', 'Super multiplying! 🚀', 'You got it! ✨']
const MAX_DIGITS = 3

interface SessionLive {
  answers: AnswerRecord[]
  memories: Record<string, FactMemory>
  retryQueue: RetryItem[]
  question: Question
}

interface QuizViewProps {
  config: SessionConfig
  onComplete: (result: SessionResult) => void
  onExit: () => void
}

function initialLive(config: SessionConfig): SessionLive {
  return {
    answers: [],
    memories: config.memories,
    retryQueue: [],
    question: selectNextQuestion({
      memories: config.memories,
      tables: config.tables,
      seenKeys: new Set(),
      retryQueue: [],
      answeredCount: 0,
      recentAccuracy: 1,
      familiarRun: 0,
      now: Date.now(),
    }),
  }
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

export function QuizView({ config, onComplete, onExit }: QuizViewProps) {
  const [live, setLive] = useState<SessionLive>(() => initialLive(config))
  const [draft, setDraft] = useState('')
  const [showFeedback, setShowFeedback] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [mood, setMood] = useState<MascotMood>('idle')
  const [message, setMessage] = useState(() => questionCue(initialLive(config).question))

  const startedAt = useRef(Date.now())
  const questionStartedAt = useRef(Date.now())

  const { answers, question } = live
  const { streak } = streakFrom(answers)
  const correctSoFar = answers.filter((a) => a.correct).length
  const answeredCorrectly = draft !== '' && Number(draft) === question.answer
  const questionNumber = answers.length + 1
  const progressPercent = ((answers.length + (showFeedback ? 1 : 0)) / config.questionCount) * 100
  const skipCounting = Array.from(
    { length: question.factorB },
    (_, i) => question.factorA * (i + 1),
  ).join(', ')

  function submit() {
    if (showFeedback || draft === '') return
    const given = Number(draft)
    const correct = given === question.answer
    const now = Date.now()
    const record: AnswerRecord = {
      question,
      given,
      correct,
      timedOut: false,
      responseMs: Math.max(100, now - questionStartedAt.current),
      familiarityAtAsk: question.familiarity,
      reason: question.reason,
    }
    const nextAnswers = [...answers, record]
    const nextMemories = updateMemoryWithAnswer(live.memories, record, now)
    const nextRetryQueue = updateRetryQueue(live.retryQueue, question, correct, nextAnswers.length)

    playSound(correct ? 'correct' : 'wrong')
    setMood(correct ? 'happy' : 'oops')
    const cheer = CHEERS[(answers.length + streak) % CHEERS.length]
    setMessage(
      correct
        ? cheer
        : `Almost! ${question.factorA} × ${question.factorB} = ${question.answer}. Let’s try again soon!`,
    )
    if (correct && isSpeechAvailable()) speak(cheer)

    setLive({ ...live, answers: nextAnswers, memories: nextMemories, retryQueue: nextRetryQueue })
    setShowFeedback(true)
    setShowHint(false)
  }

  function advance(current: SessionLive = live) {
    if (!showFeedback) return
    const nextAnswers = current.answers
    if (nextAnswers.length >= config.questionCount) {
      const correct = nextAnswers.filter((a) => a.correct).length
      const percent = Math.round((correct / nextAnswers.length) * 100)
      playSound('win')
      onComplete({
        mode: config.mode,
        tables: config.tables,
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
    const seenKeys = new Set(nextAnswers.map((a) => factKey(a.question.factorA, a.question.factorB)))
    const nextQuestion = selectNextQuestion({
      memories: current.memories,
      tables: config.tables,
      seenKeys,
      retryQueue: current.retryQueue,
      answeredCount: nextAnswers.length,
      recentAccuracy: recent.filter((a) => a.correct).length / recent.length,
      familiarRun,
      lastKey: factKey(current.question.factorA, current.question.factorB),
      now: Date.now(),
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
    if (showFeedback) return
    playSound('tap')
    setDraft((prev) => (prev.length < MAX_DIGITS ? prev + digit : prev))
  }

  function pressBackspace() {
    if (showFeedback) return
    playSound('tap')
    setDraft((prev) => prev.slice(0, -1))
  }

  function toggleHint() {
    playSound('hint')
    const next = !showHint
    setShowHint(next)
    if (next) {
      setMood('thinking')
      setMessage(`Count by ${question.factorA}s: ${skipCounting}...`)
    } else {
      setMood('idle')
      setMessage(questionCue(question))
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter') {
        event.preventDefault()
        if (showFeedback) advance()
        else submit()
        return
      }
      if (showFeedback) return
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
    <div className="view session-view">
      <div className="session-top">
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          ← Quit
        </button>
        <span className="eyebrow">Adaptive mission</span>
        <div className="session-stats">
          <span className="pill">★ {correctSoFar}</span>
          {streak >= 2 && <span className="pill pill-streak">🔥 {streak} in a row</span>}
          <span className="pill pill-neutral">
            {questionNumber} / {config.questionCount}
          </span>
        </div>
      </div>

      <div className="mission-trail" aria-hidden="true">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={answers.length + (showFeedback ? 1 : 0)}
          aria-valuemin={0}
          aria-valuemax={config.questionCount}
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
          onTapMessage={`Hint: count by ${question.factorA}s!`}
        />

        <div className="game-question-area">
          <section className="card question-card" aria-live="polite">
            {showFeedback && answeredCorrectly && (
              <span className="star-burst" aria-hidden="true">+1 ★</span>
            )}
            <span className={`reason-badge reason-${question.reason}`}>
              {REASON_LABELS[question.reason]}
            </span>
            <p className="question-label">What is</p>
            <div className="question-equation">
              <span>{question.factorA}</span>
              <span className="op">×</span>
              <span>{question.factorB}</span>
              <span className="equals">= ?</span>
            </div>
            {isSpeechAvailable() && (
              <button
                type="button"
                className="btn btn-small btn-ghost"
                onClick={() => speak(`${question.factorA} times ${question.factorB}`)}
              >
                🔊 Hear question
              </button>
            )}

            <div className={`answer-display ${showFeedback ? (answeredCorrectly ? 'answer-correct' : 'answer-wrong') : ''}`}>
              <span className="answer-value">{draft || '?'}</span>
              {!showFeedback && <span className="answer-caret" aria-hidden="true">_</span>}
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
                <button type="button" className="btn btn-small btn-ghost" onClick={toggleHint}>
                  {showHint ? 'Hide hint' : '💡 Ask Pip for a hint'}
                </button>
                {showHint && (
                  <div className="hint-box">
                    <p>
                      Count by {question.factorA}s: <strong>{skipCounting}</strong>
                    </p>
                    <p className="muted">
                      Or add {question.factorA} together {question.factorB} times.
                    </p>
                  </div>
                )}
              </div>
            )}

            {showFeedback && (
              <div
                className={`feedback-banner ${answeredCorrectly ? 'feedback-good' : 'feedback-try'}`}
                role="status"
              >
                <div>
                  <strong>
                    {answeredCorrectly ? 'Brilliant! 🎉 ' : 'Almost! '}
                  </strong>
                  {answeredCorrectly ? (
                    <span>{question.factorA} × {question.factorB} = {question.answer}</span>
                  ) : (
                    <span>
                      {question.factorA} × {question.factorB} = <strong>{question.answer}</strong> — Pip will ask this again soon
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => advance()}
                >
                  {answers.length >= config.questionCount ? 'See results →' : 'Next →'}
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
