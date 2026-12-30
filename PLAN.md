# Audio-Kopfrechnen — Implementation Plan

> Source of truth: [`project.md`](./project.md)
> Stack: HTML · TypeScript · Vue (latest, Vue 3, Composition API, `<script setup>`)
> Status: Plan only — no implementation yet. This document is the step-by-step build order.
> Shaped in part by Modern Web Guidance (native form controls, labels, focus management,
> `:user-invalid`, live regions, `lang`, `inputmode`, flex/grid + `dvh` layout).

---

## 1. Goal

A single-page, centered exercise app for everyday mental arithmetic with money:

1. A short everyday equation (one sentence, in German / English / Spanish) is **spoken**
   via the browser's text-to-speech API.
2. The user answers by typing the result as **Euro + Cent** and submitting.
3. Correct → a green "next task" button appears. Wrong → focus returns to the Euro field
   and a red "go ahead anyway" button appears.

No backend, no accounts, no score — a pure client-side training tool.

## 2. Non-goals (v1)

- Backend, login, persistence of results, leaderboards, streaks/scores.
- Server-side / cloud TTS, custom voice or pitch selection (pitch fixed at `1`).
- Timers, difficulty progression, history/review of past tasks.
- PWA / offline installability (may be revisited later).

## 3. Key decisions (made explicit, so implementation does not stall)

| # | Decision | Rationale |
|---|----------|-----------|
| D1 | **All money math in integer cents** (`number` of cents, never floats). `value = euro * 100 + cent`. | `7.90` is not exactly representable in binary floating point; cents are exact. |
| D2 | **Task model stores numbers, not text.** A task is `{ type, startCents, affectCents \| factor, resultCents }`. Sentence rendering is a separate, pure function of task + language. | Language switching can re-render the *same* task in another language; tests can check numbers and wording independently. |
| D3 | **Answer inputs are `type="text"` with `inputmode="numeric"`, `pattern="[0-9]*"`, `autocomplete="off"`** (not `type="number"`). | Spec intent is numeric entry, but `type="number"` adds spinner buttons and drops leading zeros (`05` → `5`), which breaks the Euro/Cent split. `inputmode` gives a numeric keyboard on mobile. Validation is done in code (see Step 5). |
| D4 | **Task text display is a read-only `<p lang="…">`**, not an editable `<textarea>`. | The spec's "text area" is a *display* of the equation; a `<p>` is the correct semantics and is announced correctly. |
| D5 | **Reset = stop speech + clear the answer fields; the current task is kept** (user can replay / retry). Generating a new task happens only via the green/red result button. | "Reset" and "next task" must mean different things, otherwise one of the two buttons is redundant. ⚠️ See Open Question Q1 — change if the author meant "reset = new task". |
| D6 | **Language change keeps the current task**, stops speech, re-renders the sentence + all UI strings in the new language, and updates `<html lang>`. | Preserves the user's place; trivial once D2 is in place. |
| D7 | **Speech speed applies to the next utterance.** Changing the select mid-playback does not alter the utterance already playing. | `SpeechSynthesisUtterance.rate` is fixed at creation time. |
| D8 | **Only native HTML controls** (`<button>`, `<select>`, `<input>`, `<p>`). No custom div-buttons, no custom select. | Native controls bring keyboard support, focus rings and ARIA for free. |
| D9 | **Wrong answer: keep the entered values**, focus the Euro field, show the red skip button. Correct answer: move focus to the green next button. | Spec requires the focus jump on wrong; focus must always land somewhere predictable after state changes. |
| D10 | **Persist only language + speech rate** in `localStorage` (best-effort, wrapped in try/catch). | Small quality-of-life win; no results data. |

## 4. Domain rules

### 4.1 Operation weights (tunable constant, sums to 100)

| Operation | Weight | Notes |
|-----------|--------|-------|
| Addition | 50% | Most likely |
| Subtraction | 25% | |
| Multiplication | 15% | |
| Division | 10% | Least likely |

Selected via cumulative thresholds over one `Math.random()` draw. The weights live in one
`WEIGHTS` constant so they can be retuned without touching generation logic.
⚠️ Spec says addition is most likely and division least; the split between subtraction and
multiplication is a proposed default (Q2).

### 4.2 Operand ranges (integer cents, all results exact and non-negative)

