<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { AnswerPhase, Difficulty, Language, Task } from './types'
import { generateTask } from './lib/task'
import { renderSentence } from './lib/sentences'
import { parseAnswer } from './lib/money'
import { STRINGS } from './lib/i18n'
import { useSpeech } from './composables/useSpeech'
import LanguageSwitcher from './components/LanguageSwitcher.vue'
import PlaybackControls from './components/PlaybackControls.vue'
import TaskTextToggle from './components/TaskTextToggle.vue'
import AnswerForm from './components/AnswerForm.vue'
import DifficultySelector from './components/DifficultySelector.vue'
import type { ComponentPublicInstance } from 'vue'

interface AnswerFormExposed {
  focusEuro: () => void
  focusCent: () => void
  focusResult: () => void
}

const STORAGE_LANGUAGE_KEY = 'audio-kopfrechnen:language'
const STORAGE_RATE_KEY = 'audio-kopfrechnen:rate'
const STORAGE_VOICES_KEY = 'audio-kopfrechnen:voices'
const STORAGE_DIFFICULTY_KEY = 'audio-kopfrechnen:difficulty'

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key)
    return value === null ? fallback : (JSON.parse(value) as T)
  } catch {
    return fallback
  }
}

const storedLanguage = readStored<Language>(STORAGE_LANGUAGE_KEY, 'de')
const language = ref<Language>(['de', 'en', 'es'].includes(storedLanguage) ? storedLanguage : 'de')
const rate = ref<number>(readStored<number>(STORAGE_RATE_KEY, 1) || 1)
const storedDifficulty = readStored<Difficulty>(STORAGE_DIFFICULTY_KEY, '4')
const difficulty = ref<Difficulty>(['1', '2', '3', '4'].includes(storedDifficulty) ? storedDifficulty : '4')
const task = ref<Task>(generateTask(Math.random, difficulty.value))
const showText = ref(false)
const euroRaw = ref('')
const centRaw = ref('')
const phase = ref<AnswerPhase>('answering')
const euroInvalid = ref(false)
const centInvalid = ref(false)
const feedback = ref('')
const answerForm = ref<(ComponentPublicInstance & AnswerFormExposed) | null>(null)

const speech = useSpeech()
const strings = computed(() => STRINGS[language.value])
const sentence = computed(() => renderSentence(task.value, language.value))

/** Per-language voice selection; '' means automatic (best match). */
const voicePreferences = ref<Partial<Record<Language, string>>>(
  readStored<Partial<Record<Language, string>>>(STORAGE_VOICES_KEY, {}),
)
const selectedVoice = computed<string>({
  get: () => voicePreferences.value[language.value] ?? '',
  set: (name) => {
    voicePreferences.value = { ...voicePreferences.value, [language.value]: name }
    try {
      window.localStorage.setItem(STORAGE_VOICES_KEY, JSON.stringify(voicePreferences.value))
    } catch {
      // Persistence is best-effort.
    }
  },
})
const voicesForLanguage = computed(() =>
  speech.voices.value.filter((v) => v.lang.toLowerCase().startsWith(language.value)),
)
const voiceAvailable = computed(() => voicesForLanguage.value.length > 0)

if (typeof document !== 'undefined') {
  document.documentElement.lang = language.value
}

watch(language, (value) => {
  try {
    window.localStorage.setItem(STORAGE_LANGUAGE_KEY, JSON.stringify(value))
  } catch {
    // Persistence is best-effort.
  }
  document.documentElement.lang = value
})

watch(rate, (value) => {
  try {
    window.localStorage.setItem(STORAGE_RATE_KEY, JSON.stringify(value))
  } catch {
    // Persistence is best-effort.
  }
})

watch(difficulty, (value) => {
  try {
    window.localStorage.setItem(STORAGE_DIFFICULTY_KEY, JSON.stringify(value))
  } catch {
    // Persistence is best-effort.
  }
})

function selectLanguage(next: Language): void {
  if (next === language.value) return
  speech.stop()
  language.value = next
  // The current task is kept; its sentence is re-rendered via the computed.
}

