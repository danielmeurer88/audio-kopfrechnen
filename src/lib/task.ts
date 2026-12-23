import type { OperationType, Task } from '../types'

/** Selection weights, in percent. Must sum to 100. */
export const WEIGHTS: Record<OperationType, number> = {
  addition: 50,
  subtraction: 25,
  multiplication: 15,
  division: 10,
}

const MULTIPLICATION_FACTORS = [2, 3, 4, 5, 10] as const
const DIVISION_FACTORS = [2, 4] as const

function intInRange(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function pick<T>(rng: () => number, values: readonly T[]): T {
  return values[Math.floor(rng() * values.length)]
}

export function generateTask(rng: () => number = Math.random): Task {
  const draw = rng() * 100
  let type: OperationType = 'division'
  if (draw < WEIGHTS.addition) type = 'addition'
  else if (draw < WEIGHTS.addition + WEIGHTS.subtraction) type = 'subtraction'
  else if (draw < WEIGHTS.addition + WEIGHTS.subtraction + WEIGHTS.multiplication) {
    type = 'multiplication'
  }

  switch (type) {
    case 'addition': {
      const startCents = intInRange(rng, 100, 999)
      const affectCents = intInRange(rng, 100, 999)
      return { type, startCents, affectCents, resultCents: startCents + affectCents }
    }
    case 'subtraction': {
      const startCents = intInRange(rng, 500, 1999)
      const affectCents = intInRange(rng, 100, startCents - 100)
      return { type, startCents, affectCents, resultCents: startCents - affectCents }
    }
    case 'multiplication': {
      const startCents = intInRange(rng, 100, 999)
      const factor = pick(rng, MULTIPLICATION_FACTORS)
      return { type, startCents, factor, resultCents: startCents * factor }
    }
    case 'division': {
      // Generated backwards from the result so division is always exact in cents.
      const factor = pick(rng, DIVISION_FACTORS)
      const resultCents = intInRange(rng, 100, 999)
      return { type, startCents: resultCents * factor, factor, resultCents }
    }
  }
}
