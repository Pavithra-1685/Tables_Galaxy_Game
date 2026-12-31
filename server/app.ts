import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { randomUUID } from 'node:crypto'
import {
  clearSessionCookie,
  hashPin,
  hashToken,
  LoginThrottle,
  newSessionToken,
  readBearerToken,
  readCookie,
  SESSION_COOKIE,
  setSessionCookie,
  validateCredentials,
  verifyPin,
} from './auth.ts'
import {
  createSession,
  createStudentWithSession,
  deleteSession,
  findSessionStudent,
  findStudentByName,
  loadProgress,
  openDatabase,
  purgeExpiredSessions,
  saveProgress,
  type AppDatabase,
  type StudentRow,
} from './db.ts'
import { emptyState, validateLearningState } from './validation.ts'

const MAX_BODY_BYTES = 2 * 1024 * 1024

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
}

export interface AppOptions {
  dbPath?: string
  distDir?: string
}

export interface AppInstance {
  server: Server
  db: AppDatabase
  close: () => Promise<void>
}

function sendJson(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const declared = Number(req.headers['content-length'] ?? 0)
  if (declared > MAX_BODY_BYTES) throw new Error('Request too large.')
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buf.length
    if (size > MAX_BODY_BYTES) throw new Error('Request too large.')
    chunks.push(buf)
  }
  if (size === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf-8'))
  } catch {
    throw new Error('Invalid JSON.')
  }
}

function publicStudent(row: StudentRow): { id: string; name: string } {
  return { id: row.id, name: row.name }
}

function setCorsHeaders(req: IncomingMessage, res: ServerResponse): void {
  const origin = req.headers.origin
  if (!origin) return
  const allowed = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (allowed.length > 0 && !allowed.includes(origin)) return
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS')
  res.setHeader('Vary', 'Origin')
}

function serveStatic(req: IncomingMessage, res: ServerResponse, distDir: string): void {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }
  const root = resolve(distDir)
  let pathname: string
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  } catch {
    sendJson(res, 400, { error: 'Bad request.' })
    return
  }
  const relative = normalize(pathname).replace(/^([/\\])+/, '')
  const target = resolve(root, relative || 'index.html')
  if (target !== root && !target.startsWith(root + sep)) {
    sendJson(res, 403, { error: 'Forbidden.' })
    return
  }
  const file = existsSync(target) && statSync(target).isFile() ? target : join(root, 'index.html')
  if (!existsSync(file)) {
    sendJson(res, 404, { error: 'Frontend not built. Run npm run dev or npm run build.' })
    return
  }
  const mime = MIME_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': mime })
  if (req.method === 'HEAD') res.end()
  else res.end(readFileSync(file))
}

export async function createApp(options: AppOptions = {}): Promise<AppInstance> {
  const dbPath = options.dbPath ?? process.env.TURSO_DATABASE_URL ?? process.env.DB_PATH ?? join(process.cwd(), 'server', 'data', 'tables-galaxy.db')
  const distDir = options.distDir ?? join(process.cwd(), 'dist')
  const db = await openDatabase(dbPath)
  const throttle = new LoginThrottle()

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const path = url.pathname

      if (path.startsWith('/api/')) {
        setCorsHeaders(req, res)
        if (req.method === 'OPTIONS') {
          res.writeHead(204)
          res.end()
          return
        }
      } else {
        serveStatic(req, res, distDir)
        return
      }

      if (path === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { ok: true })
        return
      }

      const now = Date.now()
      await purgeExpiredSessions(db, now)
      const sessionToken = readBearerToken(req) ?? readCookie(req, SESSION_COOKIE)
      const currentStudent = sessionToken ? await findSessionStudent(db, hashToken(sessionToken), now) : undefined
      const clientKey = req.socket.remoteAddress ?? 'unknown'

      if (path === '/api/me' && req.method === 'GET') {
        sendJson(res, 200, { student: currentStudent ? publicStudent(currentStudent) : null })
        return
      }

      if (path === '/api/students' && req.method === 'POST') {
        const payload = await readJsonBody(req)
        const parsed = validateCredentials(payload)
        if (!parsed.ok) {
          sendJson(res, 400, { error: parsed.error })
          return
        }
        if (await findStudentByName(db, parsed.value.name)) {
          sendJson(res, 409, { error: 'That name is already taken. Try signing in or pick another name.' })
          return
        }
        const state = validateLearningState((payload as Record<string, unknown>).initialState) ?? emptyState()
        const { token, tokenHash, expiresAt } = newSessionToken()
        const student = await createStudentWithSession(db, {
          id: randomUUID(),
          name: parsed.value.name,
          pinHash: hashPin(parsed.value.pin),
          at: now,
          tokenHash,
          expiresAt,
          state,
        })
        setSessionCookie(res, token)
        sendJson(res, 201, { student: publicStudent(student), state, token })
        return
      }

      if (path === '/api/login' && req.method === 'POST') {
        const payload = await readJsonBody(req)
        const parsed = validateCredentials(payload)
        if (!parsed.ok) {
          sendJson(res, 400, { error: parsed.error })
          return
        }
        const throttleKey = `${clientKey}|${parsed.value.name.toLowerCase()}`
        if (throttle.isBlocked(throttleKey, now)) {
          sendJson(res, 429, { error: 'Too many tries. Please wait a few minutes and try again.' })
          return
        }
        const student = await findStudentByName(db, parsed.value.name)
        if (!student || !verifyPin(parsed.value.pin, student.pin_hash)) {
          throttle.recordFailure(throttleKey, now)
          sendJson(res, 401, { error: 'That name or PIN did not match. Please try again.' })
          return
        }
        throttle.clear(throttleKey)
        const { token, tokenHash, expiresAt } = newSessionToken()
        await createSession(db, tokenHash, student.id, now, expiresAt)
        setSessionCookie(res, token)
        sendJson(res, 200, {
          student: publicStudent(student),
          state: (await loadProgress(db, student.id)) ?? emptyState(),
          token,
        })
        return
      }

      if (path === '/api/logout' && req.method === 'POST') {
        if (sessionToken) await deleteSession(db, hashToken(sessionToken))
        clearSessionCookie(res)
        sendJson(res, 200, { ok: true })
        return
      }

      if ((path === '/api/progress' || path === '/api/me/progress') && req.method === 'GET') {
        if (!currentStudent) {
          sendJson(res, 401, { error: 'Please sign in first.' })
          return
        }
        sendJson(res, 200, { state: (await loadProgress(db, currentStudent.id)) ?? emptyState() })
        return
      }

      if ((path === '/api/progress' || path === '/api/me/progress') && req.method === 'PUT') {
        if (!currentStudent) {
          sendJson(res, 401, { error: 'Please sign in first.' })
          return
        }
        const state = validateLearningState(await readJsonBody(req))
        if (!state) {
          sendJson(res, 400, { error: 'Saved progress is not in the expected format.' })
          return
        }
        await saveProgress(db, currentStudent.id, state, now)
        sendJson(res, 200, { state })
        return
      }

      sendJson(res, 404, { error: 'Not found.' })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Server error.'
      if (message === 'Invalid JSON.' || message === 'Request too large.') {
        sendJson(res, 400, { error: message })
      } else {
        sendJson(res, 500, { error: 'Something went wrong on the server.' })
      }
    }
  })

  return {
    server,
    db,
    close: () =>
      new Promise<void>((resolveClose, rejectClose) => {
        server.close((err) => {
          try {
            db.close()
          } catch {
            // Ignore close errors if the database was never opened.
          }
          if (err) rejectClose(err)
          else resolveClose()
        })
      }),
  }
}
