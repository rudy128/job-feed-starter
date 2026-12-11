import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useMemo } from 'react'

import type { CityCount } from '@/lib/api'
import { cn } from '@/lib/utils'

import { CountUp } from './CountUp'
import { hasMonument, Monument } from './Monuments'

/** Small deterministic random so each city keeps the same skyline on every render. */
function seeded(text: string) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

type Building = { x: number; w: number; h: number; windows: { x: number; y: number; delay: number; lit: boolean }[] }

function makeSkyline(city: string, height: number): Building[] {
  const rand = seeded(city)
  const buildings: Building[] = []
  let x = 6
  while (x < 196) {
    const w = 20 + Math.floor(rand() * 16)
    const h = Math.round(height * (0.35 + rand() * 0.6))
    const windows = []
    for (let wy = height - h + 10; wy < height - 12; wy += 13) {
      for (let wx = x + 5; wx < x + w - 7; wx += 9) {
        windows.push({ x: wx, y: wy, delay: Math.round(rand() * 6000), lit: rand() > 0.55 })
      }
    }
    buildings.push({ x, w, h, windows })
    x += w + 3
  }
  return buildings
}

function Skyline({ city, featured }: { city: string; featured: boolean }) {
  const H = featured ? 150 : 120
  const buildings = useMemo(() => makeSkyline(city, H), [city, H])
  return (
    <svg viewBox={`0 0 200 ${H}`} preserveAspectRatio="xMaxYMax meet" aria-hidden className="h-full w-full">
      {buildings.map((b, i) => (
        <motion.g
          key={i}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ delay: 0.1 + i * 0.07, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ originY: 1 }}
        >
          <rect x={b.x} y={H - b.h} width={b.w} height={b.h} rx={2} className="fill-current opacity-[0.14]" />
          {b.windows.map((w, j) => (
            <rect
              key={j}
              x={w.x}
              y={w.y}
              width={4}
              height={6}
              rx={0.5}
              className={cn('fill-current', w.lit ? 'animate-twinkle' : 'opacity-[0.18]')}
              style={w.lit ? { animationDelay: `${w.delay}ms` } : undefined}
            />
          ))}
        </motion.g>
      ))}
    </svg>
  )
}

export function CityCards({ cities, onPick }: { cities: CityCount[]; onPick: (city: string) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2">
      {cities.map(({ city, count }, i) => {
        const featured = i === 0
        return (
          <motion.li
            key={city}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={cn(featured && 'col-span-2 md:col-span-1 md:row-span-2')}
          >
            <button
              type="button"
              onClick={() => onPick(city)}
              className={cn(
                'group relative isolate flex h-full min-h-44 w-full flex-col overflow-hidden rounded-3xl p-6 text-left transition-transform duration-300 hover:-translate-y-1',
                featured ? 'bg-primary text-primary-foreground md:min-h-[24rem]' : 'bg-card',
              )}
            >
              <span
                className={cn(
                  'absolute bottom-0 right-0 -z-10',
                  featured ? 'h-[62%] w-full text-primary-foreground' : 'h-[86%] w-[64%] text-primary',
                )}
              >
                {hasMonument(city) ? <Monument city={city} /> : <Skyline city={city} featured={featured} />}
              </span>
              <CountUp to={count} className="tabular font-display text-display leading-none" />
              <span className={cn('mt-2 font-semibold', featured ? 'text-primary-foreground' : 'text-foreground')}>{city}</span>
              <ArrowUpRight
                className={cn(
                  'mt-auto size-5 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100',
                  featured ? 'text-primary-foreground' : 'text-primary',
                )}
              />
            </button>
          </motion.li>
        )
      })}
    </ul>
  )
}
