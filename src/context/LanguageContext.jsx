import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { translations } from '../data/translations'

const LanguageContext = createContext(null)

const SEO = {
  es: {
    title: 'Maison Vela | Estuches premium para relojes',
    description:
      'Estuches premium para relojes diseñados con elegancia silenciosa, materiales atemporales y detalles personalizados.',
  },
  en: {
    title: 'Maison Vela | Premium Watch Cases',
    description:
      'Premium watch cases designed with quiet elegance, timeless materials and personalized details.',
  },
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('mv-lang')
    return saved === 'en' || saved === 'es' ? saved : 'es'
  })
  const [switching, setSwitching] = useState(false)

  useEffect(() => {
    localStorage.setItem('mv-lang', lang)
    document.documentElement.lang = lang
    document.title = SEO[lang].title
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', SEO[lang].description)
  }, [lang])

  // Cross-fade the page text without reloading or losing scroll position.
  const switchLang = useCallback((next) => {
    setLang((current) => {
      if (next === current) return current
      setSwitching(true)
      setTimeout(() => {
        setLang(next)
        setTimeout(() => setSwitching(false), 50)
      }, 400)
      return current
    })
  }, [])

  const t = translations[lang]

  return (
    <LanguageContext.Provider value={{ lang, switchLang, t, switching }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
