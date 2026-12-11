import { companyHue, initials } from '@/lib/format'
import { cn } from '@/lib/utils'

export function CompanyAvatar({ name, className }: { name: string; className?: string }) {
  const hue = companyHue(name)
  return (
    <div
      aria-hidden
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-xl text-sm font-semibold text-white shadow-inner ring-1 ring-black/5',
        className,
      )}
      style={{
        background: `linear-gradient(135deg, oklch(0.68 0.16 ${hue}), oklch(0.52 0.19 ${(hue + 40) % 360}))`,
      }}
    >
      {initials(name)}
    </div>
  )
}
