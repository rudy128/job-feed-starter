import { motion } from 'motion/react'
import { ArrowRight, Check, ChevronRight, GraduationCap, Layers, MapPin, X } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { Footer } from '@/components/Footer'
import { JobRow } from '@/components/jobs/JobRow'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { fetchHealth, type CityCount, type Job } from '@/lib/api'
import { ROLES } from '@/lib/roles'
import { cn } from '@/lib/utils'

import { Hero } from './Hero'

type Props = {
  search: ReactNode
  jobs: Job[]
  cities: CityCount[]
  onSearch: (q: string) => void
  onCity: (city: string) => void
  onBrowseAll: () => void
  onOpen: (job: Job) => void
}

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
} as const

function Heading({ children }: { children: ReactNode }) {
  return (
    <motion.h2 {...reveal} className="mx-auto max-w-3xl text-balance text-center font-display text-display text-muted-foreground">
      {children}
    </motion.h2>
  )
}

function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <motion.div {...reveal} className={cn('rounded-3xl bg-card p-6 sm:p-10', className)}>
      {children}
    </motion.div>
  )
}

const FAQ = [
  {
    q: 'What counts as a fresher role?',
    a: 'Any post that accepts zero or one year of experience. Ranges are judged by their lowest number, so "0-2 yrs" and "1-3 years" both count. Posts asking for 2+ years are left out unless you turn on experienced roles.',
  },
  {
    q: 'How are reposts removed?',
    a: 'The same job often appears twice with different capitalisation or a tracking link. We compare company, title, city and the link with tracking parameters stripped, and keep one copy.',
  },
  {
    q: 'Why does a city look different from the post?',
    a: 'City names are unified, so "bangalore" becomes Bengaluru, Gurgaon becomes Gurugram and Navi Mumbai is grouped with Mumbai. Searching any spelling finds the same jobs.',
  },
  {
    q: 'Where does Apply take me?',
    a: 'Straight to the original post on the company’s site, in a new tab. firstrole does not collect applications.',
  },
  {
    q: 'Does firstrole remember my searches?',
    a: 'Your recent searches are saved in this browser only, so they show up as suggestions while you type. You can remove any of them from the list.',
  },
]

