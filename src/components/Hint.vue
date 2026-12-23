<script setup lang="ts">
import { ref, useId } from 'vue'

const props = defineProps<{
  label: string
  text: string
}>()

const hintId = useId()
const buttonRef = ref<HTMLButtonElement | null>(null)

function onToggle(event: Event): void {
  const newState = (event as unknown as { newState?: string }).newState
  if (buttonRef.value) {
    buttonRef.value.setAttribute('aria-expanded', String(newState === 'open'))
  }
}
</script>

<template>
  <span class="hint">
    <button
      ref="buttonRef"
      type="button"
      class="hint-button"
      :aria-label="props.label"
      aria-expanded="false"
      :interestfor="hintId"
      :popovertarget="hintId"
      popovertargetaction="show"
    >
      ?
    </button>
    <div :id="hintId" popover="hint" role="tooltip" class="hint-popover" @toggle="onToggle">
      {{ props.text }}
    </div>
  </span>
</template>

<style scoped>
.hint {
  display: inline-flex;
  flex: none;
}

.hint-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  min-height: 28px;
  padding: 0;
  border: 1px solid var(--border, #c9cdd6);
  border-radius: 999px;
  background: var(--surface, #fff);
  color: var(--accent, #0b57d0);
  font: inherit;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color 150ms ease-out,
    border-color 150ms ease-out,
    color 150ms ease-out,
    scale 150ms ease-out;
}

.hint-button:hover {
  border-color: var(--accent, #0b57d0);
  background: var(--accent-soft, #e8f0fe);
}

.hint-button:active {
  scale: 0.94;
}

.hint-popover {
  max-width: min(18rem, calc(100vw - 2rem));
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--border, #c9cdd6);
  border-radius: 0.85rem;
  background: var(--popover, #1f2430);
  color: var(--popover-ink, #fff);
  box-shadow: 0 12px 32px rgb(15 23 42 / 0.28);
  font: inherit;
  font-size: 0.92rem;
  line-height: 1.45;
  z-index: 50;
}

@supports (position-area: block-end) {
  .hint-popover {
    inset: auto;
    margin: 0;
    position-area: block-end;
    position-try-fallbacks: flip-block;
    transform-origin: top center;
  }
}

@supports not (position-area: block-end) {
  .hint-popover {
    position: fixed;
    inset: auto 1rem 1rem auto;
    width: min(18rem, calc(100vw - 2rem));
  }
}

@media (prefers-reduced-motion: no-preference) {
  .hint-popover:is(:popover-open, .\:popover-open) {
    animation: hint-in 160ms ease-out both;
  }
}

@keyframes hint-in {
  from {
    opacity: 0;
    scale: 0.95;
    translate: 0 -4px;
  }
}
</style>
