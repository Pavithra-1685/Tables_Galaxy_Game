import { describe, expect, it } from 'vitest'
import { buildQuestion } from './questions'

describe('buildQuestion', () => {
  it('computes the product and keeps the adaptive metadata', () => {
    const question = buildQuestion(7, 8, 'q-1', 'weak', 'unfamiliar')
    expect(question).toEqual({
      id: 'q-1',
      factorA: 7,
      factorB: 8,
      answer: 56,
      reason: 'weak',
      familiarity: 'unfamiliar',
    })
  })
})