export function Landing({ search, jobs, cities, onSearch, onCity, onBrowseAll, onOpen }: Props) {
  const [unique, setUnique] = useState<number | null>(null)
  useEffect(() => {
    const ctrl = new AbortController()
    fetchHealth(ctrl.signal)
      .then(({ data }) => setUnique(data.jobs_loaded))
      .catch(() => {})
    return () => ctrl.abort()
  }, [])

  const roles = useMemo(
    () => ROLES.map((r) => ({ ...r, count: jobs.filter((j) => j.title.toLowerCase().includes(r.q)).length })),
    [jobs],
  )
  const stats = [
    { icon: GraduationCap, n: jobs.length || null, label: 'fresher roles that accept zero to one year of experience' },
    { icon: Layers, n: unique, label: 'unique posts left after merging reposts' },
    { icon: MapPin, n: cities.length || null, label: 'locations across India, including remote' },
  ]
  const rules = [
    { ok: true, text: '“0-2 yrs” and “1-3 years” count, judged by the lowest number' },
    { ok: false, text: '“2+ years” and senior roles are left out' },
    { ok: true, text: 'Reposts with a new tracking link are merged into one' },
    { ok: true, text: 'City spellings are unified, so Bangalore is Bengaluru' },
  ]

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
      <Hero search={search} latest={jobs[0]} onOpen={onOpen} />

      <section className="mx-auto max-w-6xl px-4 pt-28 sm:px-8 sm:pt-36">
        <Heading>Most job boards bury freshers.</Heading>
        <motion.ul {...reveal} className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {stats.map(({ icon: Icon, n, label }) => (
            <li key={label} className="flex flex-col rounded-3xl bg-card p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-primary">
                  <Icon className="size-7" />
                </span>
                <p className="tabular font-display text-display leading-none">{n ?? '…'}</p>
              </div>
              <p className="mt-4 text-muted-foreground">{label}</p>
            </li>
          ))}
        </motion.ul>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="flex flex-col">
            <h3 className="font-display text-title">Only roles you can actually apply to</h3>
            <p className="mt-4 text-muted-foreground">
              Every post is read for the experience it asks for, so senior roles and duplicates stay out of your way.
            </p>
            <ul className="mt-8 grid gap-3">
              {rules.map(({ ok, text }) => (
                <li key={text} className="flex items-start gap-3 rounded-2xl bg-muted/60 p-4">
                  <span
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-full',
                      ok ? 'bg-primary text-primary-foreground' : 'bg-foreground/10 text-muted-foreground',
                    )}
                  >
                    {ok ? <Check className="size-4" /> : <X className="size-4" />}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-title">Newest roles, first</h3>
              <button
                type="button"
                onClick={onBrowseAll}
                className="group inline-flex shrink-0 items-center gap-1 text-primary underline-offset-4 hover:underline"
              >
                See all
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
            <p className="mt-4 text-muted-foreground">
              Sorted by posting date, so the freshest openings are always on top. Tap a role to see details and apply.
            </p>
            <ul className="-mx-5 mt-6">
              {jobs.slice(0, 4).map((job, i) => (
                <JobRow key={job.id} job={job} index={i} onOpen={onOpen} compact />
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section id="roles" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-28 sm:px-8 sm:pt-36">
        <Heading>Find roles that fit your degree.</Heading>
        <Card className="mt-12">
          <h3 className="font-display text-title">Browse by role</h3>
          <p className="mt-4 text-muted-foreground">Pick a field to see every fresher opening in it, newest first.</p>
          <div className="-mx-5 mt-6 grid grid-cols-1 md:grid-cols-2 md:gap-x-6">
            {[roles.slice(0, Math.ceil(roles.length / 2)), roles.slice(Math.ceil(roles.length / 2))].map((column, c) => (
              <ul key={c} className="md:[&>li:last-child]:border-b-0 [&>li:last-child]:border-b-0 max-md:[&:first-child>li:last-child]:border-b">
                {column.map(({ label, q, icon: Icon, blurb, count }) => (
                  <li key={q} className="border-b border-rule last:border-b-0">
                    <button
                      type="button"
                      onClick={() => onSearch(q)}
                      className="group flex w-full items-center gap-4 rounded-xl px-5 py-4 text-left transition-colors hover:bg-muted/70"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{label}</span>
                        <span className="block text-muted-foreground sm:truncate">{blurb}</span>
                      </span>
                      <span className="tabular text-muted-foreground">{count}</span>
                      <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </Card>
      </section>

      <section id="cities" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-28 sm:px-8 sm:pt-36">
        <Heading>Work where you want to live.</Heading>
        <motion.ul {...reveal} className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {cities.map(({ city, count }, i) => (
            <li key={city}>
              <button
                type="button"
                onClick={() => onCity(city)}
                className={cn(
                  'flex h-full w-full flex-col items-start rounded-3xl p-6 text-left transition-transform hover:-translate-y-1',
                  i === 0 ? 'bg-primary text-primary-foreground' : 'bg-card',
                )}
              >
                <span className={cn(i === 0 ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{city}</span>
                <span className="tabular mt-6 font-display text-display">{count}</span>
                <span className={cn('mt-1', i === 0 ? 'text-primary-foreground/80' : 'text-muted-foreground')}>open roles</span>
              </button>
            </li>
          ))}
        </motion.ul>
      </section>

      <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-28 sm:px-8 sm:py-36">
        <Heading>Questions about firstrole</Heading>
        <Card className="mt-12 py-2 sm:py-4">
          <Accordion type="single" collapsible>
            {FAQ.map(({ q, a }) => (
              <AccordionItem key={q} value={q} className="border-rule">
                <AccordionTrigger className="py-5 text-body hover:no-underline">{q}</AccordionTrigger>
                <AccordionContent className="pb-5 text-body text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-24 sm:px-8 sm:pt-28">
          <motion.h2 {...reveal} className="max-w-3xl text-balance font-display text-display">
            Your first role is one search away.
          </motion.h2>
          <p className="mt-5 max-w-xl text-primary-foreground/85">
            Search by role or city, open a job to see the details, and apply on the company’s own site.
          </p>
          <Button onClick={onBrowseAll} className="mt-8 h-11 rounded-lg bg-white px-5 text-foreground hover:bg-white/90">
            Browse all roles <ArrowRight className="size-4" />
          </Button>
        </div>
        <Footer onDark />
      </section>
    </motion.main>
  )
}
