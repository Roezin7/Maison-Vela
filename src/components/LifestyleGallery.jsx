import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import WatchRoll from './WatchRoll'
import Monogram from './Monogram'
import ProductModal from './ProductModal'
import { useRealImage } from './ProductVisual'
import { products } from '../data/products'

// Editorial scenes: each one shows its real photo from /public/lifestyle when
// the file exists, otherwise a warm gradient field + product render.
const scenes = [
  {
    product: products[4], // heritage green — photo: open roll, three watches, morning light
    size: 3,
    image: '/lifestyle/scene-1',
    bg: 'from-[#e9e2d4] via-[#ded4c2] to-[#cfc3ad]',
    light: 'bg-[radial-gradient(ellipse_at_25%_15%,rgba(255,255,255,0.55),transparent_55%)]',
  },
  {
    product: products[2], // dark brown — photo: roll inside a travel bag
    size: 3,
    image: '/lifestyle/scene-2',
    bg: 'from-[#d7d2c8] via-[#c5beb1] to-[#a89f95]',
    light: 'bg-[radial-gradient(ellipse_at_70%_20%,rgba(255,255,255,0.45),transparent_50%)]',
  },
  {
    product: products[3], // steel blue — photo: closed roll on warm stone
    size: 2,
    image: '/lifestyle/scene-3',
    bg: 'from-[#efe9dd] via-[#e2d9c8] to-[#d2c5ae]',
    light: 'bg-[radial-gradient(ellipse_at_40%_80%,rgba(255,255,255,0.4),transparent_55%)]',
  },
  {
    product: products[0], // noir — photo: two-watch roll open, evening pause
    size: 2,
    image: '/lifestyle/scene-4',
    bg: 'from-[#dcd8cd] via-[#cdc8ba] to-[#b6ae9d]',
    light: 'bg-[radial-gradient(ellipse_at_80%_70%,rgba(255,255,255,0.4),transparent_50%)]',
  },
]

export default function LifestyleGallery() {
  const { t } = useLanguage()
  const [active, setActive] = useState(null)

  return (
    <section className="grain texture-linen overflow-hidden bg-[#ece3d4] py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl">
          <Reveal>
            <Eyebrow className="mb-6">{t.lifestyle.eyebrow}</Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.4rem]">
              {t.lifestyle.title}
            </h2>
            <GoldRule className="mt-8 w-16" />
            <p className="mt-8 max-w-xl text-[16px] font-light leading-[1.95] text-charcoal/70">
              {t.lifestyle.text}
            </p>
          </Reveal>
        </div>
      </div>

      {/* Horizontal editorial strip */}
      <div className="editorial-scroll mt-16 flex gap-6 overflow-x-auto px-6 pb-8 lg:px-10 [scroll-snap-type:x_mandatory]">
        {scenes.map((scene, i) => (
          <SceneFigure
            key={i}
            scene={scene}
            index={i}
            t={t}
            onOpen={() => setActive(scene)}
          />
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <ProductModal
            product={active.product}
            initialSize={active.size}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

function SceneFigure({ scene, index, t, onOpen }) {
  const photo = useRealImage(scene.image)

  return (
    <motion.figure
      initial={{ clipPath: 'inset(0 100% 0 0)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group relative w-[78vw] shrink-0 cursor-pointer [scroll-snap-align:start] sm:w-[420px]"
      onClick={onOpen}
    >
      <div
        className={`noise-panel relative flex aspect-[4/5] items-end justify-center overflow-hidden bg-gradient-to-br ${scene.bg}`}
      >
        {photo ? (
          <img
            src={photo}
            alt={t.lifestyle.captions[index]}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <>
            <div className={`pointer-events-none absolute inset-0 ${scene.light}`} />
            <div className="w-[85%] pb-10 transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]">
              <WatchRoll {...scene.product} size={scene.size} className="w-full" />
            </div>
          </>
        )}
        <Monogram className="absolute right-5 top-5 h-8 w-8 text-gold/40" />

        {/* hover veil + label */}
        <div className="absolute inset-0 flex items-center justify-center bg-charcoal/0 transition-colors duration-700 group-hover:bg-charcoal/25">
          <span className="translate-y-2 border border-ivory/60 px-6 py-3 text-[10px] uppercase tracking-[0.3em] text-ivory opacity-0 backdrop-blur-sm transition-all duration-700 group-hover:translate-y-0 group-hover:opacity-100">
            {t.lifestyle.viewDetail}
          </span>
        </div>
      </div>
      <figcaption className="mt-4 flex items-baseline justify-between">
        <span className="font-serif text-lg italic text-charcoal/75">
          {t.lifestyle.captions[index]}
        </span>
        <span className="text-[10px] uppercase tracking-[0.3em] text-charcoal/35">
          0{index + 1}
        </span>
      </figcaption>
    </motion.figure>
  )
}
