import { useLanguage } from '../context/LanguageContext'
import Reveal, { GoldRule, Eyebrow } from './Reveal'

export default function Manifesto() {
  const { t } = useLanguage()

  return (
    <section id="story" className="grain texture-paper bg-ivory py-28 md:py-40">
      <div className="mx-auto max-w-4xl px-6 text-center lg:px-10">
        <Reveal>
          <Eyebrow className="mb-8">Maison Vela</Eyebrow>
          <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.9rem]">
            {t.manifesto.title}
          </h2>
        </Reveal>

        <GoldRule className="mx-auto mt-12 w-24" delay={0.3} />

        <Reveal delay={0.2}>
          <p className="mx-auto mt-12 max-w-2xl text-[16px] font-light leading-[1.95] text-charcoal/70">
            {t.manifesto.text}
          </p>
        </Reveal>
      </div>

      {/* Brand story — editorial two-column spread */}
      <div className="mx-auto mt-28 grid max-w-6xl gap-16 px-6 md:grid-cols-2 md:gap-24 lg:px-10">
        <Reveal className="relative flex items-center">
          {/* oversized ghost quotation mark */}
          <span
            aria-hidden
            className="pointer-events-none absolute -top-14 -left-4 select-none font-serif text-[10rem] leading-none text-gold/20 md:-top-24 md:-left-10 md:text-[16rem]"
          >
            “
          </span>
          {/* vertical brand label */}
          <span
            aria-hidden
            className="pointer-events-none absolute -left-2 top-1/2 hidden origin-left -rotate-90 text-[10px] uppercase tracking-[0.5em] text-charcoal/30 lg:block"
          >
            Maison Vela
          </span>
          <p className="relative font-serif text-[2.5rem] leading-[1.18] tracking-[-0.015em] text-steel md:text-[3.4rem] lg:pl-10">
            {t.manifesto.quote.split(t.manifesto.quoteHighlight)[0]}
            <em className="text-gold">{t.manifesto.quoteHighlight}</em>
            {t.manifesto.quote.split(t.manifesto.quoteHighlight)[1]}
          </p>
        </Reveal>
        <div className="space-y-7">
          {t.manifesto.story.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <p className="text-[16px] font-light leading-[1.95] text-charcoal/70">
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
