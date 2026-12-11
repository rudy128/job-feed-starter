import { ArrowUpRight, Check, Link2 } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import type { Job } from '@/lib/api'
import { formatDate, hostname, timeAgo } from '@/lib/format'

type Props = {
  job: Job | null
  related: Job[]
  onClose: () => void
  onOpen: (job: Job) => void
}

function experienceLabel(minYears: number | null) {
  if (minYears === null) return 'Not stated'
  if (minYears === 0) return 'No experience needed'
  return `${minYears}+ year${minYears === 1 ? '' : 's'}`
}

export function JobDrawer({ job, related, onClose, onOpen }: Props) {
  // Keep the last job on screen while the drawer slides away.
  const [shown, setShown] = useState<Job | null>(job)
  if (job && job !== shown) setShown(job)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const copied = shown !== null && copiedId === shown.id

  const copyLink = async () => {
    if (!shown) return
    const link = `${location.origin}${location.pathname}?job=${encodeURIComponent(shown.id)}`
    try {
      await navigator.clipboard.writeText(link)
      setCopiedId(shown.id)
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  const more = shown ? related.filter((j) => j.company === shown.company && j.id !== shown.id).slice(0, 3) : []

  return (
    <Drawer open={job !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="bg-background data-[vaul-drawer-direction=bottom]:max-h-[90vh] data-[vaul-drawer-direction=bottom]:rounded-t-3xl">
        {shown && (
          <div className="overflow-y-auto">
            <article key={shown.id} className="mx-auto w-full max-w-2xl px-5 pb-10 pt-6 sm:px-8">
              <p className="text-muted-foreground">
                Posted {timeAgo(shown.posted_on).toLowerCase()} · {formatDate(shown.posted_on, { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              <DrawerTitle className="mt-2 font-display text-title font-normal">{shown.title}</DrawerTitle>
              <DrawerDescription className="mt-1 text-body text-muted-foreground">
                {shown.company} · {shown.city}
              </DrawerDescription>

              <dl className="mt-6 grid grid-cols-2 gap-3">
                {[
                  ['Location', shown.city],
                  ['Experience', experienceLabel(shown.min_years)],
                  ['As posted', shown.experience],
                  ['Job ID', shown.id],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-card p-4">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="tabular mt-1 font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 rounded-lg px-6 sm:flex-1">
                  <a href={shown.url} target="_blank" rel="noopener noreferrer">
                    Apply on {hostname(shown.url)}
                    <ArrowUpRight className="size-4" />
                  </a>
                </Button>
                <Button variant="outline" size="lg" className="h-12 rounded-lg bg-card px-6" onClick={copyLink}>
                  {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
                  {copied ? 'Copied' : 'Copy link'}
                </Button>
              </div>

              {more.length > 0 && (
                <section className="mt-8">
                  <h3 className="font-semibold">More at {shown.company}</h3>
                  <ul className="mt-3 overflow-hidden rounded-2xl bg-card">
                    {more.map((j) => (
                      <li key={j.id} className="border-b border-rule last:border-b-0">
                        <button
                          type="button"
                          onClick={() => onOpen(j)}
                          className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-muted/70"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">{j.title}</span>
                            <span className="text-muted-foreground">{j.city} · {j.experience}</span>
                          </span>
                          <span className="tabular shrink-0 text-muted-foreground">{timeAgo(j.posted_on)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </article>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  )
}
