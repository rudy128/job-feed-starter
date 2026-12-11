import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'

import { JobCard } from '@/components/jobs/JobCard'
import { Button } from '@/components/ui/button'
import type { CityCount, Job } from '@/lib/api'

import { CityGrid } from './CityGrid'
import { CompanyMarquee } from './CompanyMarquee'
import { Hero } from './Hero'
import { RoleGrid } from './RoleGrid'
import { Section } from './Section'

type Props = {
  search: ReactNode
  jobs: Job[]
  cities: CityCount[]
  isNew: (job: Job) => boolean
  onSearch: (q: string) => void
  onCity: (city: string) => void
  onBrowseAll: () => void
  onOpen: (job: Job) => void
}

export function Landing({ search, jobs, cities, isNew, onSearch, onCity, onBrowseAll, onOpen }: Props) {
  const companies = useMemo(() => {
    const counts = new Map<string, number>()
    for (const j of jobs) counts.set(j.company, (counts.get(j.company) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1])
  }, [jobs])

  const stats = jobs.length ? { jobs: jobs.length, companies: companies.length, cities: cities.length } : null

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
      <Hero search={search} stats={stats} latest={jobs[0]?.posted_on ?? null} onQuickSearch={onSearch} />
      <CompanyMarquee companies={companies} />

      <Section
        eyebrow="Newest first"
        title="Just posted"
        action={
          <Button variant="ghost" onClick={onBrowseAll} className="group">
            See all {jobs.length} roles <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </Button>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          {jobs.slice(0, 6).map((job, i) => (
            <JobCard key={job.id} job={job} index={i} isNew={isNew(job)} onOpen={onOpen} />
          ))}
        </div>
      </Section>

      <Section eyebrow="Browse by role" title="Find your lane">
        <RoleGrid jobs={jobs} onPick={onSearch} />
      </Section>

      <Section eyebrow="Browse by city" title="Work where you want">
        <CityGrid cities={cities} onPick={onCity} />
      </Section>

      <section className="px-4 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-foreground px-6 py-14 text-center text-background sm:px-12"
        >
          <div aria-hidden className="absolute -left-20 -top-20 size-72 rounded-full bg-brand/40 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -right-16 size-72 rounded-full bg-brand-2/40 blur-3xl" />
          <h2 className="relative text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Every role here takes <span className="font-serif font-normal italic">zero to one</span> year of experience.
          </h2>
          <p className="relative mx-auto mt-3 max-w-lg text-background/70">
            We read “0-2 yrs” as zero, merge reposts, and fix city names, so the list stays short and honest.
          </p>
          <Button size="lg" variant="secondary" onClick={onBrowseAll} className="relative mt-7 h-12 rounded-xl px-6">
            Browse all roles <ArrowRight className="size-4" />
          </Button>
        </motion.div>
      </section>
    </motion.main>
  )
}
