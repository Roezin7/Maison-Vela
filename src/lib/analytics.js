// Lightweight, privacy-friendly analytics for Maison Vela.
//
// It records the funnel the brand cares about — visits, interest (product
// views / color swaps), add-to-cart, checkout starts and successful
// reservations — plus time-on-page. Events are sent to our own backend
// (no third party, no cookies) using navigator.sendBeacon when available so
// they survive page unload. It ALSO forwards the same events to Google
// Analytics (gtag) and the Meta Pixel (fbq) when those tags are present, so
// ad platforms can optimize campaigns.

import { API_BASE } from './api'

const VISITOR_KEY = 'mv-visitor-id'
const SESSION_KEY = 'mv-session-id'

function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY)
    if (!id) {
      id = uid()
      localStorage.setItem(VISITOR_KEY, id)
    }
    return id
  } catch {
    return 'anon'
  }
}

function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY)
    if (!id) {
      id = uid()
      sessionStorage.setItem(SESSION_KEY, id)
    }
    return id
  } catch {
    return 'anon'
  }
}

function send(payload) {
  const url = `${API_BASE}/track`
  const body = JSON.stringify(payload)
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' })
      const ok = navigator.sendBeacon(url, blob)
      if (ok) return
    }
  } catch {
    /* fall through to fetch */
  }
  // keepalive lets the request finish even as the page unloads.
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {})
}

// Map our internal events to ad-platform standard events.
function forwardToAdPlatforms(name, props) {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, props)
    }
  } catch {
    /* ignore */
  }
  try {
    if (typeof window.fbq === 'function') {
      const map = {
        view_item: 'ViewContent',
        add_to_cart: 'AddToCart',
        begin_checkout: 'InitiateCheckout',
        reservation: 'Lead',
      }
      const fb = map[name]
      if (fb) window.fbq('track', fb, props)
    }
  } catch {
    /* ignore */
  }
}

export function track(name, props = {}) {
  send({
    name,
    props,
    visitorId: getVisitorId(),
    sessionId: getSessionId(),
    path: typeof location !== 'undefined' ? location.pathname + location.search : '',
    referrer: typeof document !== 'undefined' ? document.referrer : '',
    ts: Date.now(),
  })
  forwardToAdPlatforms(name, props)
}

// Call once on app start: records the visit and tracks time on page,
// emitting heartbeats so partial sessions still count.
let started = false
export function initAnalytics() {
  if (started || typeof window === 'undefined') return
  started = true

  const start = Date.now()
  track('page_view', {
    title: document.title,
    width: window.innerWidth,
    lang: document.documentElement.lang,
  })

  let lastBeat = start
  const beat = (final = false) => {
    const now = Date.now()
    const delta = Math.round((now - lastBeat) / 1000)
    lastBeat = now
    if (delta <= 0) return
    send({
      name: 'time_on_page',
      props: { seconds: delta, totalSeconds: Math.round((now - start) / 1000), final },
      visitorId: getVisitorId(),
      sessionId: getSessionId(),
      path: location.pathname,
      ts: now,
    })
  }

  // Heartbeat every 15s while the tab is visible.
  const interval = setInterval(() => {
    if (document.visibilityState === 'visible') beat(false)
  }, 15000)

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') beat(true)
  })
  window.addEventListener('pagehide', () => {
    clearInterval(interval)
    beat(true)
  })
}
