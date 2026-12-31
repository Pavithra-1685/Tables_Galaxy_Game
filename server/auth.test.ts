import { afterEach, describe, expect, it } from 'vitest'
import type { AddressInfo } from 'node:net'
import { createApp, type AppInstance } from './app.ts'

interface RunningApp extends AppInstance {
  base: string
}

const running: RunningApp[] = []

async function start(): Promise<RunningApp> {
  const app = await createApp({ dbPath: ':memory:', distDir: 'nonexistent-dist-for-tests' })
  await new Promise<void>((resolve) => app.server.listen(0, '127.0.0.1', resolve))
  const port = (app.server.address() as AddressInfo).port
  const instance = Object.assign(app, { base: `http://127.0.0.1:${port}` })
  running.push(instance)
  return instance
}

afterEach(async () => {
  while (running.length) {
    const app = running.pop()!
    await app.close()
  }
})

function cookieFrom(res: Response): string {
  const raw = res.headers.get('set-cookie') ?? ''
  return raw.split(';')[0]
}

async function signUp(app: RunningApp, name: string, pin: string, initialState?: unknown) {
  const res = await fetch(`${app.base}/api/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, pin, initialState }),
  })
  return { res, cookie: cookieFrom(res), body: await res.json() }
}

async function login(app: RunningApp, name: string, pin: string) {
  const res = await fetch(`${app.base}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, pin }),
  })
  return { res, cookie: cookieFrom(res), body: await res.json() }
}

