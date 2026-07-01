import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Minus, Trash2, Star, ArrowRight } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../data/products'
import ReservationModal from './ReservationModal'

export default function CartDrawer() {
  const { t, lang } = useLanguage()
  const c = t.cart
  const { items, open, setOpen, removeItem, setQty, total, count } = useCart()
  const [reserving, setReserving] = useState(false)

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[70] bg-charcoal/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="grain texture-paper absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={c.title}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
                <h2 className="font-serif text-xl text-charcoal">
                  {c.title}
                  {count > 0 && (
                    <span className="ml-2 text-[12px] text-charcoal/40">({count})</span>
                  )}
                </h2>
                <button
                  onClick={() => setOpen(false)}
                  aria-label={c.close}
                  className="flex h-9 w-9 items-center justify-center border border-charcoal/15 text-charcoal/60 transition-colors duration-500 hover:border-gold hover:text-gold"
                >
                  <X size={16} strokeWidth={1.25} />
                </button>
              </div>

              {/* Items */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {items.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <p className="font-serif text-lg italic text-charcoal/60">{c.empty}</p>
                    <p className="mt-2 max-w-[18rem] text-[13px] font-light text-charcoal/45">
                      {c.emptyHint}
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-5">
                    {items.map((it) => (
                      <li
                        key={it.key}
                        className="flex gap-4 border-b border-charcoal/10 pb-5"
                        aria-label={c.itemAria}
                      >
                        <div
                          className="h-16 w-16 shrink-0 rounded-sm border border-charcoal/10"
                          style={{ backgroundColor: it.leather }}
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-[15px] leading-snug text-charcoal">
                              {it.name[lang]}
                            </h3>
                            <button
                              onClick={() => removeItem(it.key)}
                              aria-label={c.remove}
                              className="text-charcoal/35 transition-colors hover:text-gold"
                            >
                              <Trash2 size={15} strokeWidth={1.25} />
                            </button>
                          </div>
                          <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-charcoal/45">
                            {it.size} {c.slots}
                          </p>
                          {it.special && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-gold">
                              <Star size={11} strokeWidth={1.5} className="fill-gold" />
                              {c.special}
                            </p>
                          )}
                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => setQty(it.key, it.qty - 1)}
                                aria-label="-"
                                className="flex h-7 w-7 items-center justify-center border border-charcoal/20 text-charcoal/60 hover:border-gold hover:text-gold"
                              >
                                <Minus size={13} strokeWidth={1.5} />
                              </button>
                              <span className="w-5 text-center text-[14px] text-charcoal">
                                {it.qty}
                              </span>
                              <button
                                onClick={() => setQty(it.key, it.qty + 1)}
                                aria-label="+"
                                className="flex h-7 w-7 items-center justify-center border border-charcoal/20 text-charcoal/60 hover:border-gold hover:text-gold"
                              >
                                <Plus size={13} strokeWidth={1.5} />
                              </button>
                            </div>
                            <span className="font-serif text-[15px] text-charcoal">
                              {formatPrice(it.unitPrice * it.qty)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <div className="border-t border-charcoal/10 px-6 py-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
                      {c.total}
                    </span>
                    <span className="font-serif text-2xl text-charcoal">{formatPrice(total)}</span>
                  </div>
                  <p className="mt-3 text-[12px] font-light leading-relaxed text-charcoal/45">
                    {c.note}
                  </p>
                  <button
                    onClick={() => setReserving(true)}
                    className="btn btn-solid mt-5 w-full justify-center"
                  >
                    {c.checkout}
                    <ArrowRight size={14} strokeWidth={1.25} className="btn-arrow" />
                  </button>
                  <button
                    onClick={() => setOpen(false)}
                    className="mt-3 w-full text-center text-[11px] uppercase tracking-[0.25em] text-charcoal/45 transition-colors hover:text-charcoal"
                  >
                    {c.continue}
                  </button>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reserving && <ReservationModal onClose={() => setReserving(false)} />}
      </AnimatePresence>
    </>
  )
}
