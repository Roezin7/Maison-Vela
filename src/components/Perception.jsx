import { useLanguage } from '../context/LanguageContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import Monogram from './Monogram'

export default function Perception() {
  const { t } = useLanguage()

  return (
    <section className="grain texture-paper bg-ivory py-28 md:py-36">
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="text-center">
          <Reveal>
            <Eyebrow className="mb-6">{t.perception.eyebrow}</Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.4rem]">
              {t.perception.title}
            </h2>
          </Reveal>
          <GoldRule className="mx-auto mt-10 w-20" delay={0.2} />
        </div>

        <div className="mt-16 grid gap-px border border-charcoal/10 bg-charcoal/10 md:grid-cols-3">
          {t.perception.phrases.map((phrase, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <blockquote className="flex h-full flex-col justify-between bg-ivory p-10 transition-colors duration-700 hover:bg-[#ece3d4]">
                <Monogram className="h-7 w-7 text-gold/50" />
                <p className="mt-8 font-serif text-[1.3rem] italic leading-[1.6] text-charcoal/75">
                  “{phrase}”
                </p>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Large closing statement */}
      <div className="mx-auto mt-28 max-w-5xl px-6 text-center lg:px-10">
        <Reveal>
          <p className="font-serif text-[2.1rem] leading-[1.25] tracking-[-0.015em] text-charcoal md:text-[3.4rem] md:leading-[1.18]">
            {t.perception.bigQuote}
          </p>
        </Reveal>
        <GoldRule className="mx-auto mt-12 w-24" delay={0.3} />
      </div>
    </section>
  )
}
