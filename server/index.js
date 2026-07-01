import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { db } from './db.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 4000
const CORS_ORIGIN = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : true

// ---- Config / admin credentials -------------------------------------------
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production'
const ADMIN_USER = process.env.ADMIN_USER || 'admin'
// Either a precomputed bcrypt hash (ADMIN_PASSWORD_HASH) or a plain password
// (ADMIN_PASSWORD) hashed at boot. Defaults to "maisonvela" for first run.
const ADMIN_PASSWORD_HASH =
  process.env.ADMIN_PASSWORD_HASH ||
  bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'maisonvela', 10)

// ---- Middleware -----------------------------------------------------------
app.set('trust proxy', 1)
app.use(cors({ origin: CORS_ORIGIN }))
app.use(express.json({ limit: '64kb' }))

function clip(value, max = 2000) {
  if (value == null) return null
  return String(value).slice(0, max)
}

// ---- Public: analytics tracking -------------------------------------------
const insertEvent = db.prepare(`
  INSERT INTO events (name, props, visitor_id, session_id, path, referrer, user_agent, created_at)
  VALUES (@name, @props, @visitor_id, @session_id, @path, @referrer, @user_agent, @created_at)
`)

function recordEvent(e, ua) {
  if (!e || !e.name) return
  insertEvent.run({
    name: clip(e.name, 64),
    props: e.props ? JSON.stringify(e.props).slice(0, 4000) : null,
    visitor_id: clip(e.visitorId, 64),
    session_id: clip(e.sessionId, 64),
    path: clip(e.path, 512),
    referrer: clip(e.referrer, 512),
    user_agent: clip(ua, 512),
    created_at: Number(e.ts) || Date.now(),
  })
}

app.post('/api/track', (req, res) => {
  const ua = req.headers['user-agent'] || ''
  try {
    const body = req.body
    const list = Array.isArray(body) ? body : [body]
    const tx = db.transaction((events) => events.forEach((e) => recordEvent(e, ua)))
    tx(list)
    res.status(204).end()
  } catch {
    res.status(400).json({ error: 'bad_request' })
  }
})

// ---- Public: reservation (lead capture, NO banking data) ------------------
const insertReservation = db.prepare(`
  INSERT INTO reservations (name, email, phone, notes, lang, total, items, visitor_id, session_id, user_agent, created_at)
  VALUES (@name, @email, @phone, @notes, @lang, @total, @items, @visitor_id, @session_id, @user_agent, @created_at)
`)

app.post('/api/reservations', (req, res) => {
  const b = req.body || {}
  const name = clip(b.name, 200)?.trim()
  const email = clip(b.email, 200)?.trim()
  if (!name || !email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'name and valid email required' })
  }
  const now = Date.now()
  const info = insertReservation.run({
    name,
    email,
    phone: clip(b.phone, 60),
    notes: clip(b.notes, 2000),
    lang: clip(b.lang, 8),
    total: Number.isFinite(b.total) ? Math.round(b.total) : null,
    items: b.items ? JSON.stringify(b.items).slice(0, 4000) : null,
    visitor_id: clip(b.visitorId, 64),
    session_id: clip(b.sessionId, 64),
    user_agent: clip(req.headers['user-agent'], 512),
    created_at: now,
  })
  // Mirror it as an event so the funnel/KPIs stay in one place.
  recordEvent(
    { name: 'reservation', props: { total: b.total, items: b.items?.length || 0 }, ts: now },
    req.headers['user-agent'],
  )
  res.status(201).json({ id: info.lastInsertRowid, ok: true })
})

// ---- Auth -----------------------------------------------------------------
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {}
  const ok =
    username === ADMIN_USER && bcrypt.compareSync(String(password || ''), ADMIN_PASSWORD_HASH)
  if (!ok) return res.status(401).json({ error: 'invalid_credentials' })
  const token = jwt.sign({ sub: ADMIN_USER }, JWT_SECRET, { expiresIn: '12h' })
  res.json({ token })
})

function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'unauthorized' })
  try {
    jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'unauthorized' })
  }
}

