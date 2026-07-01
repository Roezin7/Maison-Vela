import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Star, ShoppingBag } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useCart } from '../context/CartContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import ProductVisual from './ProductVisual'
import { products, SIZES, priceFor, formatPrice, isSpecialEdition } from '../data/products'
import { track } from '../lib/analytics'

export default function ProductShowcase() {
  const { t, lang } = useLanguage()
  const { addItem } = useCart()
  const [selected, setSelected] = useState(products[3]) // Steel Blue first
  const [size, setSize] = useState(3)
  const special = isSpecialEdition(selected)

  // Record interest whenever the visitor explores a tone or capacity.
  useEffect(() => {
    track('view_item', { productId: selected.id, size, special, price: priceFor(selected, size) })
  }, [selected, size, special])

  return (
    <section id="showcase" className="grain texture-linen bg-[#ece3d4] py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2 lg:gap-20 lg:px-10">
        {/* Visual */}
        <Reveal className="order-2 lg:order-1">
          <div className="noise-panel group relative overflow-hidden bg-gradient-to-b from-sand-light to-sand">
            {/* fixed-aspect stage so color/size swaps never shift the layout */}
            <div className="relative aspect-square">
              <AnimatePresence>
                <motion.div
                  key={`${selected.id}-${size}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                >
                  <ProductVisual product={selected} size={size} fit="cover" className="h-full w-full" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="absolute bottom-6 left-8 text-[10px] uppercase tracking-[0.3em] text-charcoal/40">
              MV — {selected.name[lang]}
            </div>
          </div>

          {/* Size selector */}
          <div className="mt-8">
            <p className="mb-4 text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
              {t.showcase.sizeLabel} — {t.showcase.sizeNames[size]}
            </p>
            <div className="flex flex-wrap gap-3">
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
          </div>

          {/* Price + add to cart */}
          <div className="mt-8 flex flex-col gap-5 border-t border-charcoal/10 pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              {special && (
                <span className="mb-2 inline-flex items-center gap-1.5 bg-gold px-2.5 py-1 text-[9px] uppercase tracking-[0.25em] text-ivory">
                  <Star size={11} strokeWidth={1.5} className="fill-ivory" />
                  {t.showcase.specialBadge}
                </span>
              )}
              <p className="text-[10px] uppercase tracking-[0.3em] text-charcoal/45">
                {t.showcase.priceLabel}
              </p>
              <p className="font-serif text-3xl text-charcoal">
                {formatPrice(priceFor(selected, size))}
              </p>
            </div>
            <button onClick={() => addItem(selected, size)} className="btn btn-solid sm:w-auto">
              <ShoppingBag size={15} strokeWidth={1.4} className="mr-1" />
              {t.showcase.addToCart}
            </button>
          </div>

          {/* Color selector */}
          <div className="mt-8">
            <p className="mb-4 text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
              {t.showcase.colorLabel} — {selected.name[lang]}
            </p>
            <div className="flex flex-wrap gap-3">
              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelected(p)}
                  title={p.name[lang]}
                  aria-label={p.name[lang]}
                  className={`group/swatch relative h-10 w-10 rounded-full border transition-all duration-500 ${
                    selected.id === p.id
                      ? 'border-gold ring-1 ring-gold ring-offset-2 ring-offset-[#ece3d4]'
                      : 'border-charcoal/15 hover:border-gold/60'
                  }`}
                  style={{ backgroundColor: p.leather }}
                >
                  {selected.id === p.id && (
                    <Check
                      size={14}
                      strokeWidth={1.5}
                      className="absolute inset-0 m-auto text-ivory/90"
                    />
                  )}
                  {p.special && (
                    <Star
                      size={11}
                      strokeWidth={1.5}
                      className="absolute -right-1 -top-1 fill-gold text-gold drop-shadow"
                    />
                  )}
                  <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-charcoal px-3 py-1 text-[10px] tracking-wider text-ivory opacity-0 transition-opacity duration-500 group-hover/swatch:opacity-100 sm:block">
                    {p.name[lang]}
                    {p.special ? ` · ${t.showcase.specialBadge}` : ''}
                  </span>
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={selected.id + lang}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-5 min-h-[3.75rem] max-w-md font-serif text-lg italic text-steel"
              >
                “{selected.description[lang]}”
              </motion.p>
            </AnimatePresence>
          </div>
        </Reveal>

        {/* Copy */}
        <div className="order-1 lg:order-2">
          <Reveal>
            <Eyebrow className="mb-6">{t.showcase.eyebrow}</Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.4rem]">
              {t.showcase.title}
            </h2>
            <GoldRule className="mt-8 w-16" />
            <p className="mt-8 max-w-lg text-[16px] font-light leading-[1.95] text-charcoal/70">
              {t.showcase.description}
            </p>
          </Reveal>

          <ul className="mt-10 space-y-0 divide-y divide-charcoal/10 border-y border-charcoal/10">
            {t.showcase.bullets.map((bullet, i) => (
              <Reveal key={i} delay={i * 0.1} as="li">
                <div className="group flex items-center gap-4 py-4 transition-colors duration-500 hover:bg-ivory/60">
                  <span className="h-px w-6 bg-gold transition-all duration-700 group-hover:w-10" />
                  <span className="text-[15px] font-light text-charcoal/80">
                    {bullet}
                  </span>
                </div>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={0.3}>
            <p className="mt-10 font-serif text-2xl italic text-charcoal/80">
              {t.showcase.tagline}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
