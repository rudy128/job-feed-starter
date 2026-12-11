import { motion } from 'motion/react'
import { MapPin } from 'lucide-react'

import type { CityCount } from '@/lib/api'

import { revealGroup, revealItem } from '@/lib/motion'

export function CityGrid({ cities, onPick }: { cities: CityCount[]; onPick: (city: string) => void }) {
  const max = Math.max(1, ...cities.map((c) => c.count))
  return (
    <motion.ul {...revealGroup} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {cities.map(({ city, count }) => (
        <motion.li key={city} variants={revealItem}>
          <button
            type="button"
            onClick={() => onPick(city)}
            className="group w-full rounded-2xl border bg-card p-5 text-left transition hover:-translate-y-1 hover:border-foreground/15 hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.25)]"
          >
            <span className="flex items-center gap-2 font-semibold tracking-tight">
              <MapPin className="size-4 text-muted-foreground transition group-hover:text-brand" />
              {city}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{count} roles</span>
            <span className="mt-4 block h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-gradient-to-r from-brand to-brand-2"
                initial={{ width: 0 }}
                whileInView={{ width: `${(count / max) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              />
            </span>
          </button>
        </motion.li>
      ))}
    </motion.ul>
  )
}
