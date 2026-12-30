import { useCallback, useState } from 'react'
import { recordSession } from '../lib/learningModel'
import { clearLearningState, loadLearningState, saveLearningState } from '../lib/store'
import type { LearningState, SessionResult } from '../types'

export function useLearning() {
  const [state, setState] = useState<LearningState>(loadLearningState)

  const addSession = useCallback((result: SessionResult) => {
    setState((current) => {
      const next = recordSession(current, result)
      saveLearningState(next)
      return next
    })
  }, [])

  const reset = useCallback(() => {
    const next = clearLearningState()
    setState(next)
  }, [])

  return { state, addSession, reset }
}
