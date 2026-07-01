import { useEffect } from 'react'
import { useLanguage } from './context/LanguageContext'
import { initAnalytics } from './lib/analytics'
import CartDrawer from './components/CartDrawer'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Manifesto from './components/Manifesto'
import ProductShowcase from './components/ProductShowcase'
import CraftSection from './components/CraftSection'
import Personalization from './components/Personalization'
import LifestyleGallery from './components/LifestyleGallery'
import Collection from './components/Collection'
import Contact from './components/Contact'
import Footer from './components/Footer'

export default function App() {
  const { switching } = useLanguage()

  useEffect(() => {
    initAnalytics()
  }, [])

  return (
    <div className={`lang-fade ${switching ? 'is-switching' : ''}`}>
      <Navbar />
      <CartDrawer />
      <main>
        <Hero />
        <Manifesto />
        <ProductShowcase />
        <CraftSection />
        <Personalization />
        <LifestyleGallery />
        <Collection />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
