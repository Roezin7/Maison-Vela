import { useState } from 'react'
import { Instagram, MessageCircle, Mail, ArrowRight } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import Reveal, { Eyebrow, GoldRule } from './Reveal'
import { contact } from '../data/contact'

export default function Contact() {
  const { t } = useLanguage()
  const c = t.contact
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const channels = [
    { Icon: MessageCircle, label: 'WhatsApp', href: contact.whatsapp },
    { Icon: Instagram, label: 'Instagram', href: contact.instagram },
    { Icon: Mail, label: contact.email, href: `mailto:${contact.email}` },
  ]

  // No backend: hand the message to the visitor's mail client, prefilled.
  const submit = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`${c.form.subject} — ${form.name}`)
    const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`)
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`
  }

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const inputClass =
    'w-full border-b border-charcoal/25 bg-transparent py-3 text-[15px] font-light text-charcoal outline-none transition-colors duration-500 placeholder:text-charcoal/30 focus:border-gold'

  return (
    <section id="contact" className="grain texture-linen bg-[#ece3d4] py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
        {/* Copy + direct channels */}
        <div>
          <Reveal>
            <Eyebrow className="mb-6">{c.eyebrow}</Eyebrow>
            <h2 className="font-serif text-[2.6rem] leading-[1.12] tracking-[-0.015em] text-charcoal md:text-[3.4rem]">
              {c.title}
            </h2>
            <GoldRule className="mt-8 w-16" />
            <p className="mt-8 max-w-lg text-[16px] font-light leading-[1.95] text-charcoal/70">
              {c.text}
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="mt-12 text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
              {c.directTitle}
            </p>
            <ul className="mt-6 space-y-4">
              {channels.map(({ Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    className="group flex items-center gap-5"
                  >
                    <span className="flex h-11 w-11 items-center justify-center border border-charcoal/15 text-gold transition-colors duration-700 group-hover:border-gold">
                      <Icon size={17} strokeWidth={1.25} />
                    </span>
                    <span className="gold-link text-[14px] font-light text-charcoal/80">
                      {label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Form */}
        <Reveal delay={0.1}>
          <form
            onSubmit={submit}
            className="grain texture-paper border border-charcoal/10 bg-ivory p-8 md:p-12"
          >
            <div className="space-y-8">
              <div>
                <label
                  htmlFor="contact-name"
                  className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50"
                >
                  {c.form.name}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={update('name')}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50"
                >
                  {c.form.email}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={update('email')}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50"
                >
                  {c.form.message}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={update('message')}
                  placeholder={c.form.messagePlaceholder}
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-solid mt-10">
              {c.form.submit}
              <ArrowRight size={14} strokeWidth={1.25} className="btn-arrow" />
            </button>
            <p className="mt-6 text-[12px] font-light text-charcoal/45">{c.note}</p>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
