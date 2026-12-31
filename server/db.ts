import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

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

export type AppDatabase = DatabaseSync

export function openDatabase(dbPath: string): AppDatabase {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true })
  }
  const db = new DatabaseSync(dbPath)
  db.exec(`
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

export function withTransaction(db: AppDatabase, fn: () => void): void {
  db.exec('BEGIN')
  try {
    fn()
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function createStudent(db: AppDatabase, id: string, name: string, pinHash: string, at: number): StudentRow {
  db.prepare('INSERT INTO students (id, name, pin_hash, created_at) VALUES (?, ?, ?, ?)').run(
    id,
    name,
    pinHash,
    at,
  )
  return db.prepare('SELECT * FROM students WHERE id = ?').get(id) as unknown as StudentRow
}

export function findStudentByName(db: AppDatabase, name: string): StudentRow | undefined {
  return db.prepare('SELECT * FROM students WHERE name = ? COLLATE NOCASE').get(name) as unknown as
    | StudentRow
    | undefined
}

export function createSession(db: AppDatabase, tokenHash: string, studentId: string, at: number, expiresAt: number): void {
  db.prepare('INSERT INTO sessions (token_hash, student_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
    tokenHash,
    studentId,
    at,
    expiresAt,
  )
}

export function findSessionStudent(db: AppDatabase, tokenHash: string, now: number): StudentRow | undefined {
  const row = db
    .prepare(
      `SELECT s.* FROM students s
       JOIN sessions sess ON sess.student_id = s.id
       WHERE sess.token_hash = ? AND sess.expires_at > ?`,
    )
    .get(tokenHash, now) as unknown as StudentRow | undefined
  return row
}

export function deleteSession(db: AppDatabase, tokenHash: string): void {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
}

export function purgeExpiredSessions(db: AppDatabase, now: number): void {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now)
}

export function loadProgress(db: AppDatabase, studentId: string): unknown {
  const row = db.prepare('SELECT state_json FROM progress WHERE student_id = ?').get(studentId) as unknown as
    | Pick<ProgressRow, 'state_json'>
    | undefined
  return row ? JSON.parse(row.state_json) : null
}

export function saveProgress(db: AppDatabase, studentId: string, state: unknown, at: number): void {
  db.prepare(
    `INSERT INTO progress (student_id, state_json, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(student_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
  ).run(studentId, JSON.stringify(state), at)
}
