// Leather tones drive the SVG product renders across the page.
// Each product also points to its real photos in /public/products —
// when a file exists there, the site shows it instead of the SVG render.
const base = [
  {
    id: 'noir',
    name: { es: 'Noir', en: 'Noir' },
    description: {
      es: 'Clásico, discreto, indispensable.',
      en: 'Classic, discreet, indispensable.',
    },
    tag: 'core',
    leather: '#23262b',
    leatherDeep: '#15171a',
    interior: '#3a3e44',
  },
  {
    id: 'light-tan',
    name: { es: 'Café Claro', en: 'Light Tan' },
    description: {
      es: 'Cálido, versátil y silenciosamente refinado.',
      en: 'Warm, versatile, quietly refined.',
    },
    tag: 'core',
    leather: '#b08d62',
    leatherDeep: '#8f6f48',
    interior: '#cbb293',
  },
  {
    id: 'dark-brown',
    name: { es: 'Café Oscuro', en: 'Dark Brown' },
    description: {
      es: 'Profundo, elegante y atemporal.',
      en: 'Deep, elegant and timeless.',
    },
    tag: 'core',
    leather: '#4a3527',
    leatherDeep: '#33241a',
    interior: '#6b5240',
  },
  {
    id: 'steel-blue',
    name: { es: 'Steel Blue', en: 'Steel Blue' },
    description: {
      es: 'Un tono limitado para quienes prefieren distinción sin ostentación.',
      en: 'A limited tone for those who prefer distinction without display.',
    },
    tag: 'limited',
    leather: '#334d66',
    leatherDeep: '#24364a',
    interior: '#4c688a',
  },
  {
    id: 'heritage-green',
    name: { es: 'Heritage Green', en: 'Heritage Green' },
    description: {
      es: 'Sutil, refinado y discretamente poco común.',
      en: 'Muted, refined and quietly rare.',
    },
    tag: 'limited',
    leather: '#3d4a3a',
    leatherDeep: '#2a3429',
    interior: '#586753',
  },
]

// The two special editions: Heritage Green (verde) and Steel Blue (azul).
// They carry a $100 premium over the core tones.
export const SPECIAL_EDITION_IDS = ['heritage-green', 'steel-blue']

// Available capacities: only 2 and 3 slots.
export const SIZES = [2, 3]

// Base price per capacity (MXN). Special editions add a fixed premium.
const BASE_PRICES = { 2: 1299, 3: 1599 }
export const SPECIAL_EDITION_SURCHARGE = 100

export function isSpecialEdition(product) {
  return SPECIAL_EDITION_IDS.includes(product?.id)
}

// Price for a given product + capacity, including the special-edition premium.
export function priceFor(product, size) {
  const base = BASE_PRICES[size] ?? BASE_PRICES[3]
  return base + (isSpecialEdition(product) ? SPECIAL_EDITION_SURCHARGE : 0)
}

export function normalizeSize(size) {
  const value = Number(size)
  return SIZES.includes(value) ? value : 3
}

const priceFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export function formatPrice(value) {
  return priceFormatter.format(value)
}

// Extensionless: the site tries .webp, .png and .jpg automatically.
export const products = base.map((p) => ({
  ...p,
  special: SPECIAL_EDITION_IDS.includes(p.id),
  images: {
    2: `/products/${p.id}-2`,
    3: `/products/${p.id}-3`,
  },
}))
