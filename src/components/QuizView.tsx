import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { generateQuestions, starsForScore } from '../lib/questions'
import { isSpeechAvailable, speak } from '../lib/speech'
import type { AnswerRecord, SessionConfig, SessionResult } from '../types'

const TIMER_MS = 20_000

interface QuizViewProps {
  config: SessionConfig
  onComplete: (result: SessionResult) => void
  onExit: () => void
}

export function QuizView({ config, onComplete, onExit }: QuizViewProps) {
  const questions = useMemo(
    () => generateQuestions(config.tables, config.questionCount),
    [config.tables, config.questionCount],
  )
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

  const answeredRef = useRef(false)
  const startedAt = useRef(Date.now())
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

      setIndex((i) => i + 1)
      setSelected(null)
      setShowFeedback(false)
      setShowHint(false)
      setRemainingMs(TIMER_MS)
      answeredRef.current = false
    },
    [config.mode, config.tables, index, onComplete, questions.length],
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
        { question: current, given, correct, timedOut },
      ]

      setSelected(given)
      setShowFeedback(true)
      setStreak(nextStreak)
      setBestStreak(best)
      setAnswers(nextAnswers)

      if (!isPractice) {
        nextTimer.current = window.setTimeout(() => advance(nextAnswers, best), 700)
      }
    },
    [answers, advance, bestStreak, isPractice, index, questions, streak],
  )

  useEffect(() => {
    if (!timed || showFeedback) return
    const id = window.setInterval(() => {
      setRemainingMs((ms) => Math.max(0, ms - 100))
    }, 100)
    return () => window.clearInterval(id)
  }, [timed, showFeedback, index])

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

  return (
    <div className="view session-view">
      <div className="session-top">
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          ← Quit
        </button>
        <span className="eyebrow">{isPractice ? 'Practice' : 'Quiz'}</span>
        <div className="session-stats">
          <span className="pill">✅ {correctSoFar}</span>
          {streak >= 2 && <span className="pill pill-streak">🔥 {streak} in a row</span>}
          <span className="pill pill-neutral">
            {index + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={index + (showFeedback ? 1 : 0)}
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-label="Session progress"
      >
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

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
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => setShowHint((v) => !v)}
            >
              {showHint ? 'Hide hint' : '💡 Need a hint?'}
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

      <p className="keyboard-tip">Tip: press keys 1–4 to pick an answer{isPractice ? ', Enter for next' : ''}.</p>
    </div>
  )
}