| Operation | Starting value | Affecting value | Result guarantee |
|-----------|----------------|-----------------|------------------|
| Addition | 100–999 (1,00–9,99 €) | 100–999 | ≤ 19,98 € |
| Subtraction | 500–1999 | 100 … starting − 100 | ≥ 1,00 € (never negative) |
| Multiplication | 100–999 | factor ∈ {2, 3, 4, 5, 10}, uniform | ≤ 99,90 € |
| Division | derived: `result × factor` | factor ∈ {2, 4}, uniform; result 100–999 | exact division, no remainders, result in cents |

Division is generated **backwards** (pick result and factor, then compute the starting
value) so the spoken sentence always divides exactly into whole cents.

### 4.3 Money phrasing (digits, not number words)

Amounts are always spoken as digits split into Euro and Cent parts, with correct
singular/plural, e.g.:

- de: `3 Euro und 50 Cents` · `1 Euro und 1 Cent` · `0 Euro und 50 Cents`
- en: `3 euros and 50 cents` · `1 euro and 1 cent`
- es: `3 euros y 50 céntimos` · `1 euro y 1 céntimo`

This keeps the sentence template identical across operations and makes TTS pronounce the
amount reliably. A shared `formatMoneyWords(cents, lang)` helper is the single source of
truth for this.

### 4.4 Sentence templates (one short sentence per operation × language)

Placeholders: `{a}` = affecting amount, `{s}` = starting amount (both via §4.3),
`{f}` = factor phrase (§4.5). Multiplication/division are questions; addition/subtraction
are imperatives — matching the examples in `project.md`.

| Operation | de | en | es |
|-----------|----|----|----|
| Addition | `Addiere {a} zu {s}!` | `Add {a} to {s}!` | `¡Añade {a} a {s}!` |
| Subtraction | `Subtrahiere {a} von {s}!` | `Subtract {a} from {s}!` | `¡Resta {a} de {s}!` |
| Multiplication | `Was ist {f} von {s}?` | `What is {f} of {s}?` | `¿Cuál es {f} de {s}?` |
| Division | `Was ist {f} von {s}?` | `What is {f} of {s}?` | `¿Cuál es {f} de {s}?` |

### 4.5 Factor words (never spoken as bare numbers)

| Factor | Multiplication — de | en | es | Division — de | en | es |
|--------|---------------------|----|----|---------------|----|----|
| 2 | das Doppelte | double | el doble | die Hälfte | half | la mitad |
| 3 | das Dreifache | triple | el triple | — | — | — |
| 4 | das Vierfache | four times | el cuádruple | das Viertel | quarter | un cuarto |
| 5 | das Fünffache | five times | cinco veces | — | — | — |
| 10 | das Zehnfache | ten times | diez veces | — | — | — |

⚠️ All 12 template sets need a native-speaker review pass before release (Step 7).
German examples in `project.md` use the same pattern (e.g. *Vierfache*, *Hälfte*).

## 5. Speech (Web Speech API)

- Use `window.speechSynthesis` + `SpeechSynthesisUtterance`. Feature-detect; if
  unsupported, disable the play button with an explanatory note and fall back to the
  text display (the app must remain usable without audio).
- **Voice selection:** on `voiceschanged` (voices load asynchronously), pick the first
  voice whose `lang` starts with `de` / `en` / `es` matching the UI language
  (prefer `de-DE`, `en-US`, `es-ES`). Cache the list; fall back to the default voice with
  `utterance.lang` set correctly if no match.
- **Play/Pause:** `speak()` on Play; `pause()` / `resume()` on the toggle — never re-speak
  a half-finished sentence. Before every new `speak()`, call `cancel()` to clear the queue.
- **End of utterance** (`onend` / `onerror`): return the button to the Play state.
- **Rate:** from the Row-1 select — presets `0.75×`, `1×` (default), `1.25×`, `1.5×`,
  `2×` mapped to `utterance.rate`. Native `<select>`, labelled, `type="button"`-safe.
- **Reset** (§3 D5): `cancel()` + clear inputs; task unchanged.
- Autoplay policy: speech only ever starts from a user gesture (Play click) — never on
  mount or on language change.

## 6. UI layout (single centered card)

```
┌─────────────────────────────────────────────────┐
│  [🇩🇪] [🇬🇧] [🇪🇸]                    ← top-right, header
│                                                 │
│  <h1> Audio-Kopfrechnen </h1>                   │
│                                                 │
│  ROW 1  [ ▶ Play ] [ ↺ Reset ]  Tempo: [select]  [Skip task]│
│  ROW 2  [ 👁 Show / Hide task text ]             │
│         (hidden) <p> Addiere … </p>             │
│  ROW 3  [ Euro ] , [ Cent ] €                   │
│  ROW 4  [ Submit ]                              │
│         ↳ correct: [ ✓ Next task ]  (green)     │
│         ↳ wrong:   [ → Nocheinmal prüfen ] (red)  │
└─────────────────────────────────────────────────┘
```

