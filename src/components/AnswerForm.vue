<script setup lang="ts">
import { ref } from 'vue'
import Hint from './Hint.vue'
import type { AnswerPhase } from '../types'
import type { UiStrings } from '../lib/i18n'

const props = defineProps<{
  strings: UiStrings
  phase: AnswerPhase
  euro: string
  cent: string
  euroInvalid: boolean
  centInvalid: boolean
}>()

const emit = defineEmits<{
  'update:euro': [value: string]
  'update:cent': [value: string]
  submit: []
  next: []
  recheck: []
}>()

const euroInput = ref<HTMLInputElement | null>(null)
const centInput = ref<HTMLInputElement | null>(null)
const resultButton = ref<HTMLButtonElement | null>(null)

function onInput(event: Event, field: 'euro' | 'cent'): void {
  const input = event.target as HTMLInputElement
  let value = input.value
  if (field === 'cent') {
    // Cents are always two digits (0–99): strip anything else and cap at 2.
    value = value.replace(/\D/g, '').slice(0, 2)
    if (input.value !== value) input.value = value
  }
  if (field === 'euro') emit('update:euro', value)
  else emit('update:cent', value)
}

function focusEuro(): void {
  euroInput.value?.focus()
}

function focusCent(): void {
  centInput.value?.focus()
}

function focusResult(): void {
  resultButton.value?.focus()
}

defineExpose({ focusEuro, focusCent, focusResult })
</script>

<template>
  <form @submit.prevent="emit('submit')">
    <div class="answer-row">
      <span class="field">
        <span class="field-label">
          <label :for="'euro-input'">{{ strings.euroLabel }}</label>
          <Hint :label="strings.moreInfoLabel" :text="strings.euroHint" />
        </span>
        <input
          id="euro-input"
          ref="euroInput"
          type="text"
          inputmode="numeric"
          pattern="[0-9]*"
          enterkeyhint="next"
          autocomplete="off"
          :value="props.euro"
          :aria-invalid="props.euroInvalid"
          :aria-describedby="props.euroInvalid ? 'euro-error' : undefined"
          @input="onInput($event, 'euro')"
        />
      </span>
      <span aria-hidden="true" class="separator">,</span>
      <span class="field">
        <span class="field-label">
          <label :for="'cent-input'">{{ strings.centLabel }}</label>
          <Hint :label="strings.moreInfoLabel" :text="strings.centHint" />
        </span>
        <input
          id="cent-input"
          ref="centInput"
          class="cent-input"
          type="text"
          inputmode="numeric"
          pattern="[0-9]{0,2}"
          maxlength="2"
          enterkeyhint="done"
          autocomplete="off"
          :value="props.cent"
          placeholder="00"
          :aria-invalid="props.centInvalid"
          :aria-describedby="props.centInvalid ? 'cent-error' : undefined"
          @input="onInput($event, 'cent')"
        />
      </span>
      <span aria-hidden="true" class="currency">€</span>
    </div>
    <p v-if="props.euroInvalid" id="euro-error" class="error">{{ strings.invalidEuro }}</p>
    <p v-if="props.centInvalid" id="cent-error" class="error">{{ strings.invalidCent }}</p>
    <div class="actions">
      <button v-if="props.phase === 'answering'" type="submit" class="primary">
        {{ strings.submit }}
      </button>
      <button
        v-else-if="props.phase === 'correct'"
        ref="resultButton"
        type="button"
        class="result correct"
        @click="emit('next')"
      >
        <span aria-hidden="true">✓</span> {{ strings.nextTask }}
      </button>
      <button
        v-else
        ref="resultButton"
        type="button"
        class="result wrong"
        @click="emit('recheck')"
      >
        <span aria-hidden="true">→</span> {{ strings.recheck }}
      </button>
    </div>
  </form>
</template>
<style scoped>
.answer-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.6rem;
}

.field {
  display: inline-flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-label {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 600;
}

.answer-row input {
  font: inherit;
  font-size: max(1.4rem, 1em);
  font-variant-numeric: tabular-nums;
  min-height: 56px;
  padding: 0.6rem 0.8rem;
  border: 2px solid var(--border, #c9cdd6);
  border-radius: 0.9rem;
  background: var(--surface, #fff);
  color: var(--ink);
  box-sizing: border-box;
}

#euro-input {
  width: 7ch;
}

.cent-input {
  width: 5ch;
}

.answer-row input:hover {
  border-color: var(--accent, #0b57d0);
}

.answer-row input:focus {
  border-color: var(--accent, #0b57d0);
  box-shadow: 0 0 0 4px var(--accent-soft, #e8f0fe);
}

.answer-row input:user-invalid,
.answer-row input[aria-invalid='true'] {
  border-color: var(--danger, #b3261e);
}

.separator,
.currency {
  font-size: 1.6rem;
  font-weight: 700;
  padding-bottom: 0.65rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.actions button {
  min-height: 52px;
  padding: 0.6rem 1.25rem;
  border-radius: 999px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: var(--shadow-small);
}

.actions button.primary {
  border: 1px solid var(--accent-strong, #0842a0);
  background: linear-gradient(135deg, var(--accent, #0b57d0), var(--accent-strong, #0842a0));
  color: #fff;
}

.actions button.result.correct {
  border: 1px solid #14532d;
  background: linear-gradient(135deg, #2e9e44, #1e7d32);
  color: #fff;
}

.actions button.result.wrong {
  border: 1px solid #7a1f1a;
  background: linear-gradient(135deg, #d64541, #b3261e);
  color: #fff;
}

.skip {
  border: 1px solid var(--border, #c9cdd6);
  background: var(--surface, #fff);
  color: var(--ink);
}

.error {
  color: var(--danger, #b3261e);
  font-weight: 600;
  margin: 0.75rem 0 0;
}

@media (prefers-reduced-motion: no-preference) {
  .answer-row input[aria-invalid='true'] {
    animation: shake 400ms ease-out;
  }

  .actions button.result {
    animation: pop-in 320ms ease-out both;
  }

  .error {
    animation: fade-slide-in 200ms ease-out both;
  }
}
</style>
