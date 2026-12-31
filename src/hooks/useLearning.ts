import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { emptyLearningState, recordSession } from '../lib/adventure'
import type { LearningState, SessionResult } from '../types'

export function useLearning(studentId: string | null) {
  const [state, setState] = useState<LearningState>(emptyLearningState)
  const [ready, setReady] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const stateRef = useRef<LearningState>(state)
  const writeQueue = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    if (!studentId) {
      stateRef.current = emptyLearningState()
      setState(stateRef.current)
      setReady(false)
      return
    }
    let active = true
    const controller = new AbortController()
    setReady(false)
    setSyncError(null)
    api
      .getProgress(controller.signal)
      .then((res) => {
        if (active) {
          stateRef.current = res.state
          setState(res.state)
        }
      })
      .catch((err: unknown) => {
        if (active && !controller.signal.aborted) {
          setSyncError(err instanceof Error ? err.message : 'Could not load saved progress.')
        }
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [studentId])

  const persist = useCallback((next: LearningState) => {
    writeQueue.current = writeQueue.current
      .then(() => api.saveProgress(next))
      .then(() => {
        setSyncError(null)
      })
      .catch((err: unknown) => {
        setSyncError(err instanceof Error ? err.message : 'Could not save progress to the server.')
      })
  }, [])

  const apply = useCallback(
    (next: LearningState) => {
      stateRef.current = next
      setState(next)
      persist(next)
    },
    [persist],
  )

  const addSession = useCallback(
    (result: SessionResult) => {
      apply(recordSession(stateRef.current, result))
    },
    [apply],
  )

  const reset = useCallback(() => {
    apply(emptyLearningState())
  }, [apply])

  return { state, ready, syncError, addSession, reset }
}
