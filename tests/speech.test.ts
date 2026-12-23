import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SpeechService } from '../src/services/speech'

class FakeUtterance {
  text: string
  lang = ''
  rate = 1
  pitch = 1
  voice: unknown = undefined
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(text: string) {
    this.text = text
  }
}

describe('SpeechService', () => {
  const speak = vi.fn()
  const cancel = vi.fn()
  const pause = vi.fn()
  const resume = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [
          { lang: 'de-DE', name: 'Anna' },
          { lang: 'en-US', name: 'Samantha' },
          { lang: 'es-ES', name: 'Lucía' },
        ],
        addEventListener: vi.fn(),
        speak,
        cancel,
        pause,
        resume,
      },
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('detects support and cancels before speaking', () => {
    const service = new SpeechService()
    expect(service.supported).toBe(true)
    expect(service.speak('Hallo', { lang: 'de', rate: 1.25 })).toBe(true)
    expect(cancel).toHaveBeenCalled()
    expect(speak).toHaveBeenCalledTimes(1)
    const utterance = speak.mock.calls[0][0] as FakeUtterance
    expect(utterance.lang).toBe('de-DE')
    expect(utterance.rate).toBe(1.25)
    expect(utterance.voice).toMatchObject({ name: 'Anna' })
  })

  it('picks a voice by language prefix', () => {
    const service = new SpeechService()
    expect(service.pickVoice('es')?.name).toBe('Lucía')
    expect(service.pickVoice('en')?.name).toBe('Samantha')
  })

  it('filters voices per language and honours an explicitly named voice', () => {
    const service = new SpeechService()
    expect(service.getVoicesForLanguage('de').map((v) => v.name)).toEqual(['Anna'])
    expect(service.getVoicesForLanguage('en').map((v) => v.name)).toEqual(['Samantha'])
    expect(service.getVoicesForLanguage('es').map((v) => v.name)).toEqual(['Lucía'])
    expect(service.pickVoice('de', 'Anna')?.name).toBe('Anna')
    // An unknown name falls back to the preferred locale instead of failing.
    expect(service.pickVoice('de', 'Does not exist')?.name).toBe('Anna')
  })

  it('speaks with an explicitly named voice and resolves waitForVoices immediately', async () => {
    const service = new SpeechService()
    await expect(service.waitForVoices()).resolves.toHaveLength(3)
    expect(service.speak('Hola', { lang: 'es', rate: 1, voiceName: 'Lucía' })).toBe(true)
    const utterance = speak.mock.calls[0][0] as FakeUtterance
    expect(utterance.voice).toMatchObject({ name: 'Lucía' })
    expect(utterance.lang).toBe('es-ES')
  })

  it('delegates pause, resume and cancel', () => {
    const service = new SpeechService()
    service.pause()
    service.resume()
    service.cancel()
    expect(pause).toHaveBeenCalledTimes(1)
    expect(resume).toHaveBeenCalledTimes(1)
    expect(cancel).toHaveBeenCalledTimes(1)
  })
})
