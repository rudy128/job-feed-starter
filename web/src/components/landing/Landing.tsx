import { motion } from 'motion/react'
import { ArrowRight, Check, ChevronRight, GraduationCap, Layers, MapPin, X } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { Footer } from '@/components/Footer'
import { JobRow } from '@/components/jobs/JobRow'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { fetchHealth, type CityCount, type Job } from '@/lib/api'
import { card, heading, inView, pop, rise, slide, stagger } from '@/lib/reveal'
import { ROLES } from '@/lib/roles'
import { cn } from '@/lib/utils'

import { CityCards } from './CityCards'
import { CountUp } from './CountUp'
import { Hero } from './Hero'

type Props = {
  search: ReactNode
  ready: boolean
  jobs: Job[]
  cities: CityCount[]
  onSearch: (q: string) => void
  onCity: (city: string) => void
  onBrowseAll: () => void
  onOpen: (job: Job) => void
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <motion.h2 {...inView} variants={heading} className="mx-auto max-w-3xl text-balance text-center font-display text-display text-muted-foreground">
      {children}
    </motion.h2>
  )
}

/** A white card that reveals itself, then its children in order. */
function Card({ className, children, standalone = true }: { className?: string; children: ReactNode; standalone?: boolean }) {
  return (
    <motion.div {...(standalone ? inView : {})} variants={card} className={cn('rounded-3xl bg-card p-6 sm:p-10', className)}>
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

export function Landing({ search, ready, jobs, cities, onSearch, onCity, onBrowseAll, onOpen }: Props) {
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
      <Hero search={search} ready={ready} latest={jobs[0]} onOpen={onOpen} />

      <section className="mx-auto max-w-6xl px-4 pt-28 sm:px-8 sm:pt-36">
        <Heading>Most job boards bury freshers.</Heading>
        <motion.ul {...inView} variants={stagger(0.12)} className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {stats.map(({ icon: Icon, n, label }) => (
            <motion.li key={label} variants={card} className="flex flex-col rounded-3xl bg-card p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <motion.span variants={pop} className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-primary">
                  <Icon className="size-7" />
                </motion.span>
                <CountUp to={n} className="tabular font-display text-display leading-none" />
              </div>
              <motion.p variants={rise} className="mt-4 text-muted-foreground">{label}</motion.p>
            </motion.li>
          ))}
        </motion.ul>

        <motion.div {...inView} variants={stagger(0.12)} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card standalone={false} className="flex flex-col">
            <motion.h3 variants={rise} className="font-display text-title">Only roles you can actually apply to</motion.h3>
            <motion.p variants={rise} className="mt-4 text-muted-foreground">
              Every post is read for the experience it asks for, so senior roles and duplicates stay out of your way.
            </motion.p>
            <motion.ul variants={stagger(0.09)} className="mt-8 grid gap-3">
              {rules.map(({ ok, text }) => (
                <motion.li key={text} variants={slide} className="flex items-start gap-3 rounded-2xl bg-muted/60 p-4">
                  <motion.span
                    variants={pop}
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-full',
                      ok ? 'bg-primary text-primary-foreground' : 'bg-foreground/10 text-muted-foreground',
                    )}
                  >
                    {ok ? <Check className="size-4" /> : <X className="size-4" />}
                  </motion.span>
                  <span>{text}</span>
                </motion.li>
              ))}
            </motion.ul>
          </Card>

          <Card standalone={false} className="flex flex-col">
            <motion.div variants={rise} className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-title">Newest roles, first</h3>
              <button
                type="button"
                onClick={onBrowseAll}
                className="group inline-flex shrink-0 items-center gap-1 text-primary underline-offset-4 hover:underline"
              >
                See all
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.div>
            <motion.p variants={rise} className="mt-4 text-muted-foreground">
              Sorted by posting date, so the freshest openings are always on top. Tap a role to see details and apply.
            </motion.p>
            <motion.ul variants={stagger(0.08)} className="-mx-5 mt-6">
              {jobs.slice(0, 4).map((job) => (
                <JobRow key={job.id} job={job} onOpen={onOpen} compact variants={slide} />
              ))}
            </motion.ul>
          </Card>
        </motion.div>
      </section>

      <section id="roles" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-28 sm:px-8 sm:pt-36">
        <Heading>Find roles that fit your degree.</Heading>
        <Card className="mt-12">
          <motion.h3 variants={rise} className="font-display text-title">Browse by role</motion.h3>
          <motion.p variants={rise} className="mt-4 text-muted-foreground">Pick a field to see every fresher opening in it, newest first.</motion.p>
          <motion.div variants={stagger(0.05)} className="-mx-5 mt-6 grid grid-cols-1 md:grid-cols-2 md:gap-x-6">
            {[roles.slice(0, Math.ceil(roles.length / 2)), roles.slice(Math.ceil(roles.length / 2))].map((column, c) => (
              <motion.ul key={c} variants={stagger(0.07)} className="md:[&>li:last-child]:border-b-0 [&>li:last-child]:border-b-0 max-md:[&:first-child>li:last-child]:border-b">
                {column.map(({ label, q, icon: Icon, blurb, count }) => (
                  <motion.li key={q} variants={rise} className="border-b border-rule last:border-b-0">
                    <button
                      type="button"
                      onClick={() => onSearch(q)}
                      className="group flex w-full items-center gap-4 rounded-xl px-5 py-4 text-left transition-colors hover:bg-muted/70"
                    >
                      <motion.span variants={pop} className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                        <Icon className="size-5" />
                      </motion.span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{label}</span>
                        <span className="block text-muted-foreground sm:truncate">{blurb}</span>
                      </span>
                      <span className="tabular text-muted-foreground">{count}</span>
                      <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
            ))}
          </motion.div>
        </Card>
      </section>

      <section id="cities" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-28 sm:px-8 sm:pt-36">
        <Heading>Open roles in your city.</Heading>
        <div className="mt-12">
          <CityCards cities={cities} onPick={onCity} />
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-28 sm:px-8 sm:py-36">
        <Heading>Questions about firstrole</Heading>
        <Card className="mt-12 py-2 sm:py-4">
          <Accordion type="single" collapsible>
            {FAQ.map(({ q, a }) => (
              <motion.div key={q} variants={rise}>
                <AccordionItem value={q} className="border-rule">
                  <AccordionTrigger className="py-5 text-body hover:no-underline">{q}</AccordionTrigger>
                  <AccordionContent className="pb-5 text-body text-muted-foreground">{a}</AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </Card>
      </section>

      <section className="bg-primary text-primary-foreground">
        <motion.div {...inView} variants={stagger(0.12)} className="mx-auto max-w-7xl px-4 pb-6 pt-24 sm:px-8 sm:pt-28">
          <motion.h2 variants={heading} className="max-w-3xl text-balance font-display text-display">
            Your first role is one search away.
          </motion.h2>
          <motion.p variants={rise} className="mt-5 max-w-xl text-primary-foreground/85">
            Search by role or city, open a job to see the details, and apply on the company’s own site.
          </motion.p>
          <motion.div variants={rise}>
            <Button onClick={onBrowseAll} className="mt-8 h-11 rounded-lg bg-white px-5 text-foreground hover:bg-white/90">
              Browse all roles <ArrowRight className="size-4" />
            </Button>
          </motion.div>
        </motion.div>
        <Footer onDark />
      </section>
    </motion.main>
  )
}
