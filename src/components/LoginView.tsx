import { useEffect, useRef, useState } from 'react'
import { Mascot } from './Mascot'
import { OwlArt } from './OwlArt'
import { ApiError, checkServer, getServerUrl, isNativeApp, setServerUrl } from '../lib/api'
import { playSound } from '../lib/sound'

interface LoginViewProps {
  soundOn: boolean
  onToggleSound: () => void
  onSignUp: (name: string, pin: string) => Promise<unknown>
  onLogIn: (name: string, pin: string) => Promise<unknown>
}

type Mode = 'login' | 'signup'

export function LoginView({ soundOn, onToggleSound, onSignUp, onLogIn }: LoginViewProps) {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [pinFocused, setPinFocused] = useState(false)
  const [showConnection, setShowConnection] = useState(() => isNativeApp() && !getServerUrl())
  const [serverInput, setServerInput] = useState(() => getServerUrl())
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null)
  const [testing, setTesting] = useState(false)
  const nameInput = useRef<HTMLInputElement>(null)

  const activePin = confirming ? confirmPin : pin
  const setActivePin = confirming ? setConfirmPin : setPin

  function switchMode(next: Mode) {
    playSound('tap')
    setMode(next)
    setPin('')
    setConfirmPin('')
    setConfirming(false)
    setError(null)
  }

  function pressDigit(digit: string) {
    setError(null)
    setPinFocused(true)
    setActivePin((current) => (current.length < 4 ? current + digit : current))
  }

  function pressBackspace() {
    setError(null)
    setPinFocused(true)
    setActivePin((current) => current.slice(0, -1))
  }

  async function submit() {
    if (busy) return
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
      setConfirming(true)
      setConfirmPin('')
      setPinFocused(true)
      return
    }
    if (mode === 'signup' && pin !== confirmPin) {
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
      const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.'
      setError(message)
      if (err instanceof ApiError && err.status === 0) setShowConnection(true)
    } finally {
      setBusy(false)
    }
  }

  async function saveConnection() {
    if (testing) return
    setTesting(true)
    setConnectionStatus(null)
    const url = serverInput.trim()
    setServerUrl(url)
    try {
      await checkServer(url)
      setConnectionStatus('Connected! You can sign in now.')
      setError(null)
    } catch (err) {
      setConnectionStatus(err instanceof ApiError ? err.message : 'Could not reach that address.')
    } finally {
      setTesting(false)
    }
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.activeElement === nameInput.current) {
        if (e.key === 'Enter') {
          e.preventDefault()
          setPinFocused(true)
        }
        return
      }
      if (document.activeElement?.id === 'server-url') {
        if (e.key === 'Enter') {
          e.preventDefault()
          void saveConnection()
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

  const primaryLabel = busy
    ? 'Please wait…'
    : mode === 'login'
      ? 'Sign in'
      : confirming
        ? 'Create account'
        : 'Next'

  return (
    <div className="login-shell">
      <div className="login-topbar">
        <div className="brand">
          <span className="brand-avatar" aria-hidden="true">
            <OwlArt mood="idle" />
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
        <div className="card login-card">
          <div className="login-intro">
            <Mascot
              message={
                mode === 'login'
                  ? 'Hi, I’m Pip! Enter your name and 4-number PIN to hop back onto your planet trail.'
                  : 'Let’s make your own space account! Pick a name and a 4-number PIN to remember it.'
              }
              mood="idle"
            />
          </div>

          <div className="login-modes" role="tablist" aria-label="Account options">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => switchMode('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => switchMode('signup')}
            >
              Create account
            </button>
          </div>

          <div className="login-form">
            <label className="login-label" htmlFor="student-name">
              Your name
            </label>
            <input
              id="student-name"
              ref={nameInput}
              className="login-name"
              type="text"
              autoComplete="username"
              maxLength={20}
              placeholder="Type your name"
              value={name}
              disabled={busy || (mode === 'signup' && confirming)}
              onChange={(e) => {
                setName(e.target.value)
                setError(null)
              }}
            />

            <div className="login-pin-block" onClick={() => setPinFocused(true)}>
              <span className="login-label">
                {mode === 'signup' && confirming ? 'Enter your PIN again' : '4-number PIN'}
              </span>
              <div className="pin-slots" aria-label={confirming ? 'Confirm 4-digit PIN' : '4-digit PIN'}>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`pin-slot ${activePin.length > i ? 'filled' : ''} ${pinFocused ? 'active' : ''}`}>
                    {activePin[i] ? '•' : ''}
                  </span>
                ))}
              </div>
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <div className="login-actions">
              {mode === 'signup' && confirming && (
                <button
                  type="button"
                  className="btn btn-ghost"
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
                className="btn btn-primary login-submit"
                disabled={busy}
                onClick={() => void submit()}
              >
                {primaryLabel} <span aria-hidden="true">✓</span>
              </button>
            </div>
          </div>

          <div className="keypad" aria-label="PIN keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map((key) => (
              <button
                key={key}
                type="button"
                className="key-btn"
                disabled={busy}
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

          <div className="connection-settings">
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => setShowConnection((v) => !v)}
              aria-expanded={showConnection}
            >
              {showConnection ? 'Hide connection settings' : 'Connection settings'}
            </button>
            {showConnection && (
              <div className="connection-panel">
                <label className="login-label" htmlFor="server-url">
                  Server address
                </label>
                <input
                  id="server-url"
                  className="login-name"
                  type="url"
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  placeholder="http://192.168.1.10:3001"
                  value={serverInput}
                  onChange={(e) => {
                    setServerInput(e.target.value)
                    setConnectionStatus(null)
                  }}
                />
                <p className="muted connection-hint">
                  {isNativeApp()
                    ? 'Ask a parent for the address shown when the Tables Galaxy server starts on your computer. Both devices must be on the same Wi-Fi.'
                    : 'Leave blank to use this computer’s server. On a phone or tablet, enter the computer’s Wi-Fi address.'}
                </p>
                <div className="connection-actions">
                  <button type="button" className="btn btn-small btn-primary" disabled={testing} onClick={() => void saveConnection()}>
                    {testing ? 'Checking…' : 'Save & test'}
                  </button>
                  {serverInput && (
                    <button
                      type="button"
                      className="btn btn-small btn-ghost"
                      onClick={() => {
                        setServerInput('')
                        setServerUrl('')
                        setConnectionStatus('Cleared — using this computer’s server.')
                      }}
                    >
                      Use this computer
                    </button>
                  )}
                </div>
                {connectionStatus && <p className="connection-status" role="status">{connectionStatus}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
