import type { Exercise } from '../core/types'

export interface Result { ok: boolean; message?: string }
export interface StepProps<K extends Exercise['kind']> {
  step: Extract<Exercise, { kind: K }>
  answered: boolean
  onAnswer: (r: Result) => void
  onDone: () => void
}
