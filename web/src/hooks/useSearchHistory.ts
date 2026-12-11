import { useCallback, useEffect, useState } from 'react'

const KEY = 'firstrole:recent-searches'
const MAX = 10

function read(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string').slice(0, MAX) : []
  } catch {
    return []
  }
}

function write(items: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    /* private mode or storage full: history just won't persist */
  }
}

/** Past searches, newest first, kept in this browser only. */
export function useSearchHistory() {
  const [items, setItems] = useState<string[]>(read)

  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === KEY && setItems(read())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((fn: (prev: string[]) => string[]) => {
    setItems((prev) => {
      const next = fn(prev)
      write(next)
      return next
    })
  }, [])

  const add = useCallback(
    (term: string) => {
      const t = term.trim().replace(/\s+/g, ' ')
      if (t.length < 2) return
      update((prev) => [t, ...prev.filter((p) => p.toLowerCase() !== t.toLowerCase())].slice(0, MAX))
    },
    [update],
  )

  const remove = useCallback(
    (term: string) => update((prev) => prev.filter((p) => p !== term)),
    [update],
  )

  return { items, add, remove }
}

/** Google-style: prefix matches first, then other matches. Empty query shows the most recent. */
export function matchHistory(items: string[], query: string, limit = 6) {
  const q = query.trim().toLowerCase()
  if (!q) return items.slice(0, limit)
  const others = items.filter((i) => i.toLowerCase() !== q)
  const prefix = others.filter((i) => i.toLowerCase().startsWith(q))
  const inner = others.filter((i) => !i.toLowerCase().startsWith(q) && i.toLowerCase().includes(q))
  return [...prefix, ...inner].slice(0, limit)
}
