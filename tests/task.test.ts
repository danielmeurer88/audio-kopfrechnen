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

describe('generateTask with difficulty levels', () => {
  it('defaults to no restrictions (level 3)', () => {
    const rng = () => 0.1
    const task = generateTask(rng)
    expect(task.type).toBe('addition')
    expect(task.startCents).toBe(190)
    expect(task.resultCents).toBe(380)
  })

  it('is deterministic per level', () => {
    const rng = () => 0.1
    expect(generateTask(rng, '1').startCents).toBe(150)
    expect(generateTask(rng, '2').startCents).toBe(190)
    expect(generateTask(rng, '3').startCents).toBe(190)
    expect(generateTask(rng, '4').startCents).toBe(190)
  })

  it('restricts every amount to 50-cent steps on level 1', () => {
    for (let i = 0; i < 5_000; i++) {
      const task = generateTask(undefined, '1')
      expect(task.startCents % 50).toBe(0)
      expect(task.resultCents % 50).toBe(0)
      if (task.type === 'addition' || task.type === 'subtraction') {
        expect(task.affectCents).toBeDefined()
        expect(task.affectCents!).toBeGreaterThanOrEqual(0)
        expect(task.affectCents! % 50).toBe(0)
      }
    }
  })

  it('restricts every amount to 10-cent steps on level 2', () => {
    for (let i = 0; i < 5_000; i++) {
      const task = generateTask(undefined, '2')
      expect(task.startCents % 10).toBe(0)
      expect(task.resultCents % 10).toBe(0)
      if (task.type === 'addition' || task.type === 'subtraction') {
        expect(task.affectCents).toBeDefined()
        expect(task.affectCents! % 10).toBe(0)
      }
    }
  })

  it('leaves amounts unrestricted on level 4', () => {
    const starts = new Set<number>()
    for (let i = 0; i < 2_000; i++) {
      const task = generateTask(undefined, '4')
      starts.add(task.startCents)
      expect(task.startCents % 1).toBe(0)
    }
    expect(starts.size).toBeGreaterThan(100)
    expect([...starts].some((cents) => cents % 50 !== 0)).toBe(true)
  })

  it('restricts every amount to 5-cent steps on level 3', () => {
    for (let i = 0; i < 5_000; i++) {
      const task = generateTask(undefined, '3')
      expect(task.startCents % 5).toBe(0)
      expect(task.resultCents % 5).toBe(0)
      if (task.type === 'addition' || task.type === 'subtraction') {
        expect(task.affectCents).toBeDefined()
        expect(task.affectCents! % 5).toBe(0)
      }
    }
  })

  it('keeps results non-negative and exact on every level', () => {
    for (const difficulty of ['1', '2', '3'] as const) {
      for (let i = 0; i < 2_000; i++) {
        const task = generateTask(undefined, difficulty)
        expect(task.resultCents).toBeGreaterThanOrEqual(100)
        if (task.type === 'addition') {
          expect(task.resultCents).toBe(task.startCents + task.affectCents!)
        } else if (task.type === 'subtraction') {
          expect(task.resultCents).toBe(task.startCents - task.affectCents!)
        } else if (task.type === 'multiplication') {
          expect(task.resultCents).toBe(task.startCents * task.factor!)
        } else {
          expect(task.startCents % task.factor!).toBe(0)
        }
      }
    }
  })
})