- Page: `display: grid; place-content: center; min-block-size: 100dvh`; card `max-width`
  ≈ 32–40 rem, responsive, flex rows that wrap on narrow viewports. DOM order = visual
  order = tab order (no CSS reordering of interactive elements).
- Row 1: Play/Pause button swaps icon + accessible label (`aria-pressed` reflects
  playing state; icon is `aria-hidden`, name comes from text). Reset button. Native
  `<select>` for speed with a visible `<label>`.
- Row 2: toggle `<button aria-expanded aria-controls="task-text">`; the text block uses
  the `hidden` attribute when collapsed (removes it from tab order and the a11y tree).
  Default: hidden — the exercise is audio-first; the text is a hint.
- Row 3: Euro input + literal `,` separator + Cent input + literal `€`. Both inputs have
  visible `<label>`s (visually hidden labels are acceptable if the `,`/`€` layout is
  preserved, but a real `<label for>` is mandatory). `inputmode="numeric"`,
  `enterkeyhint="next"` on Euro, `enterkeyhint="done"` on Cent. Euro: `min 0`, Cent:
  `min 0 max 99`; both must be integers. Empty field on submit = invalid (see Step 5).
- Row 4: `<button type="submit">` inside a single `<form>` (`@submit.prevent`).
  After checking, the submit button is replaced by exactly one result button:
  - **Correct:** green button, focus moves to it, polite live-region announcement.
  - **Wrong:** red button ("go ahead anyway"), focus jumps to the Euro input, inputs
    preserved, polite announcement. Clicking red generates the next task (no score
    penalty tracking in v1).
- Result buttons are `type="button"` (they are not form submissions) and use colour
  **plus** an icon/text label — never colour alone.
- All interactive targets ≥ 48 px on coarse pointers, `:focus-visible` outline
  (≥ 3:1 against background), `lang` on `<html>` updated on language change, and a
  single polite `aria-live` region for correct/wrong announcements.

## 7. Project structure

```
Audio-Kopfrechnen/
├── project.md
├── PLAN.md                      ← this file
├── index.html                   ← <html lang="de">, <title>, #app mount
├── package.json                 ← Vue 3, TypeScript, Vite, Vitest, Vue Test Utils, Playwright
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.ts                  ← createApp, mount
│   ├── App.vue                  ← header (language switcher) + centered card + <main>
│   ├── types.ts                 ← Language, OperationType, Task, AnswerPhase
│   ├── lib/
│   │   ├── money.ts             ← cents helpers, formatMoneyWords, parse/validate input
│   │   ├── task.ts              ← weighted generator (injectable RNG for tests)
│   │   ├── sentences.ts         ← templates + factor phrases (§4.4, §4.5)
│   │   └── i18n.ts              ← UI strings for de/en/es
│   ├── services/
│   │   └── speech.ts            ← SpeechService wrapper (voices, rate, pause/resume)
│   ├── composables/
│   │   └── useSpeech.ts         ← reactive isPlaying/isPaused + actions
│   └── components/
│       ├── LanguageSwitcher.vue ← flag buttons, aria-pressed group
│       ├── DifficultySelector.vue ← difficulty select, levels 1–3
│       ├── PlaybackControls.vue ← Row 1: play/pause, reset, speed select
│       ├── TaskTextToggle.vue   ← Row 2: toggle + hidden text block
│       └── AnswerForm.vue       ← Row 3 + Row 4: inputs, submit, result buttons
└── tests/                       ← unit + component tests (see Step 8)
```

## 8. Implementation steps

### Step 0 — Scaffold (Vue 3 + TypeScript + Vite)

- [ ] `npm create vite@latest` with Vue + TypeScript template; install deps.
- [ ] Configure `vite.config.ts` with Vitest; add `tsconfig` strict mode.
- [ ] Minimal `index.html` + `main.ts` + `App.vue` rendering a heading; verify
      `npm run dev`, `npm run build` (type-check passes), `npm run test` runs.
- **Acceptance:** empty app builds and serves; type errors fail the build.

### Step 1 — Domain core: money, generator, sentences (pure TypeScript, no Vue)

- [ ] `types.ts`: `Language = 'de' | 'en' | 'es'`, `OperationType`,
      `Task = { type, startCents, affectCents? | factor?, resultCents }`.
