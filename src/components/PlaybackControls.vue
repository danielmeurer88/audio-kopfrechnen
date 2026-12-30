<script setup lang="ts">
import { useId } from 'vue'
import Hint from './Hint.vue'
import { SPEED_OPTIONS, type UiStrings } from '../lib/i18n'

const props = defineProps<{
  isPlaying: boolean
  isPaused: boolean
  supported: boolean
  speed: number
  voices: SpeechSynthesisVoice[]
  selectedVoice: string
  voiceAvailable: boolean
  voicesLoaded: boolean
  strings: UiStrings
}>()

const emit = defineEmits<{
  'play-pause': []
  reset: []
  'update:speed': [speed: number]
  'update:voice': [voiceName: string]
  skip: []
}>()

const speedId = useId()
const voiceId = useId()
const playHintId = useId()
const resetHintId = useId()

function onSpeedChange(event: Event): void {
  const value = Number((event.target as HTMLSelectElement).value)
  if (!Number.isNaN(value)) emit('update:speed', value)
}

function onVoiceChange(event: Event): void {
  emit('update:voice', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <div class="playback-controls" :class="{ playing: props.isPlaying }">
    <button
      type="button"
      class="primary"
      :class="{ playing: props.isPlaying }"
      :disabled="!supported"
      :aria-pressed="isPlaying"
      :aria-describedby="playHintId"
      :interestfor="playHintId"
      @click="emit('play-pause')"
    >
      <span aria-hidden="true">{{ isPlaying ? '❚❚' : '▶' }}</span>
      {{ isPlaying ? strings.pause : strings.play }}
    </button>
    <span :id="playHintId" popover="hint" role="tooltip" class="control-tooltip">
      {{ isPlaying ? strings.pauseHint : strings.playHint }}
    </span>

    <button
      type="button"
      class="secondary"
      :aria-describedby="resetHintId"
      :interestfor="resetHintId"
      @click="emit('reset')"
    >
      <span aria-hidden="true">↺</span> {{ strings.reset }}
    </button>
    <span :id="resetHintId" popover="hint" role="tooltip" class="control-tooltip">
      {{ strings.resetHint }}
    </span>

    <span class="field">
      <span class="field-label">
        <label :for="speedId">{{ strings.speedLabel }}</label>
        <Hint :label="strings.moreInfoLabel" :text="strings.speedHint" />
      </span>
      <select :id="speedId" :value="speed" @change="onSpeedChange">
        <option v-for="option in SPEED_OPTIONS" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </span>

    <span class="field">
      <span class="field-label">
        <label :for="voiceId">{{ strings.voiceLabel }}</label>
        <Hint :label="strings.moreInfoLabel" :text="strings.voiceHint" />
      </span>
      <select :id="voiceId" :value="selectedVoice" :disabled="!supported" @change="onVoiceChange">
        <option value="">{{ strings.voiceAuto }}</option>
        <option v-for="voice in voices" :key="voice.name" :value="voice.name">
          {{ voice.name }} ({{ voice.lang }})
        </option>
      </select>
    </span>

    <button
      type="button"
      class="skip"
      @click="emit('skip')"
    >
      {{ strings.skipTask }}
    </button>

    <p v-if="!supported" class="speech-note callout" role="note">{{ strings.speechUnsupported }}</p>
    <p v-else-if="voicesLoaded && !voiceAvailable" class="voice-warning callout" role="note">
      {{ strings.noVoiceWarning }}
    </p>
  </div>
</template>

<style scoped>
.playback-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.playback-controls button,
.playback-controls select {
  min-height: 48px;
  font: inherit;
  padding: 0.55rem 1rem;
  border-radius: 999px;
  cursor: pointer;
}

.playback-controls button.primary {
  border: 1px solid var(--accent-strong, #0842a0);
  background: linear-gradient(135deg, var(--accent, #0b57d0), var(--accent-strong, #0842a0));
  color: #fff;
  font-weight: 700;
  box-shadow: var(--shadow-small);
}

.playback-controls button.primary:disabled {
  cursor: not-allowed;
  opacity: 0.55;
  box-shadow: none;
}

.playback-controls button.secondary {
  border: 1px solid var(--border, #c9cdd6);
  background: var(--surface-raised, #f8fafc);
  color: var(--ink);
}

.playback-controls button.skip {
  border: 1px solid var(--border, #c9cdd6);
  background: var(--surface, #fff);
  color: var(--ink);
}

.field {
  display: inline-flex;
  flex-direction: column;
  gap: 0.3rem;
}

.field-label {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 600;
}

.playback-controls select {
  border: 1px solid var(--border, #c9cdd6);
  border-radius: 0.9rem;
  background: var(--surface, #fff);
  color: var(--ink);
  padding-inline: 0.8rem;
}

.playback-controls select:hover:not(:disabled) {
  border-color: var(--accent, #0b57d0);
}

.playback-controls select:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.callout {
  flex-basis: 100%;
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 0.9rem;
  border: 1px solid var(--border, #c9cdd6);
  border-inline-start: 4px solid var(--accent, #0b57d0);
  background: var(--accent-soft, #e8f0fe);
}

.voice-warning {
  border-inline-start-color: var(--danger, #b3261e);
}

.control-tooltip {
  max-width: min(18rem, calc(100vw - 2rem));
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--border, #c9cdd6);
  border-radius: 0.85rem;
  background: var(--popover, #1f2430);
  color: var(--popover-ink, #fff);
  box-shadow: 0 12px 32px rgb(15 23 42 / 0.28);
  font-size: 0.92rem;
  line-height: 1.45;
  z-index: 50;
}

@supports (position-area: block-end) {
  .control-tooltip {
    inset: auto;
    margin: 0;
    position-area: block-end;
    position-try-fallbacks: flip-block;
    transform-origin: top center;
  }
}

@supports not (position-area: block-end) {
  .control-tooltip {
    position: fixed;
    inset: auto 1rem 1rem auto;
    width: min(18rem, calc(100vw - 2rem));
  }
}

@media (prefers-reduced-motion: no-preference) {
  .control-tooltip:is(:popover-open, .\:popover-open) {
    animation: tooltip-in 160ms ease-out both;
  }

  button.primary.playing {
    animation: pulse-ring 1.6s ease-out infinite;
  }

  .callout {
    animation: fade-slide-in 240ms ease-out both;
  }
}

@keyframes tooltip-in {
  from {
    opacity: 0;
    scale: 0.95;
    translate: 0 -4px;
  }
}
</style>
