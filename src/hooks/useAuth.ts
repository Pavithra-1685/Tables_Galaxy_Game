import { useCallback, useEffect, useState } from 'react'
import { api, type Student } from '../lib/api'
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

  const signUp = useCallback(async (name: string, pin: string) => {
    const legacy = consumeLegacyState()
    const res = await api.signUp(name, pin, legacy)
    setStudent(res.student)
    return res
  }, [])

  const logIn = useCallback(async (name: string, pin: string) => {
    const res = await api.logIn(name, pin)
    setStudent(res.student)
    return res
  }, [])

  const logOut = useCallback(async () => {
    await api.logOut()
    setStudent(null)
  }, [])

  return { student, loading, signUp, logIn, logOut }
}
