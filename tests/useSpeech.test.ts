import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSpeech } from '../src/composables/useSpeech'
import { SpeechService } from '../src/services/speech'

describe('useSpeech voicesLoaded', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('does not report voices as loaded on an empty initial report', () => {
    let voicesChanged: (() => void) | undefined
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [],
        addEventListener: vi.fn((_event: string, handler: () => void) => {
          voicesChanged = handler
        }),
        removeEventListener: vi.fn(),
        speak: vi.fn(),
        cancel: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn(),
      },
    })

    // Chrome reports an empty list first and loads voices asynchronously;
    // the "no voice installed" warning must not appear during that window.
    const speech = useSpeech(new SpeechService())
    expect(speech.voicesLoaded.value).toBe(false)

    // Once the real voices arrive, the loaded flag flips on.
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        ...window.speechSynthesis,
        getVoices: () => [{ lang: 'de-DE', name: 'Anna' }],
      },
    })
    voicesChanged?.()
    expect(speech.voicesLoaded.value).toBe(true)
    expect(speech.voices.value.map((v) => v.name)).toEqual(['Anna'])
  })
})
