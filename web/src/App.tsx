import { AnimatePresence, LayoutGroup, MotionConfig } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'

import { Footer } from '@/components/Footer'
import { Greeter, shouldGreet } from '@/components/Greeter'
import { Header } from '@/components/Header'
import { JobDrawer } from '@/components/jobs/JobDrawer'
import { Results } from '@/components/jobs/Results'
import { Landing } from '@/components/landing/Landing'
import { SearchBar } from '@/components/SearchBar'
import { useDebounced } from '@/hooks/useDebounced'
import { useCities, useJobs } from '@/hooks/useJobs'
import { useSearchHistory } from '@/hooks/useSearchHistory'
import { useTheme } from '@/hooks/useTheme'
import { fetchJob, type Job } from '@/lib/api'

type View = { results: boolean; q: string; city: string; freshersOnly: boolean; jobId: string | null }

function readUrl(): View {
  const p = new URLSearchParams(location.search)
  return {
    results: p.has('q') || p.has('city') || p.has('all') || p.get('view') === 'jobs',
    q: p.get('q') ?? '',
    city: p.get('city') ?? '',
    freshersOnly: p.get('all') !== '1',
    jobId: p.get('job'),
  }
}

function writeUrl(v: View, push: boolean) {
  const p = new URLSearchParams()
  if (v.results) {
    if (v.q.trim()) p.set('q', v.q.trim())
    if (v.city) p.set('city', v.city)
    if (!v.freshersOnly) p.set('all', '1')
    if (![...p.keys()].length) p.set('view', 'jobs')
  }
  if (v.jobId) p.set('job', v.jobId)
  const url = `${location.pathname}${p.size ? `?${p}` : ''}`
  if (url === `${location.pathname}${location.search}`) return
  if (push) history.pushState(null, '', url)
  else history.replaceState(null, '', url)
}

export default function App() {
  const [initial] = useState(readUrl)
  const [results, setResults] = useState(initial.results)
  const [input, setInput] = useState(initial.q)
  const [city, setCity] = useState(initial.city)
  const [freshersOnly, setFreshersOnly] = useState(initial.freshersOnly)
  const [selected, setSelected] = useState<Job | null>(null)
  const [pendingJobId, setPendingJobId] = useState(initial.jobId)
  // First visit greeter: the hero holds its entrance until the curtain lifts.
  const [greeting, setGreeting] = useState(shouldGreet)
  const [revealed, setRevealed] = useState(!greeting)
  const reveal = useCallback(() => setRevealed(true), [])

  const { theme, toggle } = useTheme()
  const historyApi = useSearchHistory()
  const query = useDebounced(input, 250)

  // Whole fresher feed, for landing stats, role counts and "more at this company".
  const feed = useJobs({})
  const cities = useCities(true)

  // Keep the URL in sync so searches and open jobs can be shared and survive reloads.
  useEffect(() => {
    writeUrl({ results, q: query, city, freshersOnly, jobId: selected?.id ?? pendingJobId }, false)
  }, [results, query, city, freshersOnly, selected, pendingJobId])

  useEffect(() => {
    const onPop = () => {
      const v = readUrl()
      setResults(v.results)
      setInput(v.q)
      setCity(v.city)
      setFreshersOnly(v.freshersOnly)
      if (!v.jobId) setSelected(null)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Open a job from a shared ?job= link: from the feed if it's there, else ask the API.
  const deepLinked = pendingJobId && !feed.loading ? feed.data.find((j) => j.id === pendingJobId) : undefined
  if (deepLinked) {
    setSelected(deepLinked)
    setPendingJobId(null)
  }
  useEffect(() => {
    if (!pendingJobId || feed.loading || feed.data.some((j) => j.id === pendingJobId)) return
    const ctrl = new AbortController()
    fetchJob(pendingJobId, ctrl.signal)
      .then(({ data }) => setSelected(data))
      .catch(() => {})
      .finally(() => setPendingJobId(null))
    return () => ctrl.abort()
  }, [pendingJobId, feed.loading, feed.data])

  const goToResults = useCallback(
    (next: Partial<Pick<View, 'q' | 'city'>>) => {
      const q = next.q ?? input
      const c = next.city ?? city
      if (!results) {
        writeUrl({ results: true, q, city: c, freshersOnly, jobId: null }, true)
        window.scrollTo({ top: 0 })
      }
      setInput(q)
      setCity(c)
      setResults(true)
    },
    [input, city, results, freshersOnly],
  )

  const submit = (term: string) => {
    historyApi.add(term)
    goToResults({ q: term })
  }

  const goHome = () => {
    setResults(false)
    setInput('')
    setCity('')
    setFreshersOnly(true)
    writeUrl({ results: false, q: '', city: '', freshersOnly: true, jobId: null }, true)
    window.scrollTo({ top: 0 })
  }

  const searchBar = (variant: 'hero' | 'header') => (
    <SearchBar
      variant={variant}
      value={input}
      onChange={setInput}
      onSubmit={submit}
      history={historyApi.items}
      onRemoveHistory={historyApi.remove}
    />
  )

  return (
    <MotionConfig reducedMotion="user">
      {greeting && <Greeter onReveal={reveal} onDone={() => setGreeting(false)} />}
      <LayoutGroup>
        <div className="flex min-h-svh flex-col">
          <Header
            search={results ? searchBar('header') : undefined}
            onHome={goHome}
            onBrowse={() => goToResults({ q: '', city: '' })}
            theme={theme}
            onToggleTheme={toggle}
          />
          <div className="flex-1">
            <AnimatePresence mode="wait" initial={false}>
              {results ? (
                <Results
                  key="results"
                  query={query}
                  city={city}
                  onCity={setCity}
                  freshersOnly={freshersOnly}
                  onFreshersOnly={setFreshersOnly}
                  onOpen={setSelected}
                  onReset={() => {
                    setInput('')
                    setCity('')
                    setFreshersOnly(true)
                  }}
                />
              ) : (
                <Landing
                  key="landing"
                  search={searchBar('hero')}
                  ready={revealed}
                  jobs={feed.data}
                  cities={cities.data}
                  onSearch={(q) => goToResults({ q, city: '' })}
                  onCity={(c) => goToResults({ q: '', city: c })}
                  onBrowseAll={() => goToResults({ q: '', city: '' })}
                  onOpen={setSelected}
                />
              )}
            </AnimatePresence>
          </div>
          {results && <Footer />}
        </div>
        <JobDrawer job={selected} related={feed.data} onClose={() => setSelected(null)} onOpen={setSelected} />
      </LayoutGroup>
    </MotionConfig>
  )
}