async function onPlayPause(): Promise<void> {
  if (speech.isPlaying.value) {
    speech.togglePause()
  } else {
    await speech.play(sentence.value, language.value, rate.value, selectedVoice.value || undefined)
  }
}

function onReset(): void {
  speech.stop()
  euroRaw.value = ''
  centRaw.value = ''
  euroInvalid.value = false
  centInvalid.value = false
  phase.value = 'answering'
}

function onSpeedChange(speed: number): void {
  // Takes effect on the next utterance (see PLAN D7).
  rate.value = speed
}

function onSubmit(): void {
  const parsed = parseAnswer(euroRaw.value, centRaw.value)
  if (!parsed.ok) {
    euroInvalid.value = parsed.error === 'euro'
    centInvalid.value = parsed.error === 'cent'
    void nextTick(() => {
      if (parsed.error === 'euro') answerForm.value?.focusEuro()
      else answerForm.value?.focusCent()
    })
    return
  }
  euroInvalid.value = false
  centInvalid.value = false
  if (parsed.cents === task.value.resultCents) {
    phase.value = 'correct'
    speech.stop()
    feedback.value = strings.value.correct
    void nextTick(() => answerForm.value?.focusResult())
  } else {
    phase.value = 'wrong'
    feedback.value = strings.value.wrong
    void nextTick(() => answerForm.value?.focusEuro())
  }
}

function selectDifficulty(next: Difficulty): void {
  if (next === difficulty.value) return
  speech.stop()
  difficulty.value = next
  // The task is regenerated under the new difficulty immediately.
  newTask(next)
}

function newTask(difficultyOverride?: Difficulty): void {
  speech.stop()
  const activeDifficulty = difficultyOverride ?? difficulty.value
  task.value = generateTask(undefined, activeDifficulty)
  euroRaw.value = ''
  centRaw.value = ''
  euroInvalid.value = false
  centInvalid.value = false
  phase.value = 'answering'
  feedback.value = ''
  void nextTick(() => answerForm.value?.focusEuro())
}
</script>

<template>
  <div class="app">
    <header class="card">
      <h1>{{ strings.heading }}</h1>
      <div class="header-tools">
        <LanguageSwitcher :language="language" :strings="strings" @select="selectLanguage" />
        <DifficultySelector :difficulty="difficulty" :strings="strings" @select="selectDifficulty" />
      </div>
    </header>
    <main>
      <section class="card">
        <PlaybackControls
          :is-playing="speech.isPlaying.value"
          :is-paused="speech.isPaused.value"
          :supported="speech.supported.value"
          :speed="rate"
          :voices="voicesForLanguage"
          :selected-voice="selectedVoice"
          :voice-available="voiceAvailable"
          :voices-loaded="speech.voicesLoaded.value"
          :strings="strings"
          @play-pause="onPlayPause"
          @reset="onReset"
          @update:speed="onSpeedChange"
          @update:voice="selectedVoice = $event"
          @skip="newTask"
        />
      </section>
      <section class="card">
        <TaskTextToggle
          :visible="showText"
          :text="sentence"
          :lang="language"
          :strings="strings"
          @toggle="showText = !showText"
        />
      </section>
      <section class="card">
        <AnswerForm
          ref="answerForm"
          v-model:euro="euroRaw"
          v-model:cent="centRaw"
          :strings="strings"
          :phase="phase"
          :euro-invalid="euroInvalid"
          :cent-invalid="centInvalid"
          @submit="onSubmit"
          @next="newTask"
          @recheck="onSubmit"
        />
      </section>
      <p aria-live="polite" class="visually-hidden">{{ feedback }}</p>
    </main>
  </div>
</template>

<style>
:root {
  --surface: #ffffff;
  --surface-raised: #f8fafc;
  --ink: #17203a;
  --muted: #5b6478;
  --border: #c9cdd6;
  --accent: #0b57d0;
  --accent-strong: #0842a0;
  --accent-soft: #e8f0fe;
  --danger: #b3261e;
  --success: #1e7d32;
  --popover: #1f2430;
  --popover-ink: #ffffff;
  --focus: #0b57d0;
  --shadow: 0 18px 45px rgb(23 32 58 / 0.12);
  --shadow-small: 0 4px 14px rgb(23 32 58 / 0.1);
  color-scheme: light;
}

