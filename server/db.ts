import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createClient, type Client, type InValue } from '@libsql/client'

export interface StudentRow {
  id: string
  name: string
  pin_hash: string
  created_at: number
}

export interface SessionRow {
  token_hash: string
  student_id: string
  created_at: number
  expires_at: number
}

export interface ProgressRow {
  student_id: string
  state_json: string
  updated_at: number
}

export type AppDatabase = Client

function resolveDbUrl(dbPath: string): { url: string; authToken?: string } {
  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim()
  if (tursoUrl) {
    return { url: tursoUrl, authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined }
  }
  if (dbPath === ':memory:') return { url: ':memory:' }
  if (dbPath.startsWith('file:') || dbPath.startsWith('libsql:') || dbPath.startsWith('http:') || dbPath.startsWith('https:')) {
    return { url: dbPath }
  }
  mkdirSync(dirname(dbPath), { recursive: true })
  return { url: `file:${dbPath.replace(/\\/g, '/')}` }
}

export async function openDatabase(dbPath: string): Promise<AppDatabase> {
  const { url, authToken } = resolveDbUrl(dbPath)
  const db = createClient({ url, authToken })
  await db.executeMultiple(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      pin_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_student_idx ON sessions(student_id);
    CREATE TABLE IF NOT EXISTS progress (
      student_id TEXT PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
      state_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `)
  return db
}

async function one<T>(db: AppDatabase, sql: string, args: InValue[] = []): Promise<T | undefined> {
  const result = await db.execute({ sql, args })
  return result.rows[0] as T | undefined
}

async function run(db: AppDatabase, sql: string, args: InValue[] = []): Promise<void> {
  await db.execute({ sql, args })
}

export async function createStudent(
  db: AppDatabase,
  id: string,
  name: string,
  pinHash: string,
  at: number,
): Promise<StudentRow> {
  await run(db, 'INSERT INTO students (id, name, pin_hash, created_at) VALUES (?, ?, ?, ?)', [id, name, pinHash, at])
  return (await one<StudentRow>(db, 'SELECT * FROM students WHERE id = ?', [id])) as StudentRow
}

export async function findStudentByName(db: AppDatabase, name: string): Promise<StudentRow | undefined> {
  return one<StudentRow>(db, 'SELECT * FROM students WHERE name = ? COLLATE NOCASE', [name])
}

export async function createSession(
  db: AppDatabase,
  tokenHash: string,
  studentId: string,
  at: number,
  expiresAt: number,
): Promise<void> {
  await run(db, 'INSERT INTO sessions (token_hash, student_id, created_at, expires_at) VALUES (?, ?, ?, ?)', [
    tokenHash,
    studentId,
    at,
    expiresAt,
  ])
}

export async function findSessionStudent(db: AppDatabase, tokenHash: string, now: number): Promise<StudentRow | undefined> {
  return one<StudentRow>(
    db,
    `SELECT s.* FROM students s
     JOIN sessions sess ON sess.student_id = s.id
     WHERE sess.token_hash = ? AND sess.expires_at > ?`,
    [tokenHash, now],
  )
}

export async function deleteSession(db: AppDatabase, tokenHash: string): Promise<void> {
  await run(db, 'DELETE FROM sessions WHERE token_hash = ?', [tokenHash])
}

export async function purgeExpiredSessions(db: AppDatabase, now: number): Promise<void> {
  await run(db, 'DELETE FROM sessions WHERE expires_at <= ?', [now])
}

export async function loadProgress(db: AppDatabase, studentId: string): Promise<unknown> {
  const row = await one<Pick<ProgressRow, 'state_json'>>(db, 'SELECT state_json FROM progress WHERE student_id = ?', [
    studentId,
  ])
  return row ? JSON.parse(row.state_json) : null
}

export async function saveProgress(db: AppDatabase, studentId: string, state: unknown, at: number): Promise<void> {
  await run(
    db,
    `INSERT INTO progress (student_id, state_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(student_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
    [studentId, JSON.stringify(state), at],
  )
}

export async function createStudentWithSession(
  db: AppDatabase,
  input: {
    id: string
    name: string
    pinHash: string
    at: number
    tokenHash: string
    expiresAt: number
    state: unknown
  },
): Promise<StudentRow> {
  await db.batch(
    [
      {
        sql: 'INSERT INTO students (id, name, pin_hash, created_at) VALUES (?, ?, ?, ?)',
        args: [input.id, input.name, input.pinHash, input.at],
      },
      {
        sql: 'INSERT INTO sessions (token_hash, student_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
        args: [input.tokenHash, input.id, input.at, input.expiresAt],
      },
      {
        sql: `INSERT INTO progress (student_id, state_json, updated_at) VALUES (?, ?, ?)
              ON CONFLICT(student_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
        args: [input.id, JSON.stringify(input.state), input.at],
      },
    ],
    'write',
  )
  return (await one<StudentRow>(db, 'SELECT * FROM students WHERE id = ?', [input.id])) as StudentRow
}
