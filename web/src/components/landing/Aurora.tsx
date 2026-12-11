import { motion } from 'motion/react'

/** Soft drifting color blobs over a faint grid. Purely decorative. */
export function Aurora() {
  const blob = 'absolute rounded-full blur-3xl opacity-60 dark:opacity-40'
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      <motion.div
        className={`${blob} -left-24 top-10 size-[28rem] bg-brand/40`}
        animate={{ x: [0, 80, -20, 0], y: [0, 40, 90, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`${blob} right-[-6rem] top-0 size-[26rem] bg-brand-2/35`}
        animate={{ x: [0, -70, 10, 0], y: [0, 60, -10, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`${blob} left-1/3 top-56 size-[22rem] bg-brand-3/30`}
        animate={{ x: [0, 60, -60, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
    </div>
  )
}
