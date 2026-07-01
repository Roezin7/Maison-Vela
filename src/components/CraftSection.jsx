import { Gem, Layers, Plane, PenLine } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import Monogram from './Monogram'

const icons = [Gem, Layers, Plane, PenLine]

export default function CraftSection() {
  const { t } = useLanguage()

  return (
    <section id="craft" className="grain grain-dark texture-leather relative overflow-hidden bg-charcoal py-28 text-ivory md:py-40">
      {/* faint oversized monogram as texture */}
      <Monogram className="pointer-events-none absolute -right-24 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 text-gold opacity-[0.05]" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl">
          <Reveal>
            <Eyebrow light className="mb-6">
              {t.craft.eyebrow}
            </Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] md:text-[3.4rem]">
              {t.craft.title}
            </h2>
            <GoldRule className="mt-10 w-20" />
            <p className="mt-10 max-w-xl text-[16px] font-light leading-[1.95] text-ivory/65">
              {t.craft.text}
            </p>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-px bg-ivory/10 sm:grid-cols-2 lg:grid-cols-4">
          {t.craft.blocks.map((block, i) => {
            const Icon = icons[i]
            return (
              <Reveal key={i} delay={i * 0.1}>
                <div className="group flex h-full flex-col bg-charcoal p-9 transition-colors duration-700 hover:bg-[#22262c]">
                  <Icon
                    size={22}
                    strokeWidth={1}
                    className="text-gold transition-transform duration-700 group-hover:-translate-y-1"
                  />
                  <h3 className="mt-7 font-serif text-[1.35rem]">{block.title}</h3>
                  <p className="mt-4 text-[14px] font-light leading-[1.75] text-ivory/55">
                    {block.text}
                  </p>
                  <span className="mt-auto block pt-8">
                    <span className="block h-px w-8 bg-gold/40 transition-all duration-700 group-hover:w-full group-hover:bg-gold" />
                  </span>
                </div>
              </Reveal>
            )
          })}
        </div>

        <Reveal delay={0.2}>
          <p className="mx-auto mt-24 max-w-2xl text-center font-serif text-2xl italic leading-snug text-taupe md:text-3xl">
            “{t.craft.quote}”
          </p>
        </Reveal>
      </div>
    </section>
  )
}
