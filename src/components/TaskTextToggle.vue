<script setup lang="ts">
import Hint from './Hint.vue'
import type { Language } from '../types'
import type { UiStrings } from '../lib/i18n'

const props = defineProps<{
  visible: boolean
  text: string
  lang: Language
  strings: UiStrings
}>()

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <div class="task-text">
    <span class="toggle-row">
      <button
        type="button"
        class="toggle-button"
        :class="{ expanded: props.visible }"
        aria-controls="task-text"
        :aria-expanded="visible"
        @click="emit('toggle')"
      >
        <span aria-hidden="true" class="chevron">▾</span>
        {{ visible ? strings.hideText : strings.showText }}
      </button>
      <Hint :label="strings.moreInfoLabel" :text="strings.textHint" />
    </span>
    <div
      id="task-text"
      :lang="lang"
      class="task-text-region"
      :class="{ expanded: props.visible }"
      :aria-hidden="!props.visible"
    >
      <p class="task-sentence">{{ text }}</p>
    </div>
  </div>
</template>

<style scoped>
.task-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
}

.toggle-row {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.task-text button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 48px;
  padding: 0.55rem 1rem;
  border: 1px solid var(--border, #c9cdd6);
  border-radius: 999px;
  background: var(--surface-raised, #f8fafc);
  color: var(--ink);
  font-weight: 600;
  cursor: pointer;
  box-shadow: var(--shadow-small);
}

.chevron {
  display: inline-block;
}

.task-text button.expanded .chevron {
  rotate: 180deg;
}

/* Height animation: block-size interpolates between 0 and the natural
   (auto) height; visibility hides the collapsed content from assistive
   technology only once the collapse has finished. */
.task-text-region {
  interpolate-size: allow-keywords;
  block-size: 0;
  overflow: clip;
  contain: layout;
  opacity: 0;
  visibility: hidden;
}

.task-text-region.expanded {
  block-size: auto;
  opacity: 1;
  visibility: visible;
}

.task-sentence {
  margin: 0;
  padding: 1rem 1.1rem;
  border-inline-start: 4px solid var(--accent, #0b57d0);
  border-radius: 0 0.9rem 0.9rem 0;
  background: var(--accent-soft, #e8f0fe);
  font-size: 1.15rem;
  font-weight: 600;
}

@media (prefers-reduced-motion: no-preference) {
  .chevron {
    transition: rotate 200ms ease-out;
  }

  .task-text-region {
    transition:
      block-size 280ms ease-in-out,
      opacity 200ms ease-out,
      visibility 0s linear 280ms;
  }

  .task-text-region.expanded {
    transition:
      block-size 280ms ease-in-out,
      opacity 200ms ease-out,
      visibility 0s;
  }
}
</style>
