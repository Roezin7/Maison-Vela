import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Star, Check, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../data/products'
import { apiPost } from '../lib/api'
import { track } from '../lib/analytics'

// Reservation / exclusive-waitlist flow. No payment, no banking data —
// just contact details so the brand can build a list of potential buyers
// and gauge real demand before producing the batch.
export default function ReservationModal({ onClose }) {
  const { t, lang } = useLanguage()
  const r = t.reserve
  const { items, total, clear } = useCart()
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' })
  const [status, setStatus] = useState('idle') // idle | sending | success | error

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    track('begin_checkout', {
      items: items.length,
      total,
      special: items.some((it) => it.special),
    })
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim(),
      lang,
      total,
      items: items.map((it) => ({
        productId: it.productId,
        name: it.name[lang],
        size: it.size,
        special: it.special,
        unitPrice: it.unitPrice,
        qty: it.qty,
      })),
    }
    try {
      await apiPost('/reservations', payload)
      track('reservation', {
        items: items.length,
        total,
        special: items.some((it) => it.special),
      })
      setStatus('success')
      clear()
    } catch {
      setStatus('error')
    }
  }

  const inputClass =
    'w-full border-b border-charcoal/25 bg-transparent py-3 text-[15px] font-light text-charcoal outline-none transition-colors duration-500 placeholder:text-charcoal/30 focus:border-gold'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-charcoal/60 px-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={r.title}
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="grain texture-paper relative max-h-[92vh] w-full max-w-lg overflow-y-auto bg-ivory p-8 md:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label={r.successClose}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border border-charcoal/15 text-charcoal/60 transition-all duration-500 hover:border-gold hover:text-gold"
        >
          <X size={18} strokeWidth={1.25} />
        </button>

        {status === 'success' ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold text-gold">
              <Check size={28} strokeWidth={1.25} />
            </div>
            <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-gold">{r.badge}</p>
            <h3 className="mt-3 font-serif text-2xl leading-tight text-charcoal">
              {r.successTitle}
            </h3>
            <p className="mx-auto mt-4 max-w-sm text-[15px] font-light leading-[1.8] text-charcoal/70">
              {r.successText}
            </p>
            <button onClick={onClose} className="btn btn-solid mt-8">
              {r.successClose}
            </button>
          </div>
        ) : (
          <>
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold">{r.badge}</p>
            <h3 className="mt-3 font-serif text-2xl leading-tight text-charcoal md:text-3xl">
              {r.title}
            </h3>
            <p className="mt-4 text-[14px] font-light leading-[1.8] text-charcoal/65">{r.intro}</p>

            {/* Selection summary */}
            {items.length > 0 && (
              <div className="mt-6 border-y border-charcoal/10 py-4">
                <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-charcoal/45">
                  {r.summary}
                </p>
                <ul className="space-y-2">
                  {items.map((it) => (
                    <li
                      key={it.key}
                      className="flex items-center justify-between text-[13px] text-charcoal/75"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full border border-charcoal/15"
                          style={{ backgroundColor: it.leather }}
                        />
                        {it.name[lang]} · {it.size} {t.cart.slots}
                        {it.qty > 1 && ` ×${it.qty}`}
                        {it.special && (
                          <Star size={11} strokeWidth={1.5} className="fill-gold text-gold" />
                        )}
                      </span>
                      <span className="font-serif">{formatPrice(it.unitPrice * it.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t border-charcoal/10 pt-3">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-charcoal/50">
                    {t.cart.total}
                  </span>
                  <span className="font-serif text-lg text-charcoal">{formatPrice(total)}</span>
                </div>
              </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-5">
              <div>
                <label className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
                  {r.form.name}
                </label>
                <input type="text" required value={form.name} onChange={update('name')} className={inputClass} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
                    {r.form.email}
                  </label>
                  <input type="email" required value={form.email} onChange={update('email')} className={inputClass} />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
                    {r.form.phone}
                  </label>
                  <input type="tel" value={form.phone} onChange={update('phone')} className={inputClass} />
                </div>
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
                  {r.form.notes}
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={update('notes')}
                  placeholder={r.form.notesPlaceholder}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <p className="flex items-center gap-2 text-[12px] font-light text-charcoal/55">
                <ShieldCheck size={15} strokeWidth={1.4} className="text-gold" />
                {r.noBank}
              </p>

              {status === 'error' && (
                <div className="border border-gold/40 bg-gold/5 p-3 text-[13px] text-charcoal/70">
                  <strong className="font-medium">{r.errorTitle}.</strong> {r.errorText}
                </div>
              )}

              <button type="submit" disabled={status === 'sending'} className="btn btn-solid w-full justify-center disabled:opacity-60">
                {status === 'sending' ? r.form.sending : status === 'error' ? r.retry : r.form.submit}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
