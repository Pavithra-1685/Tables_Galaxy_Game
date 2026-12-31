import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'

export const SESSION_COOKIE = 'tg_session'
export const SESSION_DAYS = 30
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000

export interface Credentials {
  name: string
  pin: string
}

export type ValidationResult = { ok: true; value: Credentials } | { ok: false; error: string }

export function validateCredentials(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Please enter a name and a 4-digit PIN.' }
  }
  const raw = input as Record<string, unknown>
  const name = typeof raw.name === 'string' ? raw.name.trim().replace(/\s+/g, ' ') : ''
  const pin = typeof raw.pin === 'string' ? raw.pin.trim() : ''

  if (name.length < 2 || name.length > 20) {
    return { ok: false, error: 'Choose a name with 2 to 20 characters.' }
  }
  if (!/^[\p{L}\p{N} _'-]+$/u.test(name)) {
    return { ok: false, error: 'Use letters, numbers, spaces, hyphens or apostrophes in the name.' }
  }
  if (!/^\d{4}$/.test(pin)) {
    return { ok: false, error: 'Your PIN must be exactly 4 numbers.' }
  }
  return { ok: true, value: { name, pin } }
}

export function hashPin(pin: string): string {
  const salt = randomBytes(16)
  const derived = scryptSync(pin, salt, 32)
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`
}

export function verifyPin(pin: string, stored: string): boolean {
  const parts = stored.split('$')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  try {
    const salt = Buffer.from(parts[1], 'hex')
    const expected = Buffer.from(parts[2], 'hex')
    const actual = scryptSync(pin, salt, expected.length)
    return expected.length === actual.length && timingSafeEqual(expected, actual)
  } catch {
    return false
  }
}

export function newSessionToken(): { token: string; tokenHash: string; expiresAt: number } {
  const token = randomBytes(32).toString('base64url')
  return { token, tokenHash: hashToken(token), expiresAt: Date.now() + SESSION_MS }
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function readBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization
  if (!header) return null
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim())
  return match ? match[1] : null
}

export function readCookie(req: IncomingMessage, name: string): string | null {
  const header = req.headers.cookie
  if (!header) return null
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return null
}

export function setSessionCookie(res: ServerResponse, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 24 * 60 * 60}`,
  )
}

export function clearSessionCookie(res: ServerResponse): void {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`)
}

/** Lightweight throttle against PIN guessing on a shared device or classroom network. */
export class LoginThrottle {
  private readonly maxFailures: number
  private readonly windowMs: number
  private attempts = new Map<string, number[]>()

  constructor(maxFailures = 10, windowMs = 5 * 60 * 1000) {
    this.maxFailures = maxFailures
    this.windowMs = windowMs
  }

  isBlocked(key: string, now = Date.now()): boolean {
    const recent = (this.attempts.get(key) ?? []).filter((ts) => now - ts < this.windowMs)
    this.attempts.set(key, recent)
    return recent.length >= this.maxFailures
  }

  recordFailure(key: string, now = Date.now()): void {
    const recent = (this.attempts.get(key) ?? []).filter((ts) => now - ts < this.windowMs)
    recent.push(now)
    this.attempts.set(key, recent)
  }

  clear(key: string): void {
    this.attempts.delete(key)
  }
}
