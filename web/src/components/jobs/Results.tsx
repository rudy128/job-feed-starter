import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, SearchX } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useCities, useJobs } from '@/hooks/useJobs'
import { ApiError, type Job } from '@/lib/api'
import { pluralize } from '@/lib/format'
import { cn } from '@/lib/utils'

import { JobCard, JobCardSkeleton } from './JobCard'

const PAGE = 20

type Props = {
  query: string
  city: string
  onCity: (city: string) => void
  freshersOnly: boolean
  onFreshersOnly: (v: boolean) => void
  isNew: (job: Job) => boolean
  onOpen: (job: Job) => void
  onReset: () => void
}

export function Results({ query, city, onCity, freshersOnly, onFreshersOnly, isNew, onOpen, onReset }: Props) {
  const { data: jobs, total, loading, error } = useJobs({ q: query, city, freshersOnly })
  const { data: cities } = useCities(freshersOnly)
  // Page size resets whenever the filters change.
  const filterKey = `${query}|${city}|${freshersOnly}`
  const [page, setPage] = useState({ key: filterKey, n: PAGE })
  const visible = page.key === filterKey ? page.n : PAGE

  const firstLoad = loading && jobs.length === 0 && !error
  const shown = jobs.slice(0, visible)

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="mx-auto w-full max-w-4xl px-4 pb-24 pt-24"
    >
      <div className="sticky top-16 z-30 -mx-4 bg-background/85 px-4 pb-3 pt-4 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl" aria-live="polite">
            {firstLoad ? 'Searching…' : pluralize(total, 'opening')}
            {query && <span className="text-muted-foreground"> for “{query}”</span>}
            {city && <span className="text-muted-foreground"> in {city}</span>}
          </h1>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <Switch checked={!freshersOnly} onCheckedChange={(v) => onFreshersOnly(!v)} />
            Include experienced roles
          </label>
        </div>
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {[{ city: '', count: null as number | null }, ...cities].map((c) => {
            const active = c.city === city
            return (
              <button
                key={c.city || 'all'}
                type="button"
                onClick={() => onCity(active && c.city ? '' : c.city)}
                className={cn(
                  'relative shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                  active ? 'border-transparent text-primary-foreground' : 'bg-background hover:border-foreground/20',
                )}
              >
                {active && (
                  <motion.span layoutId="city-pill" className="absolute inset-0 -z-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                )}
                <span className="relative">
                  {c.city || 'All cities'}
                  {c.count !== null && <span className={cn('ml-1.5 text-xs', active ? 'opacity-70' : 'text-muted-foreground')}>{c.count}</span>}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <AlertCircle className="mt-0.5 size-4 text-destructive" />
          <div>
            <p className="font-medium">Couldn't load jobs: {error.message}</p>
            {error instanceof ApiError && error.traceId && (
              <p className="mt-1 text-muted-foreground">Trace id: <code>{error.traceId}</code></p>
            )}
          </div>
        </div>
      )}

      <div className={cn('mt-4 space-y-3 transition-opacity', loading && !firstLoad && 'opacity-60')}>
        {firstLoad && Array.from({ length: 6 }, (_, i) => <JobCardSkeleton key={i} />)}
        <AnimatePresence mode="popLayout" initial>
          {shown.map((job, i) => (
            <JobCard key={job.id} job={job} index={i % PAGE} isNew={isNew(job)} onOpen={onOpen} />
          ))}
        </AnimatePresence>
      </div>

      {!loading && !error && jobs.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-16 flex flex-col items-center text-center">
          <div className="grid size-14 place-items-center rounded-2xl bg-muted">
            <SearchX className="size-6 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">No roles match that yet</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try a broader word like “analyst”, pick another city, or include experienced roles.
          </p>
          <Button variant="outline" className="mt-5" onClick={onReset}>Clear filters</Button>
        </motion.div>
      )}

      {visible < jobs.length && (
        <div className="mt-8 flex justify-center">
          <Button variant="outline" size="lg" className="rounded-xl" onClick={() => setPage({ key: filterKey, n: visible + PAGE })}>
            Show more ({jobs.length - visible} left)
          </Button>
        </div>
      )}
    </motion.main>
  )
}
