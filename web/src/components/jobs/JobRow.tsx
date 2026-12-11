import { motion, type Variants } from 'motion/react'

import type { Job } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'

type Props = {
  job: Job
  onOpen: (job: Job) => void
  index?: number
  compact?: boolean
  /** When given, the row follows its parent's scroll reveal instead of animating on mount. */
  variants?: Variants
  className?: string
}

/** A list row in the style of a product table: role and company left, terms right. */
export function JobRow({ job, onOpen, index = 0, compact = false, variants, className }: Props) {
  return (
    <motion.li
      layout="position"
      {...(variants
        ? { variants }
        : {
            initial: { opacity: 0, y: 8 },
            animate: { opacity: 1, y: 0, transition: { delay: Math.min(index, 10) * 0.03, duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
          })}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      className={cn('border-b border-rule last:border-b-0', className)}
    >
      <button
        type="button"
        onClick={() => onOpen(job)}
        className="flex w-full items-center gap-4 rounded-xl px-5 py-4 text-left transition-colors hover:bg-muted/70 focus-visible:bg-muted focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{job.title}</span>
          <span className="block truncate text-muted-foreground">
            {job.company} · {job.city}
          </span>
        </span>
        {!compact && <span className="hidden shrink-0 rounded-full bg-accent px-3 py-1 text-primary sm:inline">{job.experience}</span>}
        <span className="tabular w-16 shrink-0 text-right text-muted-foreground">{timeAgo(job.posted_on)}</span>
      </button>
    </motion.li>
  )
}

export function JobRowSkeleton() {
  return (
    <li className="flex items-center gap-4 border-b border-rule px-5 py-4 last:border-b-0" aria-hidden>
      <span className="flex-1 space-y-2">
        <span className="block h-4 w-1/2 animate-pulse rounded bg-muted" />
        <span className="block h-4 w-1/3 animate-pulse rounded bg-muted" />
      </span>
      <span className="h-7 w-24 animate-pulse rounded-full bg-muted" />
    </li>
  )
}
