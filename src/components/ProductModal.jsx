import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Star, ShoppingBag } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useCart } from '../context/CartContext'
import ProductVisual from './ProductVisual'
import { SIZES, priceFor, formatPrice, isSpecialEdition, normalizeSize } from '../data/products'

// Product detail overlay opened from the collection grid and the lifestyle
// gallery. Lets the visitor pick a capacity, then add it to the cart.
export default function ProductModal({ product, initialSize = 3, onClose }) {
  const { t, lang } = useLanguage()
  const { addItem } = useCart()
  const [size, setSize] = useState(normalizeSize(initialSize))
  const special = isSpecialEdition(product)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/60 px-4 backdrop-blur-sm md:px-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name[lang]}
    >
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="grain texture-paper relative grid max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-ivory md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label={t.modal.close}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center border border-charcoal/15 text-charcoal/60 transition-all duration-500 hover:border-gold hover:text-gold"
        >
          <X size={18} strokeWidth={1.25} />
        </button>

        {/* Visual */}
        <div className="noise-panel relative flex items-center bg-gradient-to-b from-sand-light to-sand">
          {/* fixed-aspect stage so size swaps never shift the layout */}
          <div className="relative w-full">
            <div className="relative aspect-square">
              <AnimatePresence>
                <motion.div
                  key={`${product.id}-${size}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <ProductVisual product={product} size={size} fit="cover" className="h-full w-full" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <span className="absolute bottom-5 left-6 text-[10px] uppercase tracking-[0.3em] text-charcoal/40">
            MV — {product.name[lang]}
          </span>
        </div>

        {/* Content */}
        <div className="flex flex-col p-8 md:p-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gold">
            {product.tag === 'limited' ? t.collection.limited : t.collection.core}
          </p>
          <h3 className="mt-3 font-serif text-3xl leading-tight tracking-[-0.015em] text-charcoal">
            The Essential Roll — {product.name[lang]}
          </h3>
          <p className="mt-4 font-serif text-lg italic text-steel">
            “{product.description[lang]}”
          </p>

          {special && (
            <span className="mt-4 inline-flex items-center gap-1.5 self-start bg-gold px-2.5 py-1 text-[9px] uppercase tracking-[0.25em] text-ivory">
              <Star size={11} strokeWidth={1.5} className="fill-ivory" />
              {t.showcase.specialBadge}
            </span>
          )}

          {/* Size selector */}
          <p className="mt-8 text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
            {t.showcase.sizeLabel} — {t.showcase.sizeNames[size]}
          </p>
          <div className="mt-4 flex gap-3">
            {SIZES.map((n) => (
              <button
                key={n}
                onClick={() => setSize(n)}
                aria-label={t.showcase.sizeNames[n]}
                aria-pressed={size === n}
                className={`flex h-10 w-10 items-center justify-center border font-serif text-lg transition-all duration-500 ${
                  size === n
                    ? 'border-gold bg-gold text-ivory'
                    : 'border-charcoal/20 text-charcoal/60 hover:border-gold/60 hover:text-charcoal'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          {/* Price */}
          <div className="mt-6 flex items-end gap-3">
            <p className="font-serif text-2xl text-charcoal">{formatPrice(priceFor(product, size))}</p>
          </div>

          {/* Details */}
          <p className="mt-8 text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
            {t.modal.detailsTitle}
          </p>
          <ul className="mt-4 divide-y divide-charcoal/10 border-y border-charcoal/10">
            {t.modal.details.map((detail, i) => (
              <li key={i} className="flex items-center gap-4 py-3">
                <span className="h-px w-5 bg-gold" />
                <span className="text-[14px] font-light text-charcoal/75">{detail}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <button
              onClick={() => {
                addItem(product, size)
                onClose()
              }}
              className="btn btn-solid w-full justify-center sm:w-auto"
            >
              <ShoppingBag size={15} strokeWidth={1.4} className="mr-1" />
              {t.modal.addToCart}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
