import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { useLanguage } from '../context/LanguageContext'
import Monogram from './Monogram'
import WatchRoll from './WatchRoll'
import { useRealImage } from './ProductVisual'
import { products } from '../data/products'

const steelBlue = products.find((p) => p.id === 'steel-blue')
const HERO_PHOTO = '/products/hero'

export default function Hero() {
  const { t, lang } = useLanguage()
  const heroPhoto = useRealImage(HERO_PHOTO)
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 140])

  const words = t.hero.title.split(' ')

  return (
    <section
      id="top"
      ref={ref}
      className="grain texture-paper relative flex min-h-[92svh] items-center overflow-hidden bg-ivory pb-16 pt-28 md:min-h-screen"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-16 px-6 lg:grid-cols-12 lg:gap-8 lg:px-10">
        {/* Text */}
        <motion.div style={{ y: textY }} className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="mb-10 flex items-center gap-4"
          >
            <Monogram className="h-12 w-12 text-gold" />
            <div className="h-px w-12 bg-gold" />
            <p className="text-[11px] uppercase tracking-[0.35em] text-steel">
              {t.hero.eyebrow}
            </p>
          </motion.div>

          <h1 className="font-serif text-[3.1rem] leading-[1.05] tracking-[-0.02em] text-charcoal md:text-[4.1rem] xl:text-[4.9rem]">
            {words.map((word, i) => (
              <motion.span
                key={`${lang}-${i}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.15 + i * 0.055,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mr-[0.28em] inline-block"
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.85 }}
            className="mt-8 max-w-lg text-[16px] font-light leading-[1.85] text-charcoal/70"
          >
            {t.hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-5"
          >
            <a href="#collection" className="btn btn-solid">
              {t.hero.ctaPrimary}
            </a>
            <a href="#story" className="btn">
              {t.hero.ctaSecondary}
            </a>
          </motion.div>
        </motion.div>

        {/* Product visual */}
        <motion.div
          style={{ y: imageY }}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          <div className="noise-panel relative overflow-hidden bg-gradient-to-br from-taupe/40 via-[#e8e2d8] to-taupe/60">
            {heroPhoto ? (
              <img
                src={heroPhoto}
                alt="The Essential Watch Roll — Steel Blue"
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="relative px-10 pb-6 pt-16 md:px-16 md:pt-24">
                {/* warm light falling across the stone */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent" />
                <div className="pointer-events-none absolute -left-20 top-0 h-full w-40 rotate-12 bg-white/15 blur-2xl" />
                <WatchRoll {...steelBlue} className="relative w-full drop-shadow-sm" />
                {/* stone ledge */}
                <div className="absolute inset-x-0 bottom-0 h-5 bg-[#d8d1c5]" />
              </div>
            )}
          </div>
          <p className="mt-5 text-left text-[10px] uppercase tracking-[0.24em] text-charcoal/40 sm:text-right sm:tracking-[0.3em]">
            The Essential Watch Roll — Steel Blue
          </p>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.a
        href="#story"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.7 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-charcoal/40">
          {t.hero.scroll}
        </span>
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="block h-10 w-px bg-charcoal/30"
        />
      </motion.a>
    </section>
  )
}