// ---- Admin: KPIs ----------------------------------------------------------
const countByName = db.prepare(
  `SELECT COUNT(*) AS n FROM events WHERE name = ? AND created_at >= ?`,
)
const distinctVisitors = db.prepare(
  `SELECT COUNT(DISTINCT visitor_id) AS n FROM events WHERE created_at >= ?`,
)
const distinctSessions = db.prepare(
  `SELECT COUNT(DISTINCT session_id) AS n FROM events WHERE name = 'page_view' AND created_at >= ?`,
)

app.get('/api/admin/kpis', requireAuth, (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365)
  const since = Date.now() - days * 86400000

  const pageViews = countByName.get('page_view', since).n
  const visitors = distinctVisitors.get(since).n
  const sessions = distinctSessions.get(since).n
  const viewItems = countByName.get('view_item', since).n
  const addToCart = countByName.get('add_to_cart', since).n
  const beginCheckout = countByName.get('begin_checkout', since).n
  const reservations = countByName.get('reservation', since).n

  // Average session duration: per session, take the max totalSeconds reported.
  const durRows = db
    .prepare(
      `SELECT session_id, MAX(CAST(json_extract(props, '$.totalSeconds') AS INTEGER)) AS secs
       FROM events WHERE name = 'time_on_page' AND created_at >= ? GROUP BY session_id`,
    )
    .all(since)
  const durations = durRows.map((r) => r.secs || 0).filter((s) => s > 0)
  const avgSeconds = durations.length
    ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
    : 0

  // Top products by add_to_cart.
  const topProducts = db
    .prepare(
      `SELECT json_extract(props, '$.productId') AS productId, COUNT(*) AS adds
       FROM events WHERE name = 'add_to_cart' AND created_at >= ?
       GROUP BY productId ORDER BY adds DESC`,
    )
    .all(since)

  // Daily time series for the funnel.
  const series = db
    .prepare(
      `SELECT date(created_at / 1000, 'unixepoch', 'localtime') AS day,
              SUM(name = 'page_view') AS views,
              SUM(name = 'add_to_cart') AS carts,
              SUM(name = 'reservation') AS reservations
       FROM events WHERE created_at >= ?
       GROUP BY day ORDER BY day`,
    )
    .all(since)

  const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0)

  res.json({
    range: { days, since },
    totals: {
      pageViews,
      visitors,
      sessions,
      viewItems,
      addToCart,
      beginCheckout,
      reservations,
      avgSeconds,
    },
    rates: {
      interest: pct(viewItems, pageViews), // page views that explored a product
      addToCart: pct(addToCart, sessions), // sessions that added to cart
      checkout: pct(beginCheckout, sessions),
      reservation: pct(reservations, sessions), // conversion
    },
    funnel: [
      { step: 'page_view', count: pageViews },
      { step: 'view_item', count: viewItems },
      { step: 'add_to_cart', count: addToCart },
      { step: 'begin_checkout', count: beginCheckout },
      { step: 'reservation', count: reservations },
    ],
    topProducts,
    series,
  })
})

app.get('/api/admin/reservations', requireAuth, (req, res) => {
  const rows = db
    .prepare(`SELECT * FROM reservations ORDER BY created_at DESC LIMIT 500`)
    .all()
  res.json(
    rows.map((r) => ({ ...r, items: r.items ? JSON.parse(r.items) : [] })),
  )
})

app.get('/api/admin/events', requireAuth, (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 100, 1000)
  const rows = db
    .prepare(`SELECT * FROM events ORDER BY created_at DESC LIMIT ?`)
    .all(limit)
  res.json(rows.map((r) => ({ ...r, props: r.props ? JSON.parse(r.props) : null })))
})

app.get('/api/health', (_req, res) => res.json({ ok: true }))

// ---- Optionally serve the built frontend (single-deploy mode) -------------
const distDir = join(__dirname, '..', 'dist')
if (existsSync(distDir)) {
  app.use(express.static(distDir))
  // Pretty URL for the private dashboard.
  app.get('/admin', (_req, res) => res.sendFile(join(distDir, 'admin.html')))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(join(distDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Maison Vela API escuchando en http://localhost:${PORT}`)
})
