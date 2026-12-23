import type { Language } from '../types'

const PREFERRED_LOCALES: Record<Language, string> = {
  de: 'de-DE',
  en: 'en-US',
  es: 'es-ES',
}

/** Framework-free wrapper around the Web Speech API (`speechSynthesis`). */
export class SpeechService {
  readonly supported: boolean
  onEnd: (() => void) | null = null
  onError: (() => void) | null = null
  onVoicesChanged: ((voices: SpeechSynthesisVoice[]) => void) | null = null

  private voices: SpeechSynthesisVoice[] = []

  constructor() {
    this.supported =
      typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
    if (this.supported) {
      this.loadVoices()
      try {
        window.speechSynthesis.addEventListener('voiceschanged', () => this.loadVoices())
      } catch {
        // Older browsers may only expose onvoiceschanged; the initial load still applies.
      }
    }
  }

  private loadVoices(): void {
    try {
      this.voices = window.speechSynthesis.getVoices()
    } catch {
      this.voices = []
    }
    this.onVoicesChanged?.([...this.voices])
  }

  /** All voices currently installed in the OS/browser. */
  getVoices(): SpeechSynthesisVoice[] {
    return [...this.voices]
  }

  /** Installed voices whose `lang` matches the language prefix (e.g. `de`, `de-DE`, `de-AT`). */
  getVoicesForLanguage(lang: Language): SpeechSynthesisVoice[] {
    if (this.voices.length === 0) this.loadVoices()
    const prefix = lang.toLowerCase()
    return this.voices.filter((v) => v.lang.toLowerCase().startsWith(prefix))
  }

  /**
   * Picks a voice for `lang`: an explicitly named voice first (if still installed),
   * then the preferred locale (`de-DE` / `en-US` / `es-ES`), then any matching prefix.
   */
  pickVoice(lang: Language, voiceName?: string): SpeechSynthesisVoice | undefined {
    const candidates = this.getVoicesForLanguage(lang)
    if (voiceName) {
      const named = candidates.find((v) => v.name === voiceName)
      if (named) return named
    }
    const preferred = PREFERRED_LOCALES[lang].toLowerCase()
    return candidates.find((v) => v.lang.toLowerCase() === preferred) ?? candidates[0]
  }

  /**
   * Resolves with the installed voices, waiting (up to `timeoutMs`) for the async
   * `voiceschanged` event when none have loaded yet. Resolves immediately when
   * voices are already known, so callers can safely await this before speaking.
   */
  waitForVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
    if (!this.supported) return Promise.resolve([])
    if (this.voices.length > 0) return Promise.resolve([...this.voices])
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        window.speechSynthesis.removeEventListener('voiceschanged', onChanged)
        resolve([...this.voices])
      }, timeoutMs)
      const onChanged = () => {
        if (this.voices.length === 0) return
        window.clearTimeout(timer)
        window.speechSynthesis.removeEventListener('voiceschanged', onChanged)
        resolve([...this.voices])
      }
      window.speechSynthesis.addEventListener('voiceschanged', onChanged)
    })
  }

  /** Speaks `text`, cancelling anything currently queued. Returns false when unsupported. */
  speak(
    text: string,
    options: { lang: Language; rate: number; voiceName?: string },
  ): boolean {
    if (!this.supported) return false
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = PREFERRED_LOCALES[options.lang]
    utterance.rate = options.rate
    utterance.pitch = 1
    const voice = this.pickVoice(options.lang, options.voiceName)
    if (voice) utterance.voice = voice
    utterance.onend = () => this.onEnd?.()
    utterance.onerror = () => this.onError?.()
    window.speechSynthesis.speak(utterance)
    return true
  }

  pause(): void {
    if (this.supported) window.speechSynthesis.pause()
  }

  resume(): void {
    if (this.supported) window.speechSynthesis.resume()
  }

  cancel(): void {
    if (this.supported) window.speechSynthesis.cancel()
  }
}
