export type Language = 'de' | 'en' | 'es'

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
