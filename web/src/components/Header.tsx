import { useMotionValueEvent, useScroll } from 'motion/react'
import { Moon, Sun } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Logo, LogoMark } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
  search?: ReactNode
  onHome: () => void
  onBrowse: () => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

const LINKS = [
  ['Roles', '#roles'],
  ['Cities', '#cities'],
  ['Questions', '#faq'],
] as const

export function Header({ search, onHome, onBrowse, theme, onToggleTheme }: Props) {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24))
  const solid = scrolled || Boolean(search)
  const onPhoto = !solid

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
        solid ? 'border-b border-rule bg-background/95 backdrop-blur-sm' : 'bg-transparent',
      )}
    >
      <div className={cn('mx-auto flex h-18 max-w-7xl items-center gap-6 px-4 sm:px-8', onPhoto ? 'text-white' : 'text-foreground')}>
        <button type="button" onClick={onHome} aria-label="firstrole home" className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">
          {search ? (
            <>
              <LogoMark className="sm:hidden" />
              <Logo className="hidden sm:flex" />
            </>
          ) : (
            <Logo />
          )}
        </button>

        <div className="flex min-w-0 flex-1 justify-center">{search}</div>

        {!search && (
          <nav className="hidden items-center gap-8 md:flex">
            {LINKS.map(([label, href]) => (
              <a key={href} href={href} className={cn('transition-opacity hover:opacity-70', onPhoto && '[text-shadow:0_1px_8px_rgb(0_0_0/0.35)]')}>
                {label}
              </a>
            ))}
          </nav>
        )}
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className={cn(onPhoto && 'text-white hover:bg-white/15 hover:text-white')}
          >
            {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </Button>
          {!search && (
            <Button
              onClick={onBrowse}
              className={cn('hidden h-10 rounded-lg px-4 sm:inline-flex', onPhoto && 'bg-white text-foreground hover:bg-white/90')}
            >
              Browse jobs
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
