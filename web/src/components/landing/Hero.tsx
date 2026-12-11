import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

import hero1200 from '@/assets/hero/hero-1200.webp'
import hero1800 from '@/assets/hero/hero-1800.webp'
import hero2400 from '@/assets/hero/hero-2400.webp'
import type { Job } from '@/lib/api'
import { timeAgo } from '@/lib/format'

type Props = { search: ReactNode; latest: Job | undefined; onOpen: (job: Job) => void }

const ease = [0.16, 1, 0.3, 1] as const

export function Hero({ search, latest, onOpen }: Props) {
  return (
    <section id="hero" className="relative isolate flex min-h-svh items-end">
      {/* Mirrored so she sits on the right and the copy has the left side. */}
      <img
        src={hero1800}
        srcSet={`${hero1200} 1200w, ${hero1800} 1800w, ${hero2400} 2400w`}
        sizes="100vw"
        alt="A young woman smiling at her laptop"
        fetchPriority="high"
        className="absolute inset-0 -z-20 size-full -scale-x-100 object-cover object-[35%_30%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(12_16_20/0.78)_0%,rgb(12_16_20/0.35)_45%,rgb(12_16_20/0.15)_100%)] md:bg-[linear-gradient(to_right,rgb(12_16_20/0.72)_0%,rgb(12_16_20/0.35)_50%,rgb(12_16_20/0)_75%)]"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-32 sm:px-8 md:pb-20">
        <div className="max-w-2xl text-white">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="text-balance font-display text-display"
          >
            Your first job starts here.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.15 }}
            className="mt-5 max-w-xl text-pretty text-white/85"
          >
            Internships and entry-level roles across India. Every listing takes zero to one year of experience, with reposts removed.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.3 }}
            className="relative z-20 mt-8 max-w-xl"
          >
            {search}
          </motion.div>
        </div>
      </div>

      {latest && (
        <motion.button
          type="button"
          onClick={() => onOpen(latest)}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.6 }}
          className="group absolute bottom-10 right-8 hidden w-80 rounded-2xl bg-white/90 p-5 text-left text-foreground shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)] backdrop-blur-md transition-transform hover:-translate-y-1 lg:block"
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
