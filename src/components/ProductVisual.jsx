import { useEffect, useState } from 'react'
import { useLanguage } from '../context/LanguageContext'
import WatchRoll from './WatchRoll'
import { normalizeSize } from '../data/products'

// Expands an extensionless base path into the candidate files we accept,
// lightest format first. Paths that already have an extension pass through.
export function imageCandidates(base) {
  if (!base) return []
  if (/\.(webp|png|jpe?g)$/i.test(base)) return [base]
  return [`${base}.webp`, `${base}.png`, `${base}.jpg`]
}

// Preloads candidate photos in order and returns the first that actually
// exists and finished loading (or null). No broken-image flashes.
export function useRealImage(sources) {
  const list = Array.isArray(sources) ? sources : imageCandidates(sources)
  const key = list.join('|')
  const [src, setSrc] = useState(null)

  useEffect(() => {
    let cancelled = false
    setSrc(null)
    ;(async () => {
      for (const candidate of list) {
        const ok = await new Promise((resolve) => {
          const img = new Image()
          img.onload = () => resolve(true)
          img.onerror = () => resolve(false)
          img.src = candidate
        })
        if (cancelled) return
        if (ok) {
          setSrc(candidate)
          return
        }
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return src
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
      className={`${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`}
    />
  )
}
