import { cn } from '@/lib/utils'

/** A plain paper-doll figure in the current text colour. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn('size-6', className)}>
      <circle cx="12" cy="4.25" r="2.75" />
      <path d="M8.25 8.5h7.5a2 2 0 0 1 2 2v4.75a1.1 1.1 0 0 1-2.2 0V11.6h-.3v9.15a1.35 1.35 0 0 1-2.7 0V16h-1.1v4.75a1.35 1.35 0 0 1-2.7 0V11.6h-.3v3.65a1.1 1.1 0 0 1-2.2 0V10.5a2 2 0 0 1 2-2Z" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <LogoMark />
      <span className="font-display text-title">firstrole</span>
    </span>
  )
}
