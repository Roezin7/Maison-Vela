import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import { useRealImage } from './ProductVisual'

const LEATHER_PHOTO = '/products/personalization'

export default function Personalization() {
  const { t, lang } = useLanguage()
  const [initials, setInitials] = useState('AV')
  const photo = useRealImage(LEATHER_PHOTO)

  const placeholder = lang === 'es' ? 'Tus iniciales' : 'Your initials'

  return (
    <section id="personalization" className="grain texture-paper bg-ivory py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
        {/* Embossed leather preview */}
        <Reveal>
          <div className="leather-real relative aspect-[4/3] overflow-hidden rounded-[1.4rem]">
            {photo ? (
              /* real leather close-up; the debossed initials sit on top */
              <img
                src={photo}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <>
                {/* curved sheen along the top of the flap */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 rounded-t-[1.4rem] bg-gradient-to-b from-white/10 to-transparent" />
                {/* saddle stitching in contrast thread */}
                <div className="pointer-events-none absolute inset-4 rounded-[1rem] border-2 border-dashed border-[#c4854a]/70" />
                <div className="pointer-events-none absolute inset-x-4 bottom-[26%] border-t-2 border-dashed border-[#c4854a]/50" />
                {/* brass snaps */}
                <span className="snap-brass absolute bottom-[12%] left-[16%] h-9 w-9 md:h-10 md:w-10" />
                <span className="snap-brass absolute bottom-[19%] right-[14%] h-9 w-9 md:h-10 md:w-10" />
              </>
            )}

            {/* Initials debossed onto the clean leather face, above the snaps */}
            <div className="pointer-events-none absolute inset-x-0 top-[42%] flex -translate-y-1/2 justify-center">
              <AnimatePresence mode="wait">
                <motion.span
                  key={initials || 'mv'}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="emboss-dark select-none font-serif text-7xl tracking-[0.08em] md:text-8xl"
                >
                  {initials || 'MV'}
                </motion.span>
              </AnimatePresence>
            </div>

            <span className="absolute bottom-5 right-6 text-[10px] uppercase tracking-[0.3em] text-ivory/30">
              {t.personalization.preview}
            </span>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <label
              htmlFor="initials"
              className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50"
            >
              {placeholder}
            </label>
            <input
              id="initials"
              type="text"
              maxLength={3}
              value={initials}
              onChange={(e) =>
                setInitials(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())
              }
              className="w-28 border-b border-charcoal/25 bg-transparent pb-1 text-center font-serif text-2xl tracking-[0.2em] text-charcoal outline-none transition-colors duration-500 focus:border-gold"
            />
          </div>
        </Reveal>

        {/* Copy + options */}
        <div>
          <Reveal>
            <Eyebrow className="mb-6">{t.personalization.eyebrow}</Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.4rem]">
              {t.personalization.title}
            </h2>
            <GoldRule className="mt-8 w-16" />
            <p className="mt-8 max-w-lg text-[16px] font-light leading-[1.95] text-charcoal/70">
              {t.personalization.text}
            </p>
          </Reveal>

          <div className="mt-12 grid gap-px border border-charcoal/10 bg-charcoal/10 sm:grid-cols-2">
            {t.personalization.options.map((option, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="group h-full bg-ivory p-7 transition-colors duration-700 hover:bg-[#ece3d4]">
                  <span className="font-serif text-3xl text-gold/60 transition-colors duration-700 group-hover:text-gold">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-4 font-serif text-[1.25rem] text-charcoal">
                    {option.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] font-light leading-[1.75] text-charcoal/60">
                    {option.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
