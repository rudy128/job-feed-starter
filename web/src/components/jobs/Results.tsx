import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useCities, useJobs } from '@/hooks/useJobs'
import { ApiError, type Job } from '@/lib/api'
import { pluralize } from '@/lib/format'
import { cn } from '@/lib/utils'

import { JobRow, JobRowSkeleton } from './JobRow'

const PAGE = 20

type Props = {
  query: string
  city: string
  onCity: (city: string) => void
  freshersOnly: boolean
  onFreshersOnly: (v: boolean) => void
  onOpen: (job: Job) => void
  onReset: () => void
}

export function Results({ query, city, onCity, freshersOnly, onFreshersOnly, onOpen, onReset }: Props) {
  const { data: jobs, total, loading, error } = useJobs({ q: query, city, freshersOnly })
  const { data: cities } = useCities(freshersOnly)
  // Page size resets whenever the filters change.
  const filterKey = `${query}|${city}|${freshersOnly}`
  const [page, setPage] = useState({ key: filterKey, n: PAGE })
  const visible = page.key === filterKey ? page.n : PAGE

  const firstLoad = loading && jobs.length === 0 && !error
  const tabs = [{ city: '', count: null as number | null }, ...cities]

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto w-full max-w-5xl px-4 pb-24 pt-24 sm:px-8">
      <div className="sticky top-18 z-30 -mx-4 bg-background px-4 pt-6 sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <h1 className="font-display text-title" aria-live="polite">
            {firstLoad ? 'Searching' : <span className="tabular">{pluralize(total, 'opening')}</span>}
            {query && <span className="text-muted-foreground"> for “{query}”</span>}
            {city && <span className="text-muted-foreground"> in {city}</span>}
          </h1>
          <label className="flex cursor-pointer items-center gap-3 text-muted-foreground">
            <Switch checked={!freshersOnly} onCheckedChange={(v) => onFreshersOnly(!v)} />
            Include experienced roles
          </label>
        </div>
        <nav aria-label="Filter by city" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:-mx-8 sm:px-8">
          {tabs.map((c) => {
            const active = c.city === city
            return (
              <button
                key={c.city || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => onCity(active && c.city ? '' : c.city)}
                className={cn(
                  'relative isolate shrink-0 rounded-full px-4 py-2 transition-colors',
                  active ? 'text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground',
                )}
              >
                {active && <motion.span layoutId="city-pill" className="absolute inset-0 -z-10 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                {c.city || 'All cities'}
                {c.count !== null && <span className={cn('tabular ml-1.5', active ? 'text-primary-foreground/75' : 'text-muted-foreground')}>{c.count}</span>}
              </button>
            )
          })}
        </nav>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-destructive/40 bg-card p-5">
          <p className="font-semibold">Couldn't load jobs: {error.message}</p>
          {error instanceof ApiError && error.traceId && (
            <p className="mt-1 text-muted-foreground">Trace id: <code>{error.traceId}</code></p>
          )}
        </div>
      )}

      <ul className={cn('overflow-hidden rounded-3xl bg-card transition-opacity empty:hidden', loading && !firstLoad && 'opacity-50')}>
        {firstLoad && Array.from({ length: 8 }, (_, i) => <JobRowSkeleton key={i} />)}
        <AnimatePresence mode="popLayout" initial>
          {jobs.slice(0, visible).map((job, i) => (
            <JobRow key={job.id} job={job} index={i % PAGE} onOpen={onOpen} />
          ))}
        </AnimatePresence>
      </ul>

      {!loading && !error && jobs.length === 0 && (
        <div className="mt-6 rounded-3xl bg-card p-10">
          <h2 className="font-display text-title">No roles match that yet</h2>
          <p className="mt-2 text-muted-foreground">Try a broader word like “analyst”, pick another city, or include experienced roles.</p>
          <Button className="mt-6 h-11 rounded-lg px-5" onClick={onReset}>Clear filters</Button>
        </div>
      )}

      {visible < jobs.length && (
        <Button variant="outline" className="mt-8 h-11 rounded-lg bg-card px-5" onClick={() => setPage({ key: filterKey, n: visible + PAGE })}>
          Show more <span className="tabular text-muted-foreground">({jobs.length - visible} left)</span>
        </Button>
      )}
    </motion.main>
  )
}
