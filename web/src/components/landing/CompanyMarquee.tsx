import { CompanyAvatar } from '@/components/jobs/CompanyAvatar'

export function CompanyMarquee({ companies }: { companies: [string, number][] }) {
  if (!companies.length) return null
  const row = [...companies, ...companies]
  return (
    <section aria-label="Companies hiring" className="border-y bg-muted/30 py-8">
      <p className="mb-6 text-center text-sm text-muted-foreground">Companies hiring freshers right now</p>
      <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul className="flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused]">
          {row.map(([name, count], i) => (
            <li
              key={`${name}-${i}`}
              aria-hidden={i >= companies.length}
              className="flex items-center gap-3 rounded-2xl border bg-background px-4 py-2.5 shadow-sm"
            >
              <CompanyAvatar name={name} className="size-9 rounded-lg text-xs" />
              <span>
                <span className="block whitespace-nowrap font-medium">{name}</span>
                <span className="text-xs text-muted-foreground">{count} open roles</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
