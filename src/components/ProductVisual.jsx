import { useLanguage } from '../context/LanguageContext'
import WatchRoll from './WatchRoll'
import { normalizeSize } from '../data/products'
import manifest from 'virtual:real-images'

// Resolves an extensionless base path ('/products/noir-3') to the real photo
// listed in the build-time manifest (webp > png > jpg), or null when the file
// doesn't exist. Synchronous on purpose: the photo (or the SVG fallback)
// renders on the very first paint — no probing, no placeholder flash.
export function useRealImage(base) {
  if (!base) return null
  if (/\.(webp|png|jpe?g)$/i.test(base)) return base
  return manifest[base] ?? null
}

// Shows the real product photo when it exists in /public/products,
// otherwise falls back to the stylized SVG render. `fit="cover"` lets the
// photo fill its stage edge to edge (for photos shot on a backdrop).
export default function ProductVisual({ product, size = 3, fit = 'contain', className = '' }) {
  const { lang } = useLanguage()
  const normalizedSize = normalizeSize(size)
  const src = useRealImage(product.images?.[normalizedSize])

  if (!src) return <WatchRoll {...product} size={normalizedSize} className={className} />

  return (
    <img
      src={src}
      alt={`The Essential Roll — ${product.name[lang]}`}
      decoding="async"
      className={`${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`}
    />
  )
}