@media (prefers-color-scheme: dark) {
  :root {
    --surface: #171b26;
    --surface-raised: #1f2534;
    --ink: #f2f4f8;
    --muted: #b8c0d4;
    --border: #39415a;
    --accent: #8ab4f8;
    --accent-strong: #a8c7fa;
    --accent-soft: #233a63;
    --danger: #f2b8b5;
    --success: #81c995;
    --popover: #f2f4f8;
    --popover-ink: #171b26;
    --focus: #8ab4f8;
    --shadow: 0 18px 45px rgb(0 0 0 / 0.45);
    --shadow-small: 0 4px 14px rgb(0 0 0 / 0.35);
    color-scheme: dark;
  }
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  line-height: 1.5;
  color: var(--ink);
  background:
    radial-gradient(38rem 22rem at 12% -8%, rgb(11 87 208 / 0.16), transparent 65%),
    radial-gradient(34rem 20rem at 92% 4%, rgb(124 58 237 / 0.14), transparent 60%),
    linear-gradient(180deg, #eef3fb 0%, #f7f5ef 52%, #eef3f1 100%);
  background-attachment: fixed;
}

@media (prefers-color-scheme: dark) {
  body {
    background:
      radial-gradient(38rem 22rem at 12% -8%, rgb(138 180 248 / 0.14), transparent 65%),
      radial-gradient(34rem 20rem at 92% 4%, rgb(167 139 250 / 0.14), transparent 60%),
      linear-gradient(180deg, #10141f 0%, #151a28 52%, #101820 100%);
  }
}

.app {
  display: grid;
  place-content: center;
  min-block-size: 100dvh;
  padding: 1.5rem 1rem;
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: min(42rem, 100%);
  margin-inline: auto;
}

header h1 {
  margin: 0;
  font-size: clamp(1.7rem, 4vw, 2.4rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.header-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: min(42rem, 100%);
  margin-inline: auto;
}

.card {
  padding: 1.25rem;
  border: 1px solid var(--border);
  border-radius: 1.25rem;
  background: var(--surface);
  box-shadow: var(--shadow);
}

header.card {
  margin-bottom: 1rem;
}

button,
select,
input {
  font: inherit;
  transition:
    background-color 150ms ease-out,
    border-color 150ms ease-out,
    box-shadow 150ms ease-out,
    color 150ms ease-out,
    scale 150ms ease-out,
    translate 150ms ease-out;
}

button:not(:disabled):hover {
  translate: 0 -1px;
}

button:not(:disabled):active {
  scale: 0.97;
}

button:focus-visible,
select:focus-visible,
input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}

.visually-hidden {
  position: absolute;
  clip-path: inset(50%);
  overflow: hidden;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  white-space: nowrap;
}

@media (prefers-reduced-motion: no-preference) {
  .card {
    animation: rise-in 520ms ease-out both;
  }

  main > section:nth-of-type(2) {
    animation-delay: 80ms;
  }

  main > section:nth-of-type(3) {
    animation-delay: 160ms;
  }
}

@keyframes rise-in {
  from {
    opacity: 0;
    translate: 0 14px;
  }
}

@keyframes pop-in {
  0% {
    opacity: 0;
    scale: 0.96;
  }
  60% {
    scale: 1.02;
  }
  100% {
    opacity: 1;
    scale: 1;
  }
}

@keyframes fade-slide-in {
  from {
    opacity: 0;
    translate: 0 -6px;
  }
}

@keyframes shake {
  10%,
  90% {
    translate: -1px 0;
  }
  20%,
  80% {
    translate: 2px 0;
  }
  30%,
  50%,
  70% {
    translate: -4px 0;
  }
  40%,
  60% {
    translate: 4px 0;
  }
}

@keyframes pulse-ring {
  0% {
    box-shadow: 0 0 0 0 rgb(11 87 208 / 0.35);
  }
  70% {
    box-shadow: 0 0 0 12px rgb(11 87 208 / 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgb(11 87 208 / 0);
  }
}
</style>
