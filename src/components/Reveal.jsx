import { motion } from 'framer-motion'

// Shared easing for every entrance on the page, so nothing feels out of step.
export const EASE = [0.22, 1, 0.36, 1]

// Shared scroll-reveal: fades in with a subtle 20px rise, once per session.
export default function Reveal({ children, delay = 0, className = '', as = 'div' }) {
  const Tag = motion[as] ?? motion.div
  return (
    <Tag
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, delay, ease: EASE }}
      className={className}
    >
      {children}
    </Tag>
  )
}

// A thin gold rule that draws itself horizontally when scrolled into view.
export function GoldRule({ className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1, delay, ease: EASE }}
      style={{ transformOrigin: 'left' }}
      className={`h-px bg-gold ${className}`}
    />
  )
}

// Small uppercase editorial label used above section titles.
export function Eyebrow({ children, light = false, className = '' }) {
  return (
    <p
      className={`text-[11px] tracking-[0.35em] uppercase ${
        light ? 'text-taupe' : 'text-steel'
      } ${className}`}
    >
      {children}
    </p>
  )
}
