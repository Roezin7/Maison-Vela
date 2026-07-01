import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import ProductVisual from './ProductVisual'
import ProductModal from './ProductModal'
import { products, SIZES, priceFor, formatPrice } from '../data/products'

export default function Collection() {
  const { t } = useLanguage()
  const [active, setActive] = useState(null)

  return (
    <section id="collection" className="grain texture-paper bg-ivory py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center">
          <Reveal>
            <Eyebrow className="mb-6">{t.collection.eyebrow}</Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.4rem]">
              {t.collection.title}
            </h2>
            <p className="mt-5 font-serif text-[1.4rem] italic text-steel">
              {t.collection.subtitle}
            </p>
          </Reveal>
          <GoldRule className="mx-auto mt-10 w-20" delay={0.2} />
        </div>

        <div className="mt-20 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.1}>
              <ProductCard product={product} t={t} onOpen={() => setActive(product)} />
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {active && <ProductModal product={active} onClose={() => setActive(null)} />}
      </AnimatePresence>
    </section>
  )
}

function ProductCard({ product, t, onOpen }) {
  const { lang } = useLanguage()
  const ref = useRef(null)

  // Very subtle 3D tilt: quick to follow the cursor, slow to settle back.
  const handleMove = (e) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transition = 'box-shadow 700ms ease-out, transform 250ms cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = `perspective(900px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg) translateY(-4px)`
  }
  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transition = 'box-shadow 700ms ease-out, transform 700ms cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = 'perspective(900px) rotateY(0) rotateX(0) translateY(0)'
  }

  return (
    <motion.article
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="group flex h-full flex-col border border-charcoal/10 bg-[#efe7d9]/60 transition-shadow duration-700 ease-out hover:shadow-[0_20px_50px_-24px_rgba(26,29,33,0.35)]"
      style={{ willChange: 'transform' }}
    >
      <div
        onClick={onOpen}
        className="noise-panel relative cursor-pointer overflow-hidden bg-gradient-to-b from-sand-light to-sand"
      >
        <span
          className={`absolute left-5 top-5 z-10 px-3 py-1 text-[9px] uppercase tracking-[0.25em] ${
            product.tag === 'limited'
              ? 'bg-gold text-ivory'
              : 'bg-charcoal/85 text-ivory'
          }`}
        >
          {product.tag === 'limited' ? t.collection.limited : t.collection.core}
        </span>
        <div className="relative aspect-square transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]">
          <ProductVisual product={product} fit="cover" className="h-full w-full" />
        </div>
      </div>

      <div className="flex grow flex-col p-7">
        <h3 className="font-serif text-[1.35rem] leading-snug text-charcoal">
          The Essential Roll — {product.name[lang]}
        </h3>
        <p className="mt-2 text-[10px] uppercase tracking-[0.3em] text-gold">
          {t.collection.sizes}
        </p>
        <p className="mt-3 text-[14px] font-light leading-[1.75] text-charcoal/60">
          “{product.description[lang]}”
        </p>
        <p className="mt-4 font-serif text-lg text-charcoal">
          <span className="text-[11px] uppercase tracking-[0.2em] text-charcoal/45">
            {t.collection.from}{' '}
          </span>
          {formatPrice(priceFor(product, SIZES[0]))}
        </p>
        <div className="mt-auto pt-7">
          <button
            onClick={onOpen}
            className="inline-block translate-y-1 cursor-pointer border-b border-gold pb-1 text-[11px] uppercase tracking-[0.25em] text-charcoal opacity-60 transition-all duration-700 group-hover:translate-y-0 group-hover:opacity-100 hover:text-gold"
          >
            {t.collection.viewDetails}
          </button>
        </div>
      </div>
    </motion.article>
  )
}
