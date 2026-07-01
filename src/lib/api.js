// Single place that knows where the backend lives. In dev, Vite proxies
// "/api" to the local server (see vite.config.js). In production, set
// VITE_API_URL to the deployed backend origin (e.g. https://api.maisonvela.com).
const RAW = import.meta.env.VITE_API_URL ?? '/api'
export const API_BASE = RAW.replace(/\/$/, '')

export async function apiPost(path, body, { token } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body ?? {}),
  })
  if (!res.ok) {
    const msg = await res.text().catch(() => '')
    throw new Error(msg || `Request failed (${res.status})`)
  }
  return res.json().catch(() => ({}))
}

export async function apiGet(path, { token } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) {
    const msg = await res.text().catch(() => '')
    throw new Error(msg || `Request failed (${res.status})`)
  }
  return res.json()
}
