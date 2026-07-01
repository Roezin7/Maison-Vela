import { useEffect, useState, useCallback } from 'react'
import { apiGet, apiPost } from '../lib/api'
import { formatPrice } from '../data/products'

const TOKEN_KEY = 'mv-admin-token'

export default function AdminApp() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
  }, [])

  if (!token) return <Login onLogin={(t) => { localStorage.setItem(TOKEN_KEY, t); setToken(t) }} />
  return <Dashboard token={token} onLogout={logout} />
}

// ---------------------------------------------------------------------------
function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token } = await apiPost('/auth/login', { username, password })
      onLogin(token)
    } catch {
      setError('Usuario o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1a1d21] px-4 text-ivory">
      <form onSubmit={submit} className="w-full max-w-sm border border-white/10 bg-white/[0.03] p-8">
        <p className="text-center text-[11px] uppercase tracking-[0.4em] text-gold">Maison Vela</p>
        <h1 className="mt-2 text-center font-serif text-2xl">Panel de control</h1>
        <div className="mt-8 space-y-5">
          <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            className="w-full border-b border-white/20 bg-transparent py-3 text-sm outline-none placeholder:text-white/30 focus:border-gold"
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="w-full border-b border-white/20 bg-transparent py-3 text-sm outline-none placeholder:text-white/30 focus:border-gold"
          />
        </div>
        {error && <p className="mt-4 text-[13px] text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full border border-gold bg-gold py-3 text-[11px] uppercase tracking-[0.25em] text-[#1a1d21] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}

// ---------------------------------------------------------------------------
function Dashboard({ token, onLogout }) {
  const [days, setDays] = useState(30)
  const [kpis, setKpis] = useState(null)
  const [reservations, setReservations] = useState([])
  const [tab, setTab] = useState('overview')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      const [k, r] = await Promise.all([
        apiGet(`/admin/kpis?days=${days}`, { token }),
        apiGet('/admin/reservations', { token }),
      ])
      setKpis(k)
      setReservations(r)
    } catch (e) {
      if (String(e.message).includes('401')) onLogout()
      else setError('No se pudieron cargar los datos.')
    }
  }, [days, token, onLogout])

  useEffect(() => {
    load()
    const id = setInterval(load, 30000) // refresca cada 30s
    return () => clearInterval(id)
  }, [load])

  return (
    <div className="min-h-screen bg-[#15171a] text-ivory">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#15171a]/95 px-6 py-4 backdrop-blur">
        <div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-gold">Maison Vela</p>
          <h1 className="font-serif text-xl">Panel de métricas</h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="border border-white/15 bg-transparent px-3 py-2 text-[12px] outline-none"
          >
            <option className="text-charcoal" value={7}>Últimos 7 días</option>
            <option className="text-charcoal" value={30}>Últimos 30 días</option>
            <option className="text-charcoal" value={90}>Últimos 90 días</option>
            <option className="text-charcoal" value={365}>Último año</option>
          </select>
          <button
            onClick={onLogout}
            className="border border-white/15 px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-white/70 hover:border-gold hover:text-gold"
          >
            Salir
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {error && <p className="mb-6 text-[14px] text-red-400">{error}</p>}

        <div className="mb-8 flex gap-6 border-b border-white/10">
          {[
            ['overview', 'Resumen'],
            ['reservations', `Reservas (${reservations.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`-mb-px border-b-2 pb-3 text-[12px] uppercase tracking-[0.2em] transition-colors ${
                tab === key ? 'border-gold text-gold' : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'overview' && kpis && <Overview kpis={kpis} />}
        {tab === 'reservations' && <ReservationsTable rows={reservations} />}
        {!kpis && !error && <p className="text-white/50">Cargando…</p>}
      </main>
    </div>
  )
}

// ---------------------------------------------------------------------------
function Overview({ kpis }) {
  const { totals, rates, funnel, topProducts, series } = kpis
  const cards = [
    { label: 'Visitas (page views)', value: totals.pageViews },
    { label: 'Visitantes únicos', value: totals.visitors },
    { label: 'Sesiones', value: totals.sessions },
    { label: 'Tiempo medio en página', value: formatDuration(totals.avgSeconds) },
    { label: 'Interés (productos vistos)', value: totals.viewItems, sub: `${rates.interest}% de las visitas` },
    { label: 'Agregados al carrito', value: totals.addToCart, sub: `${rates.addToCart}% de sesiones` },
    { label: 'Checkout iniciado', value: totals.beginCheckout, sub: `${rates.checkout}% de sesiones` },
    { label: 'Reservas (lista de espera)', value: totals.reservations, sub: `${rates.reservation}% conversión`, highlight: true },
  ]

  const funnelMax = Math.max(1, ...funnel.map((f) => f.count))
  const funnelLabels = {
    page_view: 'Visitas',
    view_item: 'Vieron producto',
    add_to_cart: 'Agregaron al carrito',
    begin_checkout: 'Iniciaron reserva',
    reservation: 'Reservaron',
  }
  const seriesMax = Math.max(1, ...series.map((s) => s.views))

  return (
    <div className="space-y-10">
      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`border p-5 ${c.highlight ? 'border-gold/50 bg-gold/5' : 'border-white/10 bg-white/[0.02]'}`}
          >
            <p className="text-[11px] uppercase tracking-[0.15em] text-white/50">{c.label}</p>
            <p className={`mt-2 font-serif text-3xl ${c.highlight ? 'text-gold' : ''}`}>{c.value}</p>
            {c.sub && <p className="mt-1 text-[11px] text-white/40">{c.sub}</p>}
          </div>
        ))}
      </div>

      {/* Funnel */}
      <section>
        <h2 className="mb-4 text-[12px] uppercase tracking-[0.25em] text-white/60">Embudo de conversión</h2>
        <div className="space-y-2">
          {funnel.map((f) => (
            <div key={f.step} className="flex items-center gap-4">
              <span className="w-44 shrink-0 text-[13px] text-white/70">{funnelLabels[f.step] || f.step}</span>
              <div className="h-7 flex-1 bg-white/5">
                <div
                  className="flex h-full items-center justify-end bg-gold/70 px-2 text-[11px] text-[#15171a]"
                  style={{ width: `${(f.count / funnelMax) * 100}%`, minWidth: f.count ? '2rem' : 0 }}
                >
                  {f.count > 0 && f.count}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Daily series */}
        <section>
          <h2 className="mb-4 text-[12px] uppercase tracking-[0.25em] text-white/60">Visitas por día</h2>
          {series.length === 0 ? (
            <p className="text-white/40">Aún sin datos.</p>
          ) : (
            <div className="flex h-40 items-end gap-1">
              {series.map((s) => (
                <div key={s.day} className="group relative flex flex-1 flex-col items-center justify-end">
                  <div
                    className="w-full bg-gold/60 transition-colors group-hover:bg-gold"
                    style={{ height: `${(s.views / seriesMax) * 100}%`, minHeight: s.views ? '2px' : 0 }}
                  />
                  <span className="pointer-events-none absolute -top-6 hidden whitespace-nowrap bg-white/10 px-2 py-1 text-[10px] group-hover:block">
                    {s.day}: {s.views} visitas · {s.carts} carrito · {s.reservations} reservas
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top products */}
        <section>
          <h2 className="mb-4 text-[12px] uppercase tracking-[0.25em] text-white/60">Tonos más agregados</h2>
          {topProducts.length === 0 ? (
            <p className="text-white/40">Aún sin datos.</p>
          ) : (
            <ul className="space-y-2">
              {topProducts.map((p) => (
                <li key={p.productId || 'n/a'} className="flex items-center justify-between border-b border-white/10 py-2 text-[14px]">
                  <span className="capitalize text-white/80">{(p.productId || '—').replace(/-/g, ' ')}</span>
                  <span className="text-gold">{p.adds}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
function ReservationsTable({ rows }) {
  if (rows.length === 0) return <p className="text-white/50">Aún no hay reservas.</p>
  return (
    <div className="overflow-x-auto border border-white/10">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-white/5 text-[11px] uppercase tracking-[0.15em] text-white/50">
          <tr>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3">Nombre</th>
            <th className="px-4 py-3">Correo</th>
            <th className="px-4 py-3">Teléfono</th>
            <th className="px-4 py-3">Selección</th>
            <th className="px-4 py-3 text-right">Total</th>
            <th className="px-4 py-3">Notas</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-white/5 align-top">
              <td className="whitespace-nowrap px-4 py-3 text-white/60">{formatDate(r.created_at)}</td>
              <td className="px-4 py-3">{r.name}</td>
              <td className="px-4 py-3">
                <a href={`mailto:${r.email}`} className="text-gold hover:underline">{r.email}</a>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-white/70">{r.phone || '—'}</td>
              <td className="px-4 py-3 text-white/70">
                {(r.items || []).map((it, i) => (
                  <div key={i}>
                    {it.name} · {it.size} esp.{it.qty > 1 ? ` ×${it.qty}` : ''}{it.special ? ' ★' : ''}
                  </div>
                ))}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">{r.total != null ? formatPrice(r.total) : '—'}</td>
              <td className="max-w-[16rem] px-4 py-3 text-white/60">{r.notes || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ---------------------------------------------------------------------------
function formatDuration(s) {
  if (!s) return '0s'
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m ? `${m}m ${sec}s` : `${sec}s`
}
function formatDate(ts) {
  return new Date(ts).toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