describe('student accounts and authorization', () => {
  it('signs up, sets an HTTP-only session cookie, and recognizes the student', async () => {
    const app = await start()
    const { res, cookie, body } = await signUp(app, 'Maya', '1234')
    expect(res.status).toBe(201)
    expect(body.student.name).toBe('Maya')
    expect(body.state).toEqual({ memories: {}, levels: {}, sessions: [] })
    expect(cookie).toMatch(/^tg_session=/)
    expect(res.headers.get('set-cookie')).toContain('HttpOnly')

    const me = await fetch(`${app.base}/api/me`, { headers: { Cookie: cookie } })
    expect(await me.json()).toEqual({ student: { id: body.student.id, name: 'Maya' } })
  })

  it('rejects duplicate names regardless of letter case', async () => {
    const app = await start()
    await signUp(app, 'Maya', '1234')
    const dup = await signUp(app, '  mAYA  ', '9999')
    expect(dup.res.status).toBe(409)
  })

  it('validates names and 4-digit PINs', async () => {
    const app = await start()
    expect((await signUp(app, 'A', '1234')).res.status).toBe(400)
    expect((await signUp(app, 'Maya', '123')).res.status).toBe(400)
    expect((await signUp(app, 'Maya', 'abcd')).res.status).toBe(400)
    expect((await signUp(app, 'Maya!', '1234')).res.status).toBe(400)
  })

  it('requires the correct PIN and does not reveal whether the name exists', async () => {
    const app = await start()
    await signUp(app, 'Maya', '1234')
    const wrongPin = await login(app, 'Maya', '4321')
    const unknownName = await login(app, 'Nobody', '4321')
    expect(wrongPin.res.status).toBe(401)
    expect(unknownName.res.status).toBe(401)
    expect(wrongPin.body.error).toBe(unknownName.body.error)

    const ok = await login(app, 'maya', '1234')
    expect(ok.res.status).toBe(200)
    expect(ok.body.student.name).toBe('Maya')
    expect(ok.cookie).toMatch(/^tg_session=/)
  })

  it('hashes PINs and session tokens in storage', async () => {
    const app = await start()
    await signUp(app, 'Maya', '1234')
    const student = (await app.db.execute('SELECT pin_hash FROM students')).rows[0] as unknown as { pin_hash: string }
    expect(student.pin_hash).not.toContain('1234')
    expect(student.pin_hash).toMatch(/^scrypt\$/)
    const session = (await app.db.execute('SELECT token_hash FROM sessions')).rows[0] as unknown as { token_hash: string }
    expect(session.token_hash).toMatch(/^[a-f0-9]{64}$/)
  })

  it('logs out and invalidates the session', async () => {
    const app = await start()
    const { cookie } = await signUp(app, 'Maya', '1234')
    const out = await fetch(`${app.base}/api/logout`, { method: 'POST', headers: { Cookie: cookie } })
    expect(out.status).toBe(200)

    const me = await fetch(`${app.base}/api/me`, { headers: { Cookie: cookie } })
    expect(await me.json()).toEqual({ student: null })
    const progress = await fetch(`${app.base}/api/progress`, { headers: { Cookie: cookie } })
    expect(progress.status).toBe(401)
  })

  it('keeps each student’s progress private and isolated', async () => {
    const app = await start()
    const a = await signUp(app, 'Maya', '1234')
    const b = await signUp(app, 'Leo', '5678')

    const mayaState = {
      memories: { 'add|2|3': { attempts: 2 } },
      levels: { 1: { stars: 3 } },
      sessions: [{ id: 's1' }],
    }
    const saved = await fetch(`${app.base}/api/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: a.cookie },
      body: JSON.stringify(mayaState),
    })
    expect(saved.status).toBe(200)

    const bRead = await fetch(`${app.base}/api/progress`, { headers: { Cookie: b.cookie } })
    expect(await bRead.json()).toEqual({ state: { memories: {}, levels: {}, sessions: [] } })

    await fetch(`${app.base}/api/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: b.cookie },
      body: JSON.stringify({ memories: {}, levels: { 2: { stars: 1 } }, sessions: [] }),
    })

    const aRead = await fetch(`${app.base}/api/progress`, { headers: { Cookie: a.cookie } })
    expect(await aRead.json()).toEqual({ state: mayaState })
  })

  it('blocks progress reads and writes without a session', async () => {
    const app = await start()
    expect((await fetch(`${app.base}/api/progress`)).status).toBe(401)
    const put = await fetch(`${app.base}/api/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memories: {}, levels: {}, sessions: [] }),
    })
    expect(put.status).toBe(401)
  })

  it('supports bearer token sessions for the mobile app and invalidates them on logout', async () => {
    const app = await start()
    const { body } = await signUp(app, 'Maya', '1234')
    expect(body.token).toBeTruthy()
    const auth = { Authorization: `Bearer ${body.token}` }

    const me = await fetch(`${app.base}/api/me`, { headers: auth })
    expect((await me.json()).student.name).toBe('Maya')

    const state = { memories: { 'add|1|2': { attempts: 1 } }, levels: {}, sessions: [] }
    const saved = await fetch(`${app.base}/api/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...auth },
      body: JSON.stringify(state),
    })
    expect(saved.status).toBe(200)
    expect((await fetch(`${app.base}/api/progress`, { headers: auth }).then((r) => r.json())).state).toEqual(state)

    const out = await fetch(`${app.base}/api/logout`, { method: 'POST', headers: auth })
    expect(out.status).toBe(200)
    expect((await fetch(`${app.base}/api/me`, { headers: auth }).then((r) => r.json())).student).toBeNull()
  })

  it('answers CORS preflight and allows credentialed requests from app origins', async () => {
    const app = await start()
    const origin = 'http://localhost'
    const preflight = await fetch(`${app.base}/api/progress`, {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'Authorization' },
    })
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get('access-control-allow-origin')).toBe(origin)
    expect(preflight.headers.get('access-control-allow-credentials')).toBe('true')
    expect(preflight.headers.get('access-control-allow-headers')).toContain('Authorization')

    const me = await fetch(`${app.base}/api/me`, { headers: { Origin: origin } })
    expect(me.headers.get('access-control-allow-origin')).toBe(origin)
  })

  it('accepts optional legacy progress on sign-up and validates its shape', async () => {
    const app = await start()
    const legacy = { memories: { 'mul|3|4': { attempts: 1 } }, levels: {}, sessions: [] }
    const ok = await signUp(app, 'Maya', '1234', legacy)
    expect(ok.res.status).toBe(201)
    expect(ok.body.state).toEqual(legacy)

    const bad = await signUp(app, 'Leo', '5678', { memories: [], levels: {}, sessions: [] })
    expect(bad.res.status).toBe(201)
    expect(bad.body.state).toEqual({ memories: {}, levels: {}, sessions: [] })
  })
})
