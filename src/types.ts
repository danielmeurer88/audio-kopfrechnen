export type Language = 'de' | 'en' | 'es'

/** Training difficulty; 1 restricts values to 50-cent steps, 2 to 10-cent steps, 3 to 5-cent steps, 4 has no restriction. */
export type Difficulty = '1' | '2' | '3' | '4'

export type OperationType = 'addition' | 'subtraction' | 'multiplication' | 'division'

export interface Task {
  type: OperationType
  /** Starting value, in integer cents. */
  startCents: number
  /** Affecting value for addition / subtraction, in integer cents. */
  affectCents?: number
  /** Affecting factor for multiplication / division. */
  factor?: number
  /** Expected result, in integer cents. */
  resultCents: number
}

export type AnswerPhase = 'answering' | 'correct' | 'wrong'
