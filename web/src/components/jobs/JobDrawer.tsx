import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, GraduationCap, Hash, Link2, MapPin } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import { Separator } from '@/components/ui/separator'
import type { Job } from '@/lib/api'
import { formatDate, hostname, timeAgo } from '@/lib/format'

import { CompanyAvatar } from './CompanyAvatar'

type Props = {
  job: Job | null
  related: Job[]
  onClose: () => void
  onOpen: (job: Job) => void
}

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-muted/30 p-3.5">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 truncate font-medium">{children}</dd>
      </div>
    </div>
  )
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
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[90vh]">
        {shown && (
          <div className="overflow-y-auto">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={shown.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mx-auto w-full max-w-2xl px-5 pb-8 pt-5 sm:px-8"
              >
                <div className="flex items-start gap-4">
                  <CompanyAvatar name={shown.company} className="size-14 rounded-2xl text-base" />
                  <div className="min-w-0 flex-1">
                    <DrawerTitle className="text-xl font-semibold tracking-tight sm:text-2xl">{shown.title}</DrawerTitle>
                    <DrawerDescription className="mt-1 text-base">
                      {shown.company} · {shown.city}
                    </DrawerDescription>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <Badge variant="secondary">{shown.experience}</Badge>
                      <Badge variant="outline">Posted {timeAgo(shown.posted_on).toLowerCase()}</Badge>
                    </div>
                  </div>
                </div>

                <dl className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Fact icon={<MapPin className="size-4" />} label="Location">{shown.city}</Fact>
                  <Fact icon={<GraduationCap className="size-4" />} label="Experience">{experienceLabel(shown.min_years)}</Fact>
                  <Fact icon={<CalendarDays className="size-4" />} label="Posted on">
                    {formatDate(shown.posted_on, { day: 'numeric', month: 'long', year: 'numeric' })}
                  </Fact>
                  <Fact icon={<Hash className="size-4" />} label="Job ID">{shown.id}</Fact>
                </dl>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Button asChild size="lg" className="h-12 rounded-xl text-base sm:flex-1">
                    <a href={shown.url} target="_blank" rel="noopener noreferrer">
                      Apply on {hostname(shown.url)}
                      <ArrowUpRight className="size-4" />
                    </a>
                  </Button>
                  <Button variant="outline" size="lg" className="h-12 rounded-xl" onClick={copyLink}>
                    {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
                    {copied ? 'Copied' : 'Copy link'}
                  </Button>
                </div>
                <p className="mt-2 text-center text-xs text-muted-foreground sm:text-left">
                  Opens the original post in a new tab.
                </p>

                {more.length > 0 && (
                  <>
                    <Separator className="my-6" />
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <BriefcaseBusiness className="size-4" />
                      More at {shown.company}
                    </h4>
                    <ul className="space-y-1.5">
                      {more.map((j) => (
                        <li key={j.id}>
                          <button
                            type="button"
                            onClick={() => onOpen(j)}
                            className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-muted"
                          >
                            <span className="min-w-0">
                              <span className="block truncate font-medium">{j.title}</span>
                              <span className="text-xs text-muted-foreground">
                                {j.city} · {j.experience}
                              </span>
                            </span>
                            <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(j.posted_on)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  )
}
