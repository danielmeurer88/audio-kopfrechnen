import { describe, expect, it } from 'vitest'
import { generateTask, WEIGHTS } from '../src/lib/task'

describe('generateTask', () => {
  it('weights sum to 100', () => {
    expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBe(100)
  })

  it('produces only valid tasks over 10,000 draws', () => {
    for (let i = 0; i < 10_000; i++) {
      const task = generateTask()
      expect(task.resultCents).toBeGreaterThanOrEqual(0)
      if (task.type === 'addition') {
        expect(task.affectCents).toBeDefined()
        expect(task.resultCents).toBe(task.startCents + task.affectCents!)
      } else if (task.type === 'subtraction') {
        expect(task.affectCents).toBeDefined()
        expect(task.resultCents).toBe(task.startCents - task.affectCents!)
        expect(task.resultCents).toBeGreaterThanOrEqual(100)
      } else if (task.type === 'multiplication') {
        expect([2, 3, 4, 5, 10]).toContain(task.factor)
        expect(task.resultCents).toBe(task.startCents * task.factor!)
      } else {
        expect([2, 4]).toContain(task.factor)
        expect(task.startCents % task.factor!).toBe(0)
        expect(task.resultCents).toBe(task.startCents / task.factor!)
      }
    }
  })

  it('approximates the configured weights', () => {
    const counts: Record<string, number> = {}
    for (let i = 0; i < 10_000; i++) {
      const type = generateTask().type
      counts[type] = (counts[type] ?? 0) + 1
    }
    expect(counts.addition / 10_000).toBeGreaterThan(0.44)
    expect(counts.addition / 10_000).toBeLessThan(0.56)
    expect(counts.division / 10_000).toBeLessThan(0.15)
    expect(counts.division / 10_000).toBeGreaterThan(0.05)
  })

  it('is deterministic with a stubbed RNG', () => {
    const rng = () => 0.1 // Addition branch
    const task = generateTask(rng)
    expect(task.type).toBe('addition')
    // intInRange(0.1, 100, 999) = floor(0.1 * 900) + 100 = 190 for both operands.
    expect(task.startCents).toBe(190)
    expect(task.affectCents).toBe(190)
    expect(task.resultCents).toBe(380)
  })
})
