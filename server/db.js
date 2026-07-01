import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const DB_PATH = process.env.DB_PATH || join(__dirname, 'data', 'maisonvela.db')
mkdirSync(dirname(DB_PATH), { recursive: true })

export const db = new Database(DB_PATH)
db.pragma('journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    props       TEXT,
    visitor_id  TEXT,
    session_id  TEXT,
    path        TEXT,
    referrer    TEXT,
    user_agent  TEXT,
    created_at  INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_events_name ON events(name);
  CREATE INDEX IF NOT EXISTS idx_events_created ON events(created_at);
  CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);

  CREATE TABLE IF NOT EXISTS reservations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT,
    notes       TEXT,
    lang        TEXT,
    total       INTEGER,
    items       TEXT,
    visitor_id  TEXT,
    session_id  TEXT,
    user_agent  TEXT,
    status      TEXT DEFAULT 'new',
    created_at  INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_res_created ON reservations(created_at);
`)
