import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Clock, Search, X } from 'lucide-react'
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { Button } from '@/components/ui/button'
import { matchHistory } from '@/hooks/useSearchHistory'
import { cn } from '@/lib/utils'

type Props = {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  history: string[]
  onRemoveHistory: (term: string) => void
  variant: 'hero' | 'header'
  autoFocus?: boolean
}

/** Typed part stays regular, the completion is bold, like Google's suggestions. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  const at = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1
  if (at < 0) return <span className="font-medium">{text}</span>
  return (
    <span>
      <span className="font-semibold">{text.slice(0, at)}</span>
      <span className="font-normal text-muted-foreground">{text.slice(at, at + q.length)}</span>
      <span className="font-semibold">{text.slice(at + q.length)}</span>
    </span>
  )
}

export function SearchBar({ value, onChange, onSubmit, history, onRemoveHistory, variant, autoFocus }: Props) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const hero = variant === 'hero'

  const suggestions = useMemo(() => matchHistory(history, value), [history, value])
  const showList = open && suggestions.length > 0

  const submit = (term: string) => {
    onSubmit(term)
    setOpen(false)
    setActive(-1)
    if (!hero) inputRef.current?.blur()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && suggestions.length) {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp' && suggestions.length) {
      e.preventDefault()
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const pick = showList && active >= 0 ? suggestions[active] : value
      if (pick !== value) onChange(pick)
      submit(pick)
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <motion.div
      layoutId="search-bar"
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className={cn('relative w-full', hero ? 'max-w-none' : 'max-w-xl')}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submit(value)
        }}
        className={cn(
          'group relative flex items-center gap-2 border border-input bg-card text-foreground transition-shadow',
          'focus-within:border-ink focus-within:ring-4 focus-within:ring-ink/15',
          hero ? 'rounded-xl border-transparent p-1.5 pl-4 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.45)]' : 'rounded-lg p-1 pl-3',
          // The hero bar sits low on the screen, so its suggestions open upward.
          showList && (hero ? 'rounded-t-none' : 'rounded-b-none'),
        )}
      >
        <Search className={cn('shrink-0 text-muted-foreground', hero ? 'size-5' : 'size-4')} aria-hidden />
        <input
          ref={inputRef}
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => {
            onChange(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          placeholder={hero ? 'Try "analyst"' : 'Search roles'}
          aria-label="Search roles"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          className={cn(
            'min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/70',
            hero ? 'h-11' : 'h-9',
          )}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('')
              inputRef.current?.focus()
            }}
            className="rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="size-4" />
          </button>
        )}
        <Button type="submit" size={hero ? 'lg' : 'sm'} className={cn(hero ? 'h-11 rounded-lg px-5' : 'h-9 rounded-md px-3')}>
          <span className={cn(!hero && 'sr-only sm:not-sr-only')}>Search</span>
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <AnimatePresence>
        {showList && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label="Recent searches"
            initial={{ opacity: 0, y: hero ? 6 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: hero ? 6 : -6 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute inset-x-0 z-50 overflow-hidden border border-input bg-popover py-1 text-popover-foreground shadow-[0_20px_40px_-16px_rgb(0_0_0/0.35)]',
              hero ? 'bottom-full rounded-t-xl border-b-0 border-transparent' : 'top-full rounded-b-lg border-t-0',
            )}
          >
            <li className="px-4 pb-1 pt-2 text-muted-foreground">Recent searches</li>
            {suggestions.map((term, i) => (
              <li
                key={term}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => {
                  onChange(term)
                  submit(term)
                }}
                className={cn(
                  'group/item flex cursor-pointer items-center gap-3 px-4 text-left',
                  'py-2.5',
                  i === active && 'bg-accent',
                )}
              >
                <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="flex-1 truncate">
                  <Highlight text={term} query={value} />
                </span>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemoveHistory(term)
                  }}
                  className="rounded-full p-1 text-muted-foreground transition hover:bg-background hover:text-foreground focus-visible:opacity-100 sm:opacity-0 sm:group-hover/item:opacity-100"
                  aria-label={`Remove "${term}" from recent searches`}
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
