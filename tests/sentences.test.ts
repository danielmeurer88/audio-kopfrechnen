import { describe, expect, it } from 'vitest'
import { renderSentence } from '../src/lib/sentences'
import type { Language, Task } from '../src/types'

const TASKS: Task[] = [
  { type: 'addition', startCents: 350, affectCents: 440, resultCents: 790 },
  { type: 'subtraction', startCents: 1020, affectCents: 270, resultCents: 750 },
  { type: 'multiplication', startCents: 225, factor: 4, resultCents: 900 },
  { type: 'division', startCents: 1040, factor: 2, resultCents: 520 },
]

describe('renderSentence', () => {
  it('matches the examples from project.md (German)', () => {
    expect(renderSentence(TASKS[0], 'de')).toBe('Addiere 4 Euro und 40 Cents zu 3 Euro und 50 Cents!')
    expect(renderSentence(TASKS[1], 'de')).toBe('Subtrahiere 2 Euro und 70 Cents von 10 Euro und 20 Cents!')
    expect(renderSentence(TASKS[2], 'de')).toBe('Was ist das Vierfache von 2 Euro und 25 Cents?')
    expect(renderSentence(TASKS[3], 'de')).toBe('Was ist die Hälfte von 10 Euro und 40 Cents?')
  })

  it('renders every operation in English and Spanish', () => {
    expect(renderSentence(TASKS[0], 'en')).toBe('Add 4 euros and 40 cents to 3 euros and 50 cents!')
    expect(renderSentence(TASKS[1], 'es')).toBe('¡Resta 2 euros y 70 céntimos de 10 euros y 20 céntimos!')
    expect(renderSentence(TASKS[2], 'en')).toBe('What is four times of 2 euros and 25 cents?')
    expect(renderSentence(TASKS[3], 'es')).toBe('¿Cuál es la mitad de 10 euros y 40 céntimos?')
  })

  it('uses word forms for every multiplication and division factor', () => {
    const languages: Language[] = ['de', 'en', 'es']
    for (const lang of languages) {
      // Starting amounts use digits that never collide with the factor being tested.
      for (const factor of [2, 3, 4, 5, 10]) {
        expect(renderSentence({ type: 'multiplication', startCents: 150, factor, resultCents: 150 * factor }, lang)).not.toMatch(new RegExp(`\\b${factor}\\b`))
      }
      expect(renderSentence({ type: 'division', startCents: 300, factor: 2, resultCents: 150 }, lang)).not.toMatch(/\b2\b/)
      expect(renderSentence({ type: 'division', startCents: 600, factor: 4, resultCents: 150 }, lang)).not.toMatch(/\b4\b/)
    }
  })
})
