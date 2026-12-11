import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

/** Counts from 0 to `to` the first time it scrolls into view. */
export function CountUp({ to, className }: { to: number | null; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '-80px' })
  const reduce = useReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!seen || to === null || reduce) return
    const controls = animate(0, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setValue(Math.round(v)) })
    return () => controls.stop()
  }, [seen, to, reduce])

  return (
    <span ref={ref} className={className}>
      {to === null ? '…' : reduce ? to : value}
    </span>
  )
}
