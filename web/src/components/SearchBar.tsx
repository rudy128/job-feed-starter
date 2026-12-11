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
      className={cn('relative w-full', hero ? 'max-w-2xl' : 'max-w-xl')}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submit(value)
        }}
        className={cn(
          'group relative flex items-center gap-2 border bg-background/90 backdrop-blur-xl transition-shadow',
          'focus-within:border-foreground/20 focus-within:ring-4 focus-within:ring-brand/15',
          hero
            ? 'rounded-2xl p-2 pl-5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.25)]'
            : 'rounded-xl p-1 pl-3.5 shadow-sm',
          showList && 'rounded-b-none',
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
          placeholder={hero ? 'Try "analyst" or "intern"' : 'Search roles'}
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
            hero ? 'h-12 text-lg' : 'h-9 text-sm',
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
        <Button type="submit" size={hero ? 'lg' : 'sm'} className={cn(hero ? 'h-12 rounded-xl px-6' : 'rounded-lg')}>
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
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute inset-x-0 top-full z-50 overflow-hidden border border-t-0 bg-popover py-1.5 shadow-xl',
              hero ? 'rounded-b-2xl' : 'rounded-b-xl',
            )}
          >
            <li className="px-4 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Recent searches
            </li>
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
                  hero ? 'py-2.5 text-base' : 'py-2 text-sm',
                  i === active && 'bg-muted',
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
