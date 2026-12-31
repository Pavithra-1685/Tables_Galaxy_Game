import { Capacitor } from '@capacitor/core'
import type { LearningState } from '../types'

const SERVER_URL_KEY = 'tables-galaxy-server-url'
const TOKEN_KEY = 'tables-galaxy-session-token'

export interface Student {
  id: string
  name: string
}

export interface AuthResponse {
  student: Student
  state: LearningState
  token?: string
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

/** Empty on the web (same-origin dev proxy); on mobile, the parent enters the LAN server URL. */
export function getServerUrl(): string {
  try {
    return window.localStorage.getItem(SERVER_URL_KEY) ?? ''
  } catch {
    return ''
  }
}

export function setServerUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, '')
  try {
    if (clean) window.localStorage.setItem(SERVER_URL_KEY, clean)
    else window.localStorage.removeItem(SERVER_URL_KEY)
  } catch {
    // Ignore storage errors.
  }
}

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token)
    else window.localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore storage errors.
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = getServerUrl().replace(/\/+$/, '')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${base}${path}`, {
      ...init,
      credentials: 'include',
      headers,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the learning server. Check the connection settings or Wi-Fi.')
  }

  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    // Non-JSON response (e.g. proxy error page).
  }
  if (!res.ok) {
    if (res.status === 401 && path !== '/api/login') setToken(null)
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : 'Something went wrong. Please try again.'
    throw new ApiError(res.status, message)
  }
  return body as T
}

export async function checkServer(url?: string): Promise<void> {
  const base = (url ?? getServerUrl()).replace(/\/+$/, '')
  let res: Response
  try {
    res = await fetch(`${base}/api/health`, { cache: 'no-store' })
  } catch {
    throw new ApiError(0, 'Could not reach that server address. Check the URL and Wi-Fi.')
  }
  if (!res.ok) throw new ApiError(res.status, 'That address replied, but it is not the Tables Galaxy server.')
}

export const api = {
  me: (signal?: AbortSignal) => request<{ student: Student | null }>('/api/me', { signal }),

  signUp: (name: string, pin: string, initialState?: LearningState) =>
    request<AuthResponse>('/api/students', {
      method: 'POST',
      body: JSON.stringify({ name, pin, initialState }),
    }),

  logIn: (name: string, pin: string) =>
    request<AuthResponse>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ name, pin }),
    }),

  logOut: () => request<{ ok: boolean }>('/api/logout', { method: 'POST' }),

  getProgress: (signal?: AbortSignal) => request<{ state: LearningState }>('/api/progress', { signal }),

  saveProgress: (state: LearningState) =>
    request<{ state: LearningState }>('/api/progress', {
      method: 'PUT',
      body: JSON.stringify(state),
    }),
}
