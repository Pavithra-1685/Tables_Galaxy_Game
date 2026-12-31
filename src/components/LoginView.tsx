import { useEffect, useRef, useState } from 'react'
import { GalaxyBackdrop, RocketArt } from './GalaxyBackdrop'
import { Mascot, type MascotMood } from './Mascot'
import { OwlArt } from './OwlArt'
import { ApiError } from '../lib/api'
import { playSound } from '../lib/sound'

interface LoginViewProps {
  soundOn: boolean
  onToggleSound: () => void
  onSignUp: (name: string, pin: string) => Promise<unknown>
  onLogIn: (name: string, pin: string) => Promise<unknown>
  success?: boolean
}

type Mode = 'login' | 'signup'

export function LoginView({ soundOn, onToggleSound, onSignUp, onLogIn, success = false }: LoginViewProps) {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [pinFocused, setPinFocused] = useState(false)
  const nameInput = useRef<HTMLInputElement>(null)

  const activePin = confirming ? confirmPin : pin
  const setActivePin = confirming ? setConfirmPin : setPin
  const locked = busy || success

  function switchMode(next: Mode) {
    if (locked) return
    playSound('tap')
    setMode(next)
    setPin('')
    setConfirmPin('')
    setConfirming(false)
    setError(null)
    setPinFocused(false)
  }

  function pressDigit(digit: string) {
    if (locked) return
    playSound('tap')
    setError(null)
    setPinFocused(true)
    setActivePin((current) => (current.length < 4 ? current + digit : current))
  }

  function pressBackspace() {
    if (locked) return
    playSound('tap')
    setError(null)
    setPinFocused(true)
    setActivePin((current) => current.slice(0, -1))
  }

  async function submit() {
    if (locked) return
    setError(null)
    if (name.trim().length < 2) {
      setError('Choose a name with at least 2 letters.')
      nameInput.current?.focus()
      return
    }
    if (pin.length !== 4) {
      setError('Enter all 4 numbers for your PIN.')
      setPinFocused(true)
      return
    }
    if (mode === 'signup' && !confirming) {
      playSound('tap')
      setConfirming(true)
      setConfirmPin('')
      setPinFocused(true)
      return
    }
    if (mode === 'signup' && pin !== confirmPin) {
      playSound('wrong')
      setError('The two PINs did not match. Let’s try entering your PIN again.')
      setConfirming(false)
      setPin('')
      setConfirmPin('')
      return
    }

    setBusy(true)
    try {
      if (mode === 'signup') await onSignUp(name.trim(), pin)
      else await onLogIn(name.trim(), pin)
    } catch (err) {
      playSound('wrong')
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || locked) return
      if (document.activeElement === nameInput.current) {
        if (e.key === 'Enter') {
          e.preventDefault()
          setPinFocused(true)
        }
        return
      }
      if (/^\d$/.test(e.key)) {
        e.preventDefault()
        pressDigit(e.key)
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        pressBackspace()
      } else if (e.key === 'Enter') {
        e.preventDefault()
        void submit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const pipMood: MascotMood = success
    ? 'success'
    : busy
      ? 'loading'
      : error
        ? 'error'
        : mode === 'signup' && confirming
          ? 'pin'
          : mode === 'signup'
            ? 'signup'
            : pin.length > 0
              ? 'signin'
              : 'welcome'

  const pipMessage = success
    ? 'Yay! Your adventure is waiting!'
    : busy
      ? 'Getting your spaceship ready!'
      : error
        ? 'Oops! Let’s check that together and try again!'
        : mode === 'signup' && confirming
          ? 'One more time — tap your secret 4 numbers!'
          : mode === 'signup'
            ? 'Ready to become a new galaxy explorer?'
            : pin.length > 0
              ? 'Enter your name and PIN to continue your adventure!'
              : 'Welcome back, space explorer!'

  const tapMessage = success
    ? 'Welcome aboard, space explorer!'
    : mode === 'signup'
      ? 'Your 4-number PIN is your very own secret key!'
      : 'Tap your 4 secret numbers to open the galaxy!'

  const primaryLabel = success
    ? 'WELCOME ABOARD ✓'
    : busy
      ? 'GETTING READY…'
      : 'ENTER GALAXY →'

  return (
    <div className="login-shell game-entry">
      <GalaxyBackdrop variant="login" />
      <div className="login-topbar">
        <div className="brand">
          <span className="brand-avatar" aria-hidden="true">
            <OwlArt mood="welcome" />
          </span>
          <div>
            <h1>Tables Galaxy</h1>
            <p className="brand-tagline">Pip’s planet adventure</p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-icon"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          title={soundOn ? 'Sound on — tap to mute' : 'Sound off — tap to unmute'}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>
      </div>

      <div className="login-layout">
        <div className={`card login-card game-entry-card ${success ? 'is-success' : ''}`}>
          <div className="entry-stage">
            <span className="entry-stage-halo" aria-hidden="true" />
            <span className="entry-orbitPlanet" aria-hidden="true">
              <svg viewBox="0 0 70 70" focusable="false">
                <ellipse cx="35" cy="35" rx="32" ry="11" fill="none" stroke="#C9A04B" strokeWidth="3" transform="rotate(-20 35 35)" />
                <circle cx="35" cy="35" r="19" fill="#F7B7C8" stroke="#24344D" strokeWidth="2.5" />
                <path d="M20 30q15-9 30 2" fill="none" stroke="#FFF1F5" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
            <span className="entry-rocket" aria-hidden="true"><RocketArt /></span>
            <span className="entry-sparkle entry-sparkle-1" aria-hidden="true">✦</span>
            <span className="entry-sparkle entry-sparkle-2" aria-hidden="true">★</span>
            <Mascot mood={pipMood} message={pipMessage} size="large" onTapMessage={tapMessage} />
          </div>

          <div className="login-modes" role="tablist" aria-label="Account options">
            <span className={`login-modes-thumb ${mode === 'signup' ? 'is-right' : ''}`} aria-hidden="true" />
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'active' : ''}
              disabled={locked}
              onClick={() => switchMode('login')}
            >
              <span aria-hidden="true">✦</span> Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'active' : ''}
              disabled={locked}
              onClick={() => switchMode('signup')}
            >
              <span aria-hidden="true">✦</span> Create account
            </button>
          </div>

          <div className="login-form">
            <label className="login-label" htmlFor="student-name">
              Your explorer name
            </label>
            <div className={`login-name-wrap ${name.length > 0 ? 'has-value' : ''}`}>
              <span className="login-name-icon" aria-hidden="true">✦</span>
              <input
                id="student-name"
                ref={nameInput}
                className="login-name"
                type="text"
                autoComplete="username"
                maxLength={20}
                placeholder="Type your name"
                value={name}
                disabled={locked || (mode === 'signup' && confirming)}
                onChange={(e) => {
                  setName(e.target.value)
                  setError(null)
                }}
              />
            </div>

            <div className="login-pin-block" onClick={() => setPinFocused(true)}>
              <span className="login-label">
                {mode === 'signup' && confirming ? 'Enter your PIN again' : 'Your 4-number secret PIN'}
              </span>
              <div className="pin-slots" aria-label={confirming ? 'Confirm 4-digit PIN' : '4-digit PIN'}>
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`pin-slot ${activePin.length > i ? 'filled' : ''} ${i === activePin.length && pinFocused && activePin.length < 4 ? 'is-next' : ''}`}
                  >
                    {activePin[i] ? '•' : ''}
                  </span>
                ))}
              </div>
            </div>

            {error && (
              <p className="login-error" role="alert">
                <span aria-hidden="true">✗</span> {error}
              </p>
            )}

            <div className="login-actions">
              {mode === 'signup' && confirming && !success && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={locked}
                  onClick={() => {
                    setConfirming(false)
                    setConfirmPin('')
                    setError(null)
                  }}
                >
                  ← Change PIN
                </button>
              )}
              <button
                type="button"
                className={`btn btn-primary login-submit ${success ? 'is-success' : busy ? 'is-loading' : ''}`}
                disabled={locked}
                onClick={() => void submit()}
              >
                {busy && !success && <span className="btn-spinner" aria-hidden="true" />}
                {primaryLabel}
              </button>
            </div>
          </div>

          <div className="keypad game-keypad" aria-label="PIN keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map((key) => (
              <button
                key={key}
                type="button"
                className={`key-btn ${key === '⌫' ? 'key-minor' : ''} ${key === '✓' ? 'key-check' : ''}`}
                disabled={locked}
                aria-label={key === '⌫' ? 'Delete last number' : key === '✓' ? 'Enter galaxy' : `Number ${key}`}
                onClick={() => {
                  if (key === '⌫') pressBackspace()
                  else if (key === '✓') void submit()
                  else pressDigit(key)
                }}
              >
                {key}
              </button>
            ))}
          </div>
          <p className="login-tip muted">
            Tip: you can also type the numbers on your keyboard, then press Enter.
          </p>
        </div>
      </div>
    </div>
  )
}