- [ ] `lib/money.ts`: `combine(euro, cent)`, `split(cents)`, `formatMoneyWords(cents, lang)`
      (singular/plural, zero handling), `parseAnswer(euroRaw, centRaw)` →
      `{ ok, cents } | { ok: false, error: 'euro' | 'cent' }` (rejects empty, non-digits,
      decimals, cent > 99, negative).
- [ ] `lib/task.ts`: `generateTask(rng = Math.random): Task` implementing §4.1/§4.2.
      The RNG is a parameter so tests can be deterministic.
- [ ] `lib/sentences.ts`: `renderSentence(task, lang): string` implementing §4.4/§4.5.
- **Acceptance:** unit tests pass — generator invariants hold over 10,000 draws
      (weights within tolerance, subtraction never negative, division always exact,
      factor sets respected); all 12 template combinations render; money words cover
      0/1/2/plural and both parts.

### Step 2 — Speech service (framework-free)

- [ ] `services/speech.ts`: `SpeechService` class with `supported`, `loadVoices()`
      (incl. `voiceschanged`), `pickVoice(lang)`, `speak(text, { lang, rate })`,
      `pause()`, `resume()`, `cancel()`, `onEnd`/`onError` callbacks. Always `cancel()`
      before `speak()`; guard every call when `!supported`.
- [ ] `composables/useSpeech.ts`: wraps the service with reactive `isPlaying`,
      `isPaused`, and `play(text, lang, rate)` / `togglePause()` / `stop()`.
- **Acceptance:** manual check in Chrome/Edge/Firefox/Safari — sentence is spoken in
      the correct language, pause/resume works mid-sentence, rate select changes speed,
      Reset stops audio immediately, unsupported-browser path disables Play gracefully.
      Unit tests mock `speechSynthesis` and assert call order (`cancel` before `speak`,
      `pause`/`resume` pairing, `onend` resets state).

### Step 3 — i18n for UI chrome

- [ ] `lib/i18n.ts`: dictionary for all UI strings (heading, Play/Pause, Reset, speed
      label, show/hide text, Euro/Cent labels, Submit, Next task, Nocheinmal prüfen,
      correct/wrong announcements, unsupported-speech note) in de/en/es.
- [ ] A single reactive `language` ref in `App.vue` (default `de`), persisted per D10.
- **Acceptance:** switching language updates every visible string + `<html lang>`
      instantly, without reload.

### Step 4 — Components (presentational, props/emits only)

- [ ] `LanguageSwitcher.vue`: three flag buttons (inline SVG flags, `aria-pressed`,
      grouped with `aria-label`); emits `select(language)`.
- [ ] `PlaybackControls.vue`: Row 1 — Play/Pause toggle, Reset, speed `<select>`.
      Emits `play-pause`, `reset`, `rate-change`.
- [ ] `TaskTextToggle.vue`: Row 2 — toggle button + `hidden` text block bound to
      `aria-expanded` / `aria-controls`; shows the rendered sentence.
- [ ] `AnswerForm.vue`: Row 3 inputs + Row 4 submit/result area. Emits `submit`
      with raw strings; renders the green/red result button when given a phase.
- **Acceptance:** each component renders and emits correctly in isolation (Vitest +
      Vue Test Utils); keyboard-only pass works through all controls.

### Step 5 — App composition & state machine

State in `App.vue`:

```
language, rate, task, showText, euroRaw, centRaw,
phase: 'answering' | 'correct' | 'wrong'
isPlaying / isPaused (from useSpeech)
```

- [ ] Mount: generate first task, restore language/rate from `localStorage`.
- [ ] `onSubmit`: validate via `parseAnswer` (invalid format → mark the field
      `aria-invalid`, show a hint, keep `phase: 'answering'`, do not announce
      correct/wrong); else compare cents with `task.resultCents`:
      - correct → `phase: 'correct'`, stop speech, focus the green button, announce.
      - wrong → `phase: 'wrong'`, focus Euro input, announce (inputs kept).
- [ ] Result buttons → generate a new task, clear inputs, reset `phase`, focus the
      Euro input (or Play? — Euro, per the answer-first flow), stop speech.
- [ ] Language change → stop speech, keep task, re-render sentence + strings.
- [ ] Reset → stop speech, clear inputs only (D5).
- [ ] Validation timing: validate on submit and on `blur` after interaction only
      (never while typing); use `:user-invalid` styling plus `aria-invalid` synced in
      JS; clear errors on `input`.
- **Acceptance:** full happy path + wrong path + reset + language switch verified
      manually; focus lands exactly as specified in every transition.

