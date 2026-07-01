import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ShoppingBag } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useCart } from '../context/CartContext'
import Monogram from './Monogram'

export default function Navbar() {
  const { t, lang, switchLang } = useLanguage()
  const { count, setOpen: setCartOpen } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { label: t.nav.collection, href: '#collection' },
    { label: t.nav.craft, href: '#craft' },
    { label: t.nav.story, href: '#story' },
    { label: t.nav.contact, href: '#contact' },
  ]

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-ivory/90 backdrop-blur-md border-b border-charcoal/10 py-3'
          : 'bg-transparent py-6'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <a href="#top" className="flex items-center gap-3 group">
          <Monogram className="h-9 w-9 text-gold transition-colors duration-700 group-hover:text-charcoal" />
          <span className="font-serif text-lg tracking-[0.3em] uppercase">
            Maison Vela
          </span>
        </a>

        <div className="hidden items-center gap-10 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="gold-link text-[12px] uppercase tracking-[0.25em] text-charcoal/80 transition-colors duration-500 hover:text-charcoal"
            >
              {link.label}
            </a>
          ))}

          <LangSwitch lang={lang} switchLang={switchLang} />
          <CartButton count={count} onClick={() => setCartOpen(true)} />
        </div>

        <div className="flex items-center gap-5 md:hidden">
          <LangSwitch lang={lang} switchLang={switchLang} />
          <CartButton count={count} onClick={() => setCartOpen(true)} />
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            className="text-charcoal"
          >
            {open ? <X size={22} strokeWidth={1.25} /> : <Menu size={22} strokeWidth={1.25} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-charcoal/10 bg-ivory md:hidden"
          >
            <div className="flex flex-col gap-5 px-6 py-8">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="font-serif text-2xl text-charcoal"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

function CartButton({ count, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Cart"
      className="relative text-charcoal transition-colors duration-500 hover:text-gold"
    >
      <ShoppingBag size={20} strokeWidth={1.25} />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-medium text-ivory">
          {count}
        </span>
      )}
    </button>
  )
}

function LangSwitch({ lang, switchLang }) {
  return (
    <div className="flex items-center gap-2 text-[11px] tracking-[0.2em]">
      {['es', 'en'].map((code, i) => (
        <span key={code} className="flex items-center gap-2">
          {i > 0 && <span className="text-charcoal/30">/</span>}
          <button
            onClick={() => switchLang(code)}
            className={`uppercase transition-colors duration-500 ${
              lang === code
                ? 'text-gold'
                : 'text-charcoal/50 hover:text-charcoal'
            }`}
            aria-pressed={lang === code}
          >
            {code}
          </button>
        </span>
      ))}
    </div>
  )
}
