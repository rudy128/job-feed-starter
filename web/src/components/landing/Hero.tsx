import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

import { formatDate } from '@/lib/format'

import { Aurora } from './Aurora'
import { CountUp } from './CountUp'

const POPULAR = ['Analyst', 'Intern', 'Designer', 'Engineer', 'Product', 'Marketing']
const ease = [0.22, 1, 0.36, 1] as const

type Props = {
  search: ReactNode
  stats: { jobs: number; companies: number; cities: number } | null
  latest: string | null
  onQuickSearch: (term: string) => void
}

function Words({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className={`inline-block ${className ?? ''}`}
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, ease, delay: delay + i * 0.08 }}
          >
            {word}
          </motion.span>
          {' '}
        </span>
      ))}
    </>
  )
}

export function Hero({ search, stats, latest, onQuickSearch }: Props) {
  return (
    <section className="relative isolate px-4 pb-16 pt-28 sm:pb-24 sm:pt-36">
      <Aurora />
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease }}
          className="mb-7 inline-flex items-center gap-2 rounded-full border bg-background/70 px-3.5 py-1.5 text-sm text-muted-foreground shadow-sm backdrop-blur"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          {stats ? `${stats.jobs} fresher roles` : 'Fresher roles'}
          {latest && <span className="hidden sm:inline"> · updated {formatDate(latest)}</span>}
        </motion.div>

        <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl">
          <Words text="Your" />
          <Words text="first job" delay={0.08} className="bg-gradient-to-r from-brand via-brand-2 to-brand-3 bg-clip-text pr-1 font-serif font-normal italic text-transparent" />
          <br className="hidden sm:block" />
          <Words text="starts right here." delay={0.3} />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.55 }}
          className="mt-6 max-w-xl text-pretty text-lg text-muted-foreground sm:text-xl"
        >
          Internships and entry-level roles across India, cleaned up. No reposts, no senior roles sneaking in.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.7 }}
          className="relative z-20 mt-10 flex w-full justify-center"
        >
          {search}
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.9 } } }}
          className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm"
        >
          <span className="mr-1 inline-flex items-center gap-1 text-muted-foreground">
            <Sparkles className="size-3.5" /> Popular:
          </span>
          {POPULAR.map((term) => (
            <motion.button
              key={term}
              type="button"
              variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
              whileHover={{ y: -2 }}
              onClick={() => onQuickSearch(term)}
              className="rounded-full border bg-background/70 px-3 py-1 backdrop-blur transition-colors hover:border-foreground/20 hover:bg-background"
            >
              {term}
            </motion.button>
          ))}
        </motion.div>

        {stats && (
          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="mt-16 grid w-full max-w-lg grid-cols-3 divide-x rounded-2xl border bg-background/60 py-5 backdrop-blur"
          >
            {[
              ['Open roles', stats.jobs],
              ['Companies', stats.companies],
              ['Cities', stats.cities],
            ].map(([label, n]) => (
              <div key={label} className="px-2">
                <dd className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  <CountUp to={n as number} />
                </dd>
                <dt className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</dt>
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  )
}
