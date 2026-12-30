import type { Difficulty, OperationType, Task } from '../types'

/** Selection weights, in percent. Must sum to 100. */
export const WEIGHTS: Record<OperationType, number> = {
  addition: 50,
  subtraction: 25,
  multiplication: 15,
  division: 10,
}

const MULTIPLICATION_FACTORS = [2, 3, 4, 5, 10] as const
const DIVISION_FACTORS = [2, 4] as const

/**
 * Cents per unit of every amount on a difficulty level.
 * Level 1 uses 50-cent steps, level 2 10-cent steps, level 3 5-cent steps, level 4 no restriction.
 */
const DIFFICULTY_STEP: Record<Difficulty, number> = { '1': 50, '2': 10, '3': 5, '4': 1 }

function intInRange(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function pick<T>(rng: () => number, values: readonly T[]): T {
  return values[Math.floor(rng() * values.length)]
}

/** Picks a value in [min, max] that is an exact multiple of step. */
function stepMultipleIn(rng: () => number, min: number, max: number, step: number): number {
  const lo = Math.ceil(min / step)
  const hi = Math.floor(max / step)
  return intInRange(rng, lo, hi) * step
}

export function generateTask(rng: () => number = Math.random, difficulty: Difficulty = '4'): Task {
  const draw = rng() * 100
  let type: OperationType = 'division'
  if (draw < WEIGHTS.addition) type = 'addition'
  else if (draw < WEIGHTS.addition + WEIGHTS.subtraction) type = 'subtraction'
  else if (draw < WEIGHTS.addition + WEIGHTS.subtraction + WEIGHTS.multiplication) {
    type = 'multiplication'
  }

  const step = DIFFICULTY_STEP[difficulty]
  switch (type) {
    case 'addition': {
      const startCents = stepMultipleIn(rng, 100, 999, step)
      const affectCents = stepMultipleIn(rng, 100, 999, step)
      return { type, startCents, affectCents, resultCents: startCents + affectCents }
    }
    case 'subtraction': {
      const startCents = stepMultipleIn(rng, 500, 1999, step)
      const affectCents = stepMultipleIn(rng, 100, startCents - 100, step)
      return { type, startCents, affectCents, resultCents: startCents - affectCents }
    }
    case 'multiplication': {
      const startCents = stepMultipleIn(rng, 100, 999, step)
      const factor = pick(rng, MULTIPLICATION_FACTORS)
      return { type, startCents, factor, resultCents: startCents * factor }
    }
    case 'division': {
      // Generated backwards from the result so division is always exact in cents.
      const factor = pick(rng, DIVISION_FACTORS)
      const resultCents = stepMultipleIn(rng, 100, 999, step)
      return { type, startCents: resultCents * factor, factor, resultCents }
    }
  }
}
