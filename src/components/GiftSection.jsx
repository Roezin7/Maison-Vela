import { Package, Shirt, Mail, Type, Gift } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import Monogram from './Monogram'
import { useRealImage } from './ProductVisual'

const icons = [Package, Shirt, Mail, Type, Gift]
const GIFT_PHOTO = '/lifestyle/gift'

export default function GiftSection() {
  const { t } = useLanguage()
  const photo = useRealImage(GIFT_PHOTO)

  return (
    <section id="gift" className="grain texture-linen bg-[#a89f95]/20 py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
        <div>
          <Reveal>
            <Eyebrow className="mb-6">{t.gift.eyebrow}</Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.4rem]">
              {t.gift.title}
            </h2>
            <GoldRule className="mt-8 w-16" />
            <p className="mt-8 max-w-lg text-[16px] font-light leading-[1.95] text-charcoal/70">
              {t.gift.text}
            </p>
          </Reveal>

          <ul className="mt-10 space-y-4">
            {t.gift.elements.map((element, i) => {
              const Icon = icons[i]
              return (
                <Reveal key={i} delay={i * 0.1} as="li">
                  <div className="flex items-center gap-5">
                    <span className="flex h-10 w-10 items-center justify-center border border-charcoal/15 transition-colors duration-700 hover:border-gold">
                      <Icon size={16} strokeWidth={1.25} className="text-gold" />
                    </span>
                    <span className="text-[15px] font-light text-charcoal/80">
                      {element}
                    </span>
                  </div>
                </Reveal>
              )
            })}
          </ul>

          <Reveal delay={0.3}>
            <a href="#contact" className="btn btn-solid mt-12">
              {t.gift.cta}
            </a>
          </Reveal>
        </div>

        {/* Gift presentation */}
        <Reveal delay={0.15}>
          <div className="relative mx-auto aspect-square max-w-md">
            {photo ? (
              <img
                src={photo}
                alt={t.gift.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover shadow-luxe"
              />
            ) : (
              <GiftComposition giftLabel={t.gift.boxLabel} />
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// Top-down view of a Maison Vela presentation box: dark leather lid, an
// embossed double gold frame, a satin ribbon band and a centered seal.
function GiftComposition({ giftLabel }) {
  return (
    <div className="texture-leather noise-panel group relative aspect-square overflow-hidden bg-charcoal shadow-luxe">
      {/* soft top light raking across the lid */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(255,255,255,0.10),transparent_55%)]" />

      {/* vertical satin ribbon */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-gradient-to-r from-[#9a7c3f] via-gold to-[#9a7c3f] opacity-90" />
      <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-[linear-gradient(90deg,rgba(0,0,0,0.25),transparent_30%,rgba(255,255,255,0.25)_50%,transparent_70%,rgba(0,0,0,0.25))]" />

      {/* embossed double frame */}
      <div className="pointer-events-none absolute inset-6 border border-gold/35" />
      <div className="pointer-events-none absolute inset-[1.85rem] border border-gold/15" />

      {/* corner brackets */}
      {[
        'left-6 top-6 border-l border-t',
        'right-6 top-6 border-r border-t',
        'left-6 bottom-6 border-l border-b',
        'right-6 bottom-6 border-r border-b',
      ].map((pos) => (
        <span
          key={pos}
          className={`pointer-events-none absolute h-6 w-6 border-gold/70 ${pos}`}
        />
      ))}

      {/* centered seal */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-charcoal/70 ring-1 ring-gold/40 backdrop-blur-sm transition-transform duration-700 ease-out group-hover:scale-105">
          <Monogram className="h-12 w-12 text-gold" />
        </div>
        <p className="mt-6 font-serif text-base uppercase tracking-[0.5em] text-gold">
          Maison&nbsp;Vela
        </p>
        <div className="mt-4 h-px w-10 bg-gold/40" />
        <p className="mt-4 text-[9px] uppercase tracking-[0.45em] text-ivory/45">
          {giftLabel}
        </p>
      </div>
    </div>
  )
}
