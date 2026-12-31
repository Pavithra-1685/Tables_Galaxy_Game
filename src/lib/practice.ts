import type { Operation, Question } from '../types'

/** Starter numbers for each independent maths-practice category. */
export const PRACTICE_DEFAULTS: Record<Operation, [number, number]> = {
  add: [12, 8],
  sub: [12, 8],
  mul: [12, 8],
  div: [24, 6],
}

export function answerFor(op: Operation, a: number, b: number): number {
  switch (op) {
    case 'add': return a + b
    case 'sub': return Math.max(a, b) - Math.min(a, b)
    case 'mul': return a * b
    case 'div': return b ? a / b : 0
  }
}

/** Builds the first practice question, reusing the existing Question shape. */
export function makePracticeSeed(op: Operation, a: number, b: number): Question {
  const normA = op === 'sub' ? Math.max(a, b) : a
  const normB = op === 'sub' ? Math.min(a, b) : b
  return {
    id: 'seed',
    op,
    a: normA,
    b: normB,
    answer: answerFor(op, normA, normB),
    reason: 'new',
    familiarity: 'unseen',
    levelId: null,
  }
}
