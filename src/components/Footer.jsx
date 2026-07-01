import { Instagram, MessageCircle, Mail } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import Monogram from './Monogram'
import { contact } from '../data/contact'

export default function Footer() {
  const { t } = useLanguage()
  const year = new Date().getFullYear()

  const socials = [
    { Icon: Instagram, label: 'Instagram', href: contact.instagram },
    { Icon: MessageCircle, label: 'WhatsApp', href: contact.whatsapp },
    { Icon: Mail, label: 'Email', href: `mailto:${contact.email}` },
  ]

  return (
    <footer className="grain grain-dark texture-leather bg-charcoal pt-20 text-ivory">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-14 pb-16 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <Monogram className="h-12 w-12 text-gold" />
              <div>
                <p className="font-serif text-xl tracking-[0.25em] uppercase">
                  Maison Vela
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.35em] text-taupe">
                  {t.footer.category}
                </p>
              </div>
            </div>
            <p className="mt-8 max-w-xs font-serif text-lg italic text-ivory/60">
              “{t.footer.tagline}”
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="text-[11px] uppercase tracking-[0.3em] text-taupe">
              {t.footer.navTitle}
            </p>
            <ul className="mt-6 space-y-3">
              {t.footer.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="gold-link text-[13px] font-light text-ivory/70 transition-colors duration-500 hover:text-ivory"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <p className="text-[11px] uppercase tracking-[0.3em] text-taupe">
              {t.footer.contactTitle}
            </p>
            <div className="mt-6 flex gap-4">
              {socials.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center border border-ivory/15 text-ivory/70 transition-all duration-700 hover:border-gold hover:text-gold"
                >
                  <Icon size={17} strokeWidth={1.25} />
                </a>
              ))}
            </div>
            <a
              href={`mailto:${contact.email}`}
              className="mt-6 inline-block text-[13px] font-light text-ivory/50 transition-colors duration-500 hover:text-gold"
            >
              {contact.email}
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 border-t border-ivory/10 py-8 md:flex-row md:justify-between">
          <p className="text-[10px] uppercase tracking-[0.25em] text-ivory/35">
            © {year} Maison Vela. {t.footer.rights}
          </p>
          <div className="h-px w-10 bg-gold/60" />
          <p className="text-[10px] uppercase tracking-[0.25em] text-ivory/35">
            {t.footer.tagline}
          </p>
        </div>
      </div>
    </footer>
  )
}
