import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import {
  initDb,
  insertEvents,
  insertReservation,
  countEventsByName,
  countDistinctVisitors,
  countDistinctSessions,
  getSessionDurations,
  getTopProducts,
  getFunnelSeries,
  getReservations,
  getEvents,
} from './db.js'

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
function buildEventRow(e, ua) {
  if (!e || !e.name) return null
  return {
    name: clip(e.name, 64),
    props: e.props ? JSON.stringify(e.props).slice(0, 4000) : null,
    visitor_id: clip(e.visitorId, 64),
    session_id: clip(e.sessionId, 64),
    path: clip(e.path, 512),
    referrer: clip(e.referrer, 512),
    user_agent: clip(ua, 512),
    created_at: Number(e.ts) || Date.now(),
  }
}

app.post('/api/track', async (req, res) => {
  const ua = req.headers['user-agent'] || ''
  try {
    const body = req.body
    const list = Array.isArray(body) ? body : [body]
    const rows = list.map((e) => buildEventRow(e, ua)).filter(Boolean)
    if (rows.length) await insertEvents(rows)
    res.status(204).end()
  } catch {
    res.status(400).json({ error: 'bad_request' })
  }
})

// ---- Public: reservation (lead capture, NO banking data) ------------------
app.post('/api/reservations', async (req, res) => {
  const b = req.body || {}
  const name = clip(b.name, 200)?.trim()
  const email = clip(b.email, 200)?.trim()
  if (!name || !email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'name and valid email required' })
  }
  const now = Date.now()
  try {
    const id = await insertReservation({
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
    const eventRow = buildEventRow(
      { name: 'reservation', props: { total: b.total, items: b.items?.length || 0 }, ts: now },
      req.headers['user-agent'],
    )
    if (eventRow) await insertEvents([eventRow])
    res.status(201).json({ id, ok: true })
  } catch {
    res.status(500).json({ error: 'server_error' })
  }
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
app.get('/api/admin/kpis', requireAuth, async (req, res, next) => {
 try {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365)
  const since = Date.now() - days * 86400000

  const [pageViews, visitors, sessions, viewItems, addToCart, beginCheckout, reservations] =
    await Promise.all([
      countEventsByName('page_view', since),
      countDistinctVisitors(since),
      countDistinctSessions(since),
      countEventsByName('view_item', since),
      countEventsByName('add_to_cart', since),
      countEventsByName('begin_checkout', since),
      countEventsByName('reservation', since),
    ])

  // Average session duration: per session, take the max totalSeconds reported.
  const durRows = await getSessionDurations(since)
  const durations = durRows.map((r) => r.secs || 0).filter((s) => s > 0)
  const avgSeconds = durations.length
    ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
    : 0

  // Top products by add_to_cart.
  const topProducts = await getTopProducts(since)

  // Daily time series for the funnel.
  const series = await getFunnelSeries(since)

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
 } catch (err) {
  next(err)
 }
})

app.get('/api/admin/reservations', requireAuth, async (req, res, next) => {
  try {
    const rows = await getReservations()
    res.json(rows.map((r) => ({ ...r, items: r.items ? JSON.parse(r.items) : [] })))
  } catch (err) {
    next(err)
  }
})

app.get('/api/admin/events', requireAuth, async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 1000)
    const rows = await getEvents(limit)
    res.json(rows.map((r) => ({ ...r, props: r.props ? JSON.parse(r.props) : null })))
  } catch (err) {
    next(err)
  }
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

// ---- Error handler --------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  console.error('Error no controlado:', err)
  if (res.headersSent) return
  res.status(500).json({ error: 'server_error' })
})

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Maison Vela API escuchando en http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('No se pudo inicializar la base de datos:', err)
    process.exit(1)
  })
