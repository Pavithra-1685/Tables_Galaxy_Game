import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface FakeWindow {
  localStorage: { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void }
  AudioContext: new () => unknown
  speechSynthesis: { cancel: ReturnType<typeof vi.fn>; speak: ReturnType<typeof vi.fn> }
  SpeechSynthesisUtterance: new (text: string) => { text: string; rate: number; pitch: number }
}

const store = new Map<string, string>()
let oscCount = 0
let fakeWindow: FakeWindow

function installWindow() {
  oscCount = 0
  fakeWindow = {
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => { store.set(k, v) },
    },
    AudioContext: function () {
      return {
        currentTime: 0,
        state: 'running',
        resume: () => {},
        createOscillator: () => ({
          type: 'sine',
          frequency: { value: 0 },
          connect: () => {},
          start: () => { oscCount++ },
          stop: () => {},
        }),
        createGain: () => ({
          gain: {
            setValueAtTime: () => {},
            exponentialRampToValueAtTime: () => {},
          },
          connect: () => {},
        }),
        destination: {},
      }
    } as unknown as new () => unknown,
    speechSynthesis: { cancel: vi.fn(), speak: vi.fn() },
    SpeechSynthesisUtterance: function (this: { text: string; rate: number; pitch: number }, text: string) {
      this.text = text
      this.rate = 1
      this.pitch = 1
    } as unknown as new (text: string) => { text: string; rate: number; pitch: number },
  }
  vi.stubGlobal('window', fakeWindow)
  vi.stubGlobal('SpeechSynthesisUtterance', fakeWindow.SpeechSynthesisUtterance)
}

beforeEach(() => {
  store.clear()
  installWindow()
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('audio on/off', () => {
  it('plays chimes and speech when on, and silences both when off', async () => {
    const sound = await import('./sound')
    const speech = await import('./speech')

    expect(sound.isSoundEnabled()).toBe(true)
    sound.playSound('correct')
    expect(oscCount).toBeGreaterThan(0)
    speech.speak('2 plus 2 equals 4')
    expect(fakeWindow.speechSynthesis.speak).toHaveBeenCalledTimes(1)

    oscCount = 0
    fakeWindow.speechSynthesis.speak.mockClear()
    sound.setSoundEnabled(false)
    expect(store.get('tables-galaxy-sound')).toBe('off')
    expect(fakeWindow.speechSynthesis.cancel).toHaveBeenCalled()
    sound.playSound('correct')
    speech.speak('2 plus 2 equals 4')
    expect(oscCount).toBe(0)
    expect(fakeWindow.speechSynthesis.speak).not.toHaveBeenCalled()

    sound.setSoundEnabled(true)
    expect(store.get('tables-galaxy-sound')).toBe('on')
    oscCount = 0
    sound.playSound('tap')
    speech.speak('3 times 4 equals 12')
    expect(oscCount).toBeGreaterThan(0)
    expect(fakeWindow.speechSynthesis.speak).toHaveBeenCalledTimes(1)
  })

  it('restores the off preference on reload', async () => {
    store.set('tables-galaxy-sound', 'off')
    vi.resetModules()
    const sound = await import('./sound')
    const speech = await import('./speech')
    expect(sound.isSoundEnabled()).toBe(false)
    sound.playSound('win')
    speech.speak('hello')
    expect(oscCount).toBe(0)
    expect(fakeWindow.speechSynthesis.speak).not.toHaveBeenCalled()
  })
})
