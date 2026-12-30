import { useCallback, useEffect, useRef, useState } from 'react'
import { Mascot, type MascotMood } from './Mascot'
import { RocketArt } from './RocketArt'
import { REASON_LABELS } from '../lib/learningModel'
import { starsForScore } from '../lib/questions'
import { playSound } from '../lib/sound'
import { isSpeechAvailable, speak } from '../lib/speech'
import type { AnswerRecord, SessionConfig, SessionResult } from '../types'

const TIMER_MS = 20_000
const CHEERS = ['Brilliant! 🎉', 'Spot on! ⭐', 'Super multiplying! 🚀', 'You got it! ✨']

interface QuizViewProps {
  config: SessionConfig
  onComplete: (result: SessionResult) => void
  onExit: () => void
}

export function QuizView({ config, onComplete, onExit }: QuizViewProps) {
  const questions = config.questions
  const isPractice = config.mode === 'practice'
  const timed = config.timed && config.mode === 'quiz'

  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [remainingMs, setRemainingMs] = useState(TIMER_MS)
  const [mood, setMood] = useState<MascotMood>('idle')
  const [message, setMessage] = useState(`What is ${questions[0].factorA} × ${questions[0].factorB}?`)

  const answeredRef = useRef(false)
  const startedAt = useRef(Date.now())
  const questionStartedAt = useRef(Date.now())
  const nextTimer = useRef<number | null>(null)

  const question = questions[index]
  const answered = answeredRef.current
  const correctSoFar = answers.filter((a) => a.correct).length
  const feedback = isPractice && showFeedback
  const answeredCorrectly = selected === question.answer

  const advance = useCallback(
    (nextAnswers: AnswerRecord[], best: number) => {
      if (index + 1 >= questions.length) {
        const correct = nextAnswers.filter((a) => a.correct).length
        const percent = Math.round((correct / nextAnswers.length) * 100)
        playSound('win')
        onComplete({
          mode: config.mode,
          tables: config.tables,
          answers: nextAnswers,
          correct,
          total: nextAnswers.length,
          bestStreak: best,
          stars: starsForScore(percent),
          elapsedSeconds: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
        })
        return
      }

      const next = questions[index + 1]
      setIndex((i) => i + 1)
      setSelected(null)
      setShowFeedback(false)
      setShowHint(false)
      setRemainingMs(TIMER_MS)
      setMood('idle')
      setMessage(`Next mission: what is ${next.factorA} × ${next.factorB}?`)
      questionStartedAt.current = Date.now()
      answeredRef.current = false
    },
    [config.mode, config.tables, index, onComplete, questions],
  )

  const submit = useCallback(
    (given: number | null, timedOut = false) => {
      if (answeredRef.current) return
      answeredRef.current = true

      const current = questions[index]
      const correct = given === current.answer
      const nextStreak = correct ? streak + 1 : 0
      const best = Math.max(bestStreak, nextStreak)
      const nextAnswers: AnswerRecord[] = [
        ...answers,
        {
          question: current,
          given,
          correct,
          timedOut,
          responseMs: Math.max(100, Date.now() - questionStartedAt.current),
          familiarityAtAsk: current.familiarity,
          reason: current.reason,
        },
      ]

      playSound(correct ? 'correct' : 'wrong')
      setMood(correct ? 'happy' : 'oops')
      setMessage(
        correct
          ? CHEERS[(index + streak) % CHEERS.length]
          : timedOut
            ? `Time ran out! ${current.factorA} × ${current.factorB} = ${current.answer}.`
            : `Almost! ${current.factorA} × ${current.factorB} = ${current.answer}. You’ve got this!`,
      )
      if (correct && isSpeechAvailable()) speak(CHEERS[(index + streak) % CHEERS.length])

      setSelected(given)
      setShowFeedback(true)
      setStreak(nextStreak)
      setBestStreak(best)
      setAnswers(nextAnswers)

      if (!isPractice) {
        nextTimer.current = window.setTimeout(() => advance(nextAnswers, best), 850)
      }
    },
    [answers, advance, bestStreak, index, isPractice, questions, streak],
  )

  useEffect(() => {
    if (!timed || showFeedback) return
    const id = window.setInterval(() => {
      setRemainingMs((ms) => Math.max(0, ms - 100))
    }, 100)
    return () => window.clearInterval(id)
  }, [timed, showFeedback, index])

  useEffect(() => {
    if (timed && remainingMs < 5000 && remainingMs > 0 && !answeredRef.current) {
      setMood('thinking')
      setMessage('Hurry, Pip! Pick an answer!')
    }
  }, [timed, remainingMs])

  useEffect(() => {
    if (timed && remainingMs === 0 && !answeredRef.current) {
      submit(null, true)
    }
  }, [timed, remainingMs, submit])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (feedback && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault()
        advance(answers, bestStreak)
        return
      }
      const digit = Number(event.key)
      if (digit >= 1 && digit <= 4 && !answeredRef.current) {
        const choice = question.choices[digit - 1]
        if (choice !== undefined) submit(choice)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [advance, answers, bestStreak, feedback, question, submit])

  useEffect(() => {
    return () => {
      if (nextTimer.current !== null) window.clearTimeout(nextTimer.current)
    }
  }, [])

  const progressPercent = ((index + (showFeedback ? 1 : 0)) / questions.length) * 100
  const skipCounting = Array.from(
    { length: question.factorB },
    (_, i) => question.factorA * (i + 1),
  ).join(', ')

  function toggleHint() {
    playSound('hint')
    const next = !showHint
    setShowHint(next)
    if (next) {
      setMood('thinking')
      setMessage(`Count by ${question.factorA}s: ${skipCounting}...`)
    } else {
      setMood('idle')
      setMessage(`What is ${question.factorA} × ${question.factorB}?`)
    }
  }

  return (
    <div className="view session-view">
      <div className="session-top">
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          ← Quit
        </button>
        <span className="eyebrow">{isPractice ? 'Practice mission' : 'Quiz mission'}</span>
        <div className="session-stats">
          <span className="pill">★ {correctSoFar}</span>
          {streak >= 2 && <span className="pill pill-streak">🔥 {streak} in a row</span>}
          <span className="pill pill-neutral">
            {index + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div className="mission-trail" aria-hidden="true">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={index + (showFeedback ? 1 : 0)}
          aria-valuemin={0}
          aria-valuemax={questions.length}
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
          {timed && (
            <div className="timer-row">
              <span>⏱️ {Math.ceil(remainingMs / 1000)}s left</span>
              <div className="timer-track">
                <div
                  className={`timer-fill ${remainingMs < 5000 ? 'timer-low' : ''}`}
                  style={{ width: `${(remainingMs / TIMER_MS) * 100}%` }}
                />
              </div>
            </div>
          )}

          <section className="card question-card" aria-live="polite">
            {feedback && answeredCorrectly && <span className="star-burst" aria-hidden="true">+1 ★</span>}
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

            <div className="choices-grid" role="group" aria-label="Answer choices">
              {question.choices.map((choice, i) => {
                let choiceClass = ''
                if (feedback) {
                  if (choice === question.answer) choiceClass = 'choice-correct'
                  else if (choice === selected) choiceClass = 'choice-wrong'
                } else if (showFeedback && choice === selected) {
                  choiceClass = 'choice-selected'
                }
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={answered}
                    className={`choice-btn ${choiceClass}`}
                    onClick={() => submit(choice)}
                  >
                    <span className="choice-key">{i + 1}</span>
                    <span className="choice-value">{choice}</span>
                  </button>
                )
              })}
            </div>

            {isPractice && !showFeedback && (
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

            {feedback && (
              <div
                className={`feedback-banner ${answeredCorrectly ? 'feedback-good' : 'feedback-try'}`}
                role="status"
              >
                <div>
                  <strong>
                    {answeredCorrectly
                      ? 'Brilliant! 🎉 '
                      : selected === null
                        ? 'Time is up! '
                        : 'Almost! '}
                  </strong>
                  {!answeredCorrectly && (
                    <span>
                      {question.factorA} × {question.factorB} = <strong>{question.answer}</strong>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => advance(answers, bestStreak)}
                >
                  {index + 1 === questions.length ? 'See results →' : 'Next →'}
                </button>
              </div>
            )}

            {!isPractice && showFeedback && (
              <p className="quiz-lock" role="status">
                Answer locked in! ✓
              </p>
            )}
          </section>
        </div>
      </div>

      <p className="keyboard-tip">Tip: press keys 1–4 to pick an answer{isPractice ? ', Enter for next' : ''}.</p>
    </div>
  )
}
