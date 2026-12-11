import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { LogoMark } from '@/components/Logo'

const GREETING = 'Hello, fresher.'
const KEY = 'firstrole:greeted'

/** Show the greeter once per browser session, only on a plain landing visit. */
export function shouldGreet() {
  try {
    if (sessionStorage.getItem(KEY)) return false
  } catch {
    /* storage blocked: greet anyway */
  }
  if (location.search) return false // shared search or job links go straight to content
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

type Props = { onReveal: () => void; onDone: () => void }

/**
 * Full-screen curtain that types a greeting, then slides up to reveal the page.
 * Any click or key skips it.
 */
export function Greeter({ onReveal, onDone }: Props) {
  const [typed, setTyped] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const finished = typed >= GREETING.length

  useEffect(() => {
    if (leaving) return
    if (!finished) {
      const t = setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 350 : 60)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setLeaving(true), 900)
    return () => clearTimeout(t)
  }, [typed, finished, leaving])

  useEffect(() => {
    if (!leaving) return
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* ignore */
    }
    onReveal()
  }, [leaving, onReveal])

  useEffect(() => {
    const skip = () => setLeaving(true)
    window.addEventListener('keydown', skip)
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', skip)
      root.style.overflow = previous
    }
  }, [])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {!leaving && (
        <motion.div
          key="greeter"
          role="status"
          aria-label={GREETING}
          onClick={() => setLeaving(true)}
          exit={{ y: '-100%', borderBottomLeftRadius: '40%', borderBottomRightRadius: '40%' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-primary px-6 text-primary-foreground"
        >
          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <LogoMark className="size-10" />
          </motion.span>
          <p aria-hidden className="mt-8 text-center font-display text-display">
            {GREETING.slice(0, typed)}
            <span className="ml-1 inline-block h-[0.8em] w-[3px] translate-y-[0.08em] animate-caret bg-current" />
          </p>
          <motion.p
            aria-hidden
            initial={{ opacity: 0, y: 8 }}
            animate={finished ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="mt-4 text-primary-foreground/75"
          >
            Let’s find your first role.
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
