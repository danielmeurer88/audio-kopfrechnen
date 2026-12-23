import { computed, ref } from 'vue'
import type { Language } from '../types'
import { SpeechService } from '../services/speech'

export function useSpeech(service: SpeechService = new SpeechService()) {
  const isPlaying = ref(false)
  const isPaused = ref(false)
  const voices = ref<SpeechSynthesisVoice[]>(service.getVoices())
  /** True once the browser has reported its installed voices at least once. */
  const voicesLoaded = ref(voices.value.length > 0)

  const finish = () => {
    isPlaying.value = false
    isPaused.value = false
  }
  service.onEnd = finish
  service.onError = finish
  service.onVoicesChanged = (loaded) => {
    voices.value = loaded
    // An empty first report (Chrome loads voices asynchronously) does not mean
    // "no voices installed" yet — only a non-empty list counts as loaded, so the
    // "no voice for this language" warning does not flash before voices arrive.
    voicesLoaded.value = loaded.length > 0
  }

  async function play(
    text: string,
    lang: Language,
    rate: number,
    voiceName?: string,
  ): Promise<boolean> {
    // Voices load asynchronously; wait briefly so the first Play press
    // does not race ahead of the installed-voice list.
    if (service.supported && voices.value.length === 0) {
      voices.value = await service.waitForVoices()
      voicesLoaded.value = true
    }
    const started = service.speak(text, { lang, rate, voiceName })
    isPlaying.value = started
    isPaused.value = false
    return started
  }

  /** Toggles pause/resume while playing; returns false when nothing is playing. */
  function togglePause(): boolean {
    if (!isPlaying.value) return false
    if (isPaused.value) {
      service.resume()
      isPaused.value = false
    } else {
      service.pause()
      isPaused.value = true
    }
    return true
  }

  function stop(): void {
    service.cancel()
    finish()
  }

  return {
    supported: computed(() => service.supported),
    isPlaying,
    isPaused,
    voices,
    voicesLoaded,
    play,
    togglePause,
    stop,
  }
}
