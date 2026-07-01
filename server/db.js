import Database from 'better-sqlite3'
import pg from 'pg'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// created_at se guarda como epoch en milisegundos (BIGINT / int8). Sin esto, el
// driver de Postgres devolvería BIGINT como string; lo convertimos a number para
// mantener paridad con el backend SQLite. Los valores caben de sobra en un Number.
pg.types.setTypeParser(20, (value) => (value === null ? null : parseInt(value, 10)))

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATABASE_URL = process.env.DATABASE_URL
const isPostgres = DATABASE_URL?.startsWith('postgres://') || DATABASE_URL?.startsWith('postgresql://')

let sqlite
let pool

export async function initDb() {
  if (isPostgres) {
    pool = new pg.Pool({
      connectionString: DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    })

    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id          BIGSERIAL PRIMARY KEY,
        name        TEXT NOT NULL,
        props       TEXT,
        visitor_id  TEXT,
        session_id  TEXT,
        path        TEXT,
        referrer    TEXT,
        user_agent  TEXT,
        created_at  BIGINT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_events_name ON events(name);
      CREATE INDEX IF NOT EXISTS idx_events_created ON events(created_at);
      CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);

      CREATE TABLE IF NOT EXISTS reservations (
        id          BIGSERIAL PRIMARY KEY,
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
        created_at  BIGINT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_res_created ON reservations(created_at);
    `)
    return
  }

  const DB_PATH = process.env.DB_PATH || join(__dirname, 'data', 'maisonvela.db')
  mkdirSync(dirname(DB_PATH), { recursive: true })

  sqlite = new Database(DB_PATH)
  sqlite.pragma('journal_mode = WAL')

  sqlite.exec(`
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
}

export async function insertEvents(events) {
  if (isPostgres) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      for (const event of events) {
        await client.query(
          `INSERT INTO events
            (name, props, visitor_id, session_id, path, referrer, user_agent, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            event.name,
            event.props,
            event.visitor_id,
            event.session_id,
            event.path,
            event.referrer,
            event.user_agent,
            event.created_at,
          ],
        )
      }
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
    return
  }

  const insert = sqlite.prepare(`
    INSERT INTO events (name, props, visitor_id, session_id, path, referrer, user_agent, created_at)
    VALUES (@name, @props, @visitor_id, @session_id, @path, @referrer, @user_agent, @created_at)
  `)
  const tx = sqlite.transaction((items) => items.forEach((event) => insert.run(event)))
  tx(events)
}

export async function insertReservation(reservation) {
  if (isPostgres) {
    const result = await pool.query(
      `INSERT INTO reservations
        (name, email, phone, notes, lang, total, items, visitor_id, session_id, user_agent, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [
        reservation.name,
        reservation.email,
        reservation.phone,
        reservation.notes,
        reservation.lang,
        reservation.total,
        reservation.items,
        reservation.visitor_id,
        reservation.session_id,
        reservation.user_agent,
        reservation.created_at,
      ],
    )
    return Number(result.rows[0].id)
  }

  const result = sqlite
    .prepare(`
      INSERT INTO reservations
        (name, email, phone, notes, lang, total, items, visitor_id, session_id, user_agent, created_at)
      VALUES
        (@name, @email, @phone, @notes, @lang, @total, @items, @visitor_id, @session_id, @user_agent, @created_at)
    `)
    .run(reservation)
  return Number(result.lastInsertRowid)
}

export async function countEventsByName(name, since) {
  if (isPostgres) {
    const result = await pool.query(
      'SELECT COUNT(*)::int AS n FROM events WHERE name = $1 AND created_at >= $2',
      [name, since],
    )
    return result.rows[0].n
  }
  return sqlite
    .prepare('SELECT COUNT(*) AS n FROM events WHERE name = ? AND created_at >= ?')
    .get(name, since).n
}

export async function countDistinctVisitors(since) {
  if (isPostgres) {
    const result = await pool.query(
      'SELECT COUNT(DISTINCT visitor_id)::int AS n FROM events WHERE created_at >= $1',
      [since],
    )
    return result.rows[0].n
  }
  return sqlite
    .prepare('SELECT COUNT(DISTINCT visitor_id) AS n FROM events WHERE created_at >= ?')
    .get(since).n
}

export async function countDistinctSessions(since) {
  if (isPostgres) {
    const result = await pool.query(
      `SELECT COUNT(DISTINCT session_id)::int AS n
       FROM events WHERE name = 'page_view' AND created_at >= $1`,
      [since],
    )
    return result.rows[0].n
  }
  return sqlite
    .prepare(
      `SELECT COUNT(DISTINCT session_id) AS n
       FROM events WHERE name = 'page_view' AND created_at >= ?`,
    )
    .get(since).n
}

export async function getSessionDurations(since) {
  if (isPostgres) {
    const result = await pool.query(
      `SELECT session_id, MAX(CAST((props::jsonb ->> 'totalSeconds') AS INTEGER)) AS secs
       FROM events
       WHERE name = 'time_on_page' AND created_at >= $1 AND props IS NOT NULL
       GROUP BY session_id`,
      [since],
    )
    return result.rows
  }
  return sqlite
    .prepare(
      `SELECT session_id, MAX(CAST(json_extract(props, '$.totalSeconds') AS INTEGER)) AS secs
       FROM events WHERE name = 'time_on_page' AND created_at >= ? GROUP BY session_id`,
    )
    .all(since)
}

export async function getTopProducts(since) {
  if (isPostgres) {
    const result = await pool.query(
      `SELECT props::jsonb ->> 'productId' AS "productId", COUNT(*)::int AS adds
       FROM events
       WHERE name = 'add_to_cart' AND created_at >= $1 AND props IS NOT NULL
       GROUP BY "productId" ORDER BY adds DESC`,
      [since],
    )
    return result.rows
  }
  return sqlite
    .prepare(
      `SELECT json_extract(props, '$.productId') AS productId, COUNT(*) AS adds
       FROM events WHERE name = 'add_to_cart' AND created_at >= ?
       GROUP BY productId ORDER BY adds DESC`,
    )
    .all(since)
}

export async function getFunnelSeries(since) {
  if (isPostgres) {
    const result = await pool.query(
      `SELECT to_char(to_timestamp(created_at / 1000), 'YYYY-MM-DD') AS day,
              SUM(CASE WHEN name = 'page_view' THEN 1 ELSE 0 END)::int AS views,
              SUM(CASE WHEN name = 'add_to_cart' THEN 1 ELSE 0 END)::int AS carts,
              SUM(CASE WHEN name = 'reservation' THEN 1 ELSE 0 END)::int AS reservations
       FROM events WHERE created_at >= $1
       GROUP BY day ORDER BY day`,
      [since],
    )
    return result.rows
  }
  return sqlite
    .prepare(
      `SELECT date(created_at / 1000, 'unixepoch', 'localtime') AS day,
              SUM(name = 'page_view') AS views,
              SUM(name = 'add_to_cart') AS carts,
              SUM(name = 'reservation') AS reservations
       FROM events WHERE created_at >= ?
       GROUP BY day ORDER BY day`,
    )
    .all(since)
}

export async function getReservations() {
  if (isPostgres) {
    const result = await pool.query('SELECT * FROM reservations ORDER BY created_at DESC LIMIT 500')
    return result.rows
  }
  return sqlite.prepare('SELECT * FROM reservations ORDER BY created_at DESC LIMIT 500').all()
}

export async function getEvents(limit) {
  if (isPostgres) {
    const result = await pool.query('SELECT * FROM events ORDER BY created_at DESC LIMIT $1', [limit])
    return result.rows
  }
  return sqlite.prepare('SELECT * FROM events ORDER BY created_at DESC LIMIT ?').all(limit)
}
