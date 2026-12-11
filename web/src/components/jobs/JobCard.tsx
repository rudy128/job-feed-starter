import { motion } from 'motion/react'
import { ChevronRight, MapPin } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { Job } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'

import { CompanyAvatar } from './CompanyAvatar'

type Props = { job: Job; onOpen: (job: Job) => void; isNew?: boolean; index?: number; className?: string }

export function JobCard({ job, onOpen, isNew, index = 0, className }: Props) {
  return (
    <motion.button
      type="button"
      layout="position"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 12) * 0.035, duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onOpen(job)}
      className={cn(
        'group flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-[border-color,box-shadow] sm:p-5',
        'hover:border-foreground/15 hover:shadow-[0_12px_40px_-16px_rgb(0_0_0/0.2)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20',
        className,
      )}
    >
      <CompanyAvatar name={job.company} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-semibold tracking-tight">{job.title}</h3>
          {isNew && (
            <span className="shrink-0 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">New</span>
          )}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground/80">{job.company}</span>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden />
            {job.city}
          </span>
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 sm:hidden">
          <Badge variant="secondary">{job.experience}</Badge>
          <span className="text-xs text-muted-foreground">{timeAgo(job.posted_on)}</span>
        </div>
      </div>
      <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
        <Badge variant="secondary">{job.experience}</Badge>
        <span className="text-xs text-muted-foreground">{timeAgo(job.posted_on)}</span>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-muted-foreground/50 transition group-hover:translate-x-0.5 group-hover:text-foreground"
        aria-hidden
      />
    </motion.button>
  )
}

export function JobCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="size-11 animate-pulse rounded-xl bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
      </div>
      <div className="hidden h-5 w-20 animate-pulse rounded-full bg-muted sm:block" />
    </div>
  )
}
