<script setup lang="ts">
import type { Language } from '../types'
import type { UiStrings } from '../lib/i18n'

defineProps<{
  language: Language
  strings: UiStrings
}>()

const emit = defineEmits<{
  select: [language: Language]
}>()

const LANGUAGES: ReadonlyArray<{ code: Language; name: string }> = [
  { code: 'de', name: 'Deutsch' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
]
</script>

<template>
  <div class="language-switcher" role="group" :aria-label="strings.languageLabel">
    <button
      v-for="entry in LANGUAGES"
      :key="entry.code"
      type="button"
      :aria-label="entry.name"
      :aria-pressed="language === entry.code"
      :class="{ active: language === entry.code }"
      @click="emit('select', entry.code)"
    >
      <svg v-if="entry.code === 'de'" viewBox="0 0 24 16" aria-hidden="true" focusable="false">
        <rect width="24" height="5.34" y="0" fill="#000" />
        <rect width="24" height="5.34" y="5.33" fill="#dd0000" />
        <rect width="24" height="5.34" y="10.66" fill="#ffcc00" />
      </svg>
      <svg v-else-if="entry.code === 'en'" viewBox="0 0 24 16" aria-hidden="true" focusable="false">
        <rect width="24" height="16" fill="#012169" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#fff" stroke-width="2" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" stroke-width="1" />
        <path d="M12 0V16M0 8H24" stroke="#fff" stroke-width="4" />
        <path d="M12 0V16M0 8H24" stroke="#c8102e" stroke-width="2.4" />
      </svg>
      <svg v-else viewBox="0 0 24 16" aria-hidden="true" focusable="false">
        <rect width="24" height="4" fill="#c60b1e" />
        <rect width="24" height="8" y="4" fill="#ffc400" />
        <rect width="24" height="4" y="12" fill="#c60b1e" />
      </svg>
      <span class="visually-hidden">{{ entry.name }}</span>
    </button>
  </div>
</template>

<style scoped>
.language-switcher {
  display: flex;
  gap: 0.5rem;
}
.language-switcher button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  min-height: 48px;
  padding: 0.4rem;
  border: 2px solid transparent;
  border-radius: 0.9rem;
  background: var(--surface-raised, #f8fafc);
  cursor: pointer;
  box-shadow: var(--shadow-small);
  transition:
    background-color 150ms ease-out,
    border-color 150ms ease-out,
    box-shadow 150ms ease-out,
    scale 150ms ease-out,
    translate 150ms ease-out;
}
.language-switcher button:hover {
  border-color: var(--border, #c9cdd6);
}
.language-switcher button svg {
  width: 28px;
  height: auto;
  display: block;
  border-radius: 3px;
  box-shadow: 0 1px 4px rgb(15 23 42 / 0.25);
}
.language-switcher button.active {
  border-color: var(--accent, #0b57d0);
  background: var(--accent-soft, #e8f0fe);
  translate: 0 -2px;
}
.language-switcher button:focus-visible {
  outline: 3px solid var(--focus, #0b57d0);
  outline-offset: 2px;
}
</style>