### Step 6 — Styling & accessibility polish

- [ ] Centered card (grid `place-content: center`, `100dvh`), flex rows with `gap`,
      `flex-wrap` for narrow screens; `rem` units, `font: inherit` on inputs,
      min-height ≥ 48 px touch targets.
- [ ] Green/red result buttons distinguishable by icon + text, not colour alone.
- [ ] `:focus-visible` outlines, visible labels, hint text via `aria-describedby`,
      single polite `aria-live` region, `hidden` (not `display:none` toggles via JS
      state only) for the task text.
- [ ] Respect `prefers-reduced-motion` (no animations needed beyond, at most, a
      subtle fade on the text block — keep it minimal).
- **Acceptance:** keyboard-only walkthrough, axe/Lighthouse audit clean, screen-reader
      check (NVDA/VoiceOver) for labels, live announcements and focus jumps.

### Step 7 — Language & content review

- [ ] Native-speaker (or careful dictionary) review of all 12 sentence templates,
      factor phrases and UI strings. Fix grammar (e.g. German *das Doppelte von…*,
      Spanish *el cuádruple de…*).
- [ ] Verify TTS pronounces every template acceptably in each browser's default
      voice; adjust wording (not digits) if a template is mispronounced.
- **Acceptance:** reviewed templates signed off; no template reads ambiguously
      (e.g. affecting/starting order in addition and subtraction).

### Step 8 — Testing & hardening

- [ ] Unit: money, generator, sentences (Step 1 criteria), i18n completeness
      (every key present in all three languages).
- [ ] Component: PlaybackControls toggle states, AnswerForm validation, result
      button rendering per phase, LanguageSwitcher `aria-pressed`.
- [ ] Integration (Vitest): submit correct → green + focus; submit wrong → red +
      focus Euro; reset keeps task; language switch re-renders same task.
- [ ] E2E (Playwright): full flow with `speechSynthesis` stubbed; keyboard-only flow;
      narrow-viewport layout check (375 px).
- [ ] Browser matrix: Chrome, Edge, Firefox, Safari (desktop + one mobile viewport).
- **Acceptance:** all suites green; `npm run build` clean; manual matrix signed off.

## 9. Risks & mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| `speechSynthesis` voices load asynchronously / missing language voice | Sentence spoken in wrong language | `voiceschanged` handling, `utterance.lang` fallback, feature detection (Step 2) |
| `pause()`/`resume()` quirks (notably Chrome long-utterance bugs) | Playback stalls | Keep utterances short (one sentence by design); cancel-then-speak on retry; test matrix |
| Float rounding in money | Wrong answer judged incorrectly | Integer cents everywhere (D1) |
| Division producing fractional cents | Unanswerable task | Backwards generation from result × factor (§4.2) |
| Subtraction producing negative results | Unanswerable task | Affecting value capped at starting − 100 (§4.2) |
| Flag emoji rendering varies by OS | Language buttons look inconsistent | Inline SVG flags + text alternative, `aria-pressed` |
| TTS wording mispronounced in one locale | Confusing exercise | Step 7 review; digits for amounts (§4.3) |

## 10. Open questions (proposed defaults above; confirm or override)

1. **Q1 — Reset semantics.** Default (D5): stop speech + clear answers, keep the task.
   Alternative: Reset generates a brand-new task.
2. **Q2 — Exact weights.** Default 50 / 25 / 15 / 10 (addition / subtraction /
   multiplication / division). Confirm the subtraction-vs-multiplication order.
3. **Q3 — Operand ranges.** Defaults in §4.2 (e.g. addition operands 1,00–9,99 €).
   Are larger amounts (e.g. up to 99 €) desired?
4. **Q4 — Wrong answer reveal.** Default: the red button just moves on; the correct
   result is *not* shown. Alternative: show the correct answer before allowing skip.
5. **Q5 — Speed presets.** Default 0.75× / 1× / 1.25× / 1.5× / 2×. Confirm.
6. **Q6 — Default language.** Default German (`de`), matching `project.md` examples.

## 11. Definition of Done

- [ ] All 8 steps complete; `npm run build` and full test suite pass.
- [ ] A task can be heard, answered, corrected, skipped and replaced entirely by
      keyboard, in all three languages.
- [ ] Speech pause/resume, speed select, difficulty selector, reset and text toggle all work as specified.
- [ ] Accessibility audit (axe + keyboard + one screen reader) passes.
- [ ] Open questions Q1–Q6 answered and reflected in the code (or defaults kept and
      noted as such).
