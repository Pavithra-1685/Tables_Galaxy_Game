import type { LearningState } from '../types'

export interface Student {
  id: string
  name: string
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

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      ...init,
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...init.headers,
      },
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the learning server. Check that it is running.')
  }

  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    // Non-JSON response (e.g. proxy error page).
  }
  if (!res.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : 'Something went wrong. Please try again.'
    throw new ApiError(res.status, message)
  }
  return body as T
}

export const api = {
  me: (signal?: AbortSignal) => request<{ student: Student | null }>('/api/me', { signal }),

  signUp: (name: string, pin: string, initialState?: LearningState) =>
    request<{ student: Student; state: LearningState }>('/api/students', {
      method: 'POST',
      body: JSON.stringify({ name, pin, initialState }),
    }),

  logIn: (name: string, pin: string) =>
    request<{ student: Student; state: LearningState }>('/api/login', {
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
