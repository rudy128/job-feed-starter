import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'

import type { Job } from '@/lib/api'
import { revealGroup, revealItem } from '@/lib/motion'
import { ROLES } from '@/lib/roles'

export function RoleGrid({ jobs, onPick }: { jobs: Job[]; onPick: (q: string) => void }) {
  return (
    <motion.ul {...revealGroup} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {ROLES.map(({ label, q, icon: Icon, blurb }) => {
        const count = jobs.filter((j) => j.title.toLowerCase().includes(q)).length
        return (
          <motion.li key={label} variants={revealItem}>
            <button
              type="button"
              onClick={() => onPick(q)}
              className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-card p-5 text-left transition hover:-translate-y-1 hover:border-foreground/15 hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.25)]"
            >
              <div className="absolute -right-8 -top-8 size-28 rounded-full bg-brand/10 opacity-0 blur-2xl transition group-hover:opacity-100" />
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-muted text-foreground transition group-hover:bg-brand group-hover:text-white">
                  <Icon className="size-5" />
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
              </div>
              <span className="mt-5 font-semibold tracking-tight">{label}</span>
              <span className="mt-0.5 text-sm text-muted-foreground">{blurb}</span>
              <span className="mt-3 text-sm font-medium text-brand">{count} roles</span>
            </button>
          </motion.li>
        )
      })}
    </motion.ul>
  )
}
