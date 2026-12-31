import { useCallback, useEffect, useState } from 'react'
import { api, isNativeApp, setToken, type Student } from '../lib/api'
import { consumeLegacyState } from '../lib/store'

export function useAuth() {
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    api
      .me(controller.signal)
      .then((res) => {
        if (active) setStudent(res.student)
      })
      .catch(() => {
        if (active) setStudent(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const signUp = useCallback(async (name: string, pin: string, beforeReveal?: () => Promise<void>) => {
    const legacy = consumeLegacyState()
    const res = await api.signUp(name, pin, legacy)
    if (isNativeApp() && res.token) setToken(res.token)
    await beforeReveal?.()
    setStudent(res.student)
    return res
  }, [])

  const logIn = useCallback(async (name: string, pin: string, beforeReveal?: () => Promise<void>) => {
    const res = await api.logIn(name, pin)
    if (isNativeApp() && res.token) setToken(res.token)
    await beforeReveal?.()
    setStudent(res.student)
    return res
  }, [])

  const logOut = useCallback(async () => {
    try {
      await api.logOut()
    } finally {
      setToken(null)
      setStudent(null)
    }
  }, [])

  return { student, loading, signUp, logIn, logOut }
}
