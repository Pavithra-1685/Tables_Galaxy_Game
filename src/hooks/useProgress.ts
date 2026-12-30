import { useCallback, useState } from 'react'
import { clearProgress, loadProgress, saveProgress, withResult } from '../lib/progress'
import type { Progress, SessionResult } from '../types'

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(loadProgress)

  const recordResult = useCallback((result: SessionResult) => {
    setProgress((current) => {
      const next = withResult(current, result)
      saveProgress(next)
      return next
    })
  }, [])

  const resetProgress = useCallback(() => {
    const next = clearProgress()
    setProgress(next)
  }, [])

  return { progress, recordResult, resetProgress }
}
