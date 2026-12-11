import type { Variants } from 'motion/react'

/**
 * Scroll reveals shared by the landing sections. A parent starts at "hidden"
 * and switches to "show" when it scrolls into view; children with these
 * variants follow it, one after another.
 */
const ease = [0.16, 1, 0.3, 1] as const

export const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-80px' } } as const

export const stagger = (each = 0.07, delay = 0.05): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren: delay } },
})

/** Section headings: rise out of a soft blur. */
export const heading: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease } },
}

/** Cards: lift and settle, then hand off to their own children. */
export const card: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease, staggerChildren: 0.07, delayChildren: 0.15 } },
}

/** Text and rows inside a card. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
}

/** List items that slide in from the left. */
export const slide: Variants = {
  hidden: { opacity: 0, x: -18 },
  show: { opacity: 1, x: 0, transition: { duration: 0.45, ease } },
}

/** Icons and badges that pop in. */
export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.4 },
  show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 20 } },
}
