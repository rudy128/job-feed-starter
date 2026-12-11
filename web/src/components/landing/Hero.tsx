import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useRef, type ReactNode } from 'react'

import hero1200 from '@/assets/hero/hero-1200.webp'
import hero1800 from '@/assets/hero/hero-1800.webp'
import hero2400 from '@/assets/hero/hero-2400.webp'
import type { Job } from '@/lib/api'
import { timeAgo } from '@/lib/format'

type Props = { search: ReactNode; ready: boolean; latest: Job | undefined; onOpen: (job: Job) => void }

const ease = [0.16, 1, 0.3, 1] as const

const HEADER = 72

export function Hero({ search, ready, latest, onOpen }: Props) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  // 0 at the top of the page, 1 once the hero has scrolled a third of the way out.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const t = useTransform(scrollYProgress, [0, 0.35], [0, 1], { clamp: true })
  // As you scroll, the full-bleed photo tucks under the header and becomes an inset rounded card.
  const clipPath = useTransform(t, (v) => {
    if (reduce) return 'none'
    const side = (typeof window !== 'undefined' && window.innerWidth < 640 ? 12 : 32) * v
    return `inset(${HEADER * v}px ${side}px 0px ${side}px round ${24 * v}px)`
  })
  // The copy drifts down a little, so it scrolls slower than the page.
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60])

  return (
    <section ref={ref} id="hero" className="relative isolate z-10 flex min-h-svh items-end">
      {/* The photo is pre-mirrored so she faces in from the right. On wide
          screens it is enlarged from the left edge, pushing her to the right
          and the laptop past the copy column. */}
      <motion.div aria-hidden style={{ clipPath }} className="absolute inset-0 -z-10 overflow-hidden">
        <img
          src={hero1800}
          srcSet={`${hero1200} 1200w, ${hero1800} 1800w, ${hero2400} 2400w`}
          sizes="125vw"
          fetchPriority="high"
          alt=""
          className="size-full object-cover object-[68%_30%] lg:origin-[0%_20%] lg:scale-[1.15] lg:object-left lg:[@media(min-aspect-ratio:16/9)]:scale-[1.3]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(12_16_20/0.78)_0%,rgb(12_16_20/0.35)_45%,rgb(12_16_20/0.15)_100%)] lg:bg-[linear-gradient(to_right,rgb(12_16_20/0.72)_0%,rgb(12_16_20/0.35)_50%,rgb(12_16_20/0)_75%)]"
        />
      </motion.div>

      <motion.div style={{ y: copyY }} className="w-full px-4 pb-16 pt-32 sm:px-8 lg:px-16 lg:pb-20">
        <div className="max-w-xl text-white lg:max-w-[min(34rem,calc(34vw-5rem))]">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, ease }}
            className="text-balance font-display text-display"
          >
            Your first job starts here.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.7, ease, delay: 0.15 }}
            className="mt-5 max-w-xl text-pretty text-white/85"
          >
            Internships and entry-level roles across India. Every listing takes zero to one year of experience, with reposts removed.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.7, ease, delay: 0.3 }}
            className="relative z-20 mt-8 max-w-xl"
          >
            {search}
          </motion.div>
        </div>
      </motion.div>

      {latest && (
        <motion.button
          type="button"
          onClick={() => onOpen(latest)}
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.7, ease, delay: 0.6 }}
          className="group absolute bottom-10 right-14 hidden w-80 rounded-2xl bg-white/90 p-5 text-left text-foreground shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)] backdrop-blur-md transition-transform hover:-translate-y-1 xl:block"
        >
          <span className="flex items-center justify-between text-muted-foreground">
            Just posted
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <span className="mt-2 block font-semibold">{latest.title}</span>
          <span className="block text-muted-foreground">
            {latest.company} · {latest.city} · {timeAgo(latest.posted_on)}
          </span>
        </motion.button>
      )}
    </section>
  )
}
