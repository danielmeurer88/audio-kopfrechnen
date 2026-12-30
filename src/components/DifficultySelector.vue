<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Difficulty } from '../types'
import type { UiStrings } from '../lib/i18n'

const props = defineProps<{
  difficulty: Difficulty
  strings: UiStrings
}>()

const emit = defineEmits<{
  select: [difficulty: Difficulty]
}>()

const difficultyId = useId()

const options = computed(() => [
  { value: '1' as Difficulty, label: props.strings.difficulty1 },
  { value: '2' as Difficulty, label: props.strings.difficulty2 },
  { value: '3' as Difficulty, label: props.strings.difficulty3 },
  { value: '4' as Difficulty, label: props.strings.difficulty4 },
])

function onChange(event: Event): void {
  emit('select', (event.target as HTMLSelectElement).value as Difficulty)
}
</script>

<template>
  <span class="field">
    <span class="field-label">
      <label :for="difficultyId">{{ props.strings.difficultyLabel }}</label>
    </span>
    <select :id="difficultyId" :value="props.difficulty" @change="onChange">
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </span>
</template>

<style scoped>
.field {
  display: inline-flex;
  flex-direction: column;
  gap: 0.3rem;
}

.field-label {
  display: inline-flex;
  flex-direction: column;
  gap: 0.35rem;
  font-weight: 600;
}

.field select {
  min-height: 48px;
  font: inherit;
  padding: 0.55rem 1rem;
  border: 1px solid var(--border, #c9cdd6);
  border-radius: 0.9rem;
  background: var(--surface, #fff);
  color: var(--ink);
}

.field select:hover {
  border-color: var(--accent, #0b57d0);
}

.field select:focus-visible {
  outline: 3px solid var(--focus, #0b57d0);
  outline-offset: 2px;
}
</style>
