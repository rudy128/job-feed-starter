import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { BookOpen, Moon, Sun } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = { search?: ReactNode; onHome: () => void; theme: 'light' | 'dark'; onToggleTheme: () => void }

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-brand via-brand-2 to-brand-3 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 19 19 5M9 5h10v10" />
        </svg>
      </span>
      <span className={cn('text-lg', compact && 'hidden sm:inline')}>firstrole</span>
    </span>
  )
}

export function Header({ search, onHome, theme, onToggleTheme }: Props) {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))
  const solid = scrolled || Boolean(search)

  return (
    <motion.header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300',
        solid ? 'border-b bg-background/80 backdrop-blur-xl' : 'border-b border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <button type="button" onClick={onHome} className="shrink-0 rounded-lg" aria-label="firstrole home">
          <Logo compact={Boolean(search)} />
        </button>
        <div className="flex min-w-0 flex-1 justify-center">{search}</div>
        <nav className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex">
            <a href="/docs" target="_blank" rel="noopener">
              <BookOpen className="size-4" /> API
            </a>
          </Button>
          <Button variant="ghost" size="icon" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </nav>
      </div>
    </motion.header>
  )
}
