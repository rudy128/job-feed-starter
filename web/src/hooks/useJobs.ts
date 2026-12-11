import { useEffect, useState } from 'react'

import { fetchCities, fetchJobs, type CityCount, type Job, type JobFilters } from '@/lib/api'

type Result<T> = { key: string; data: T; total: number; error: Error | null }

/**
 * Jobs for the given filters. Previous results stay visible while the next
 * request runs; `loading` is true until the response for these filters lands.
 */
export function useJobs({ q, city, freshersOnly }: JobFilters) {
  const key = JSON.stringify([q ?? '', city ?? '', freshersOnly ?? true])
  const [result, setResult] = useState<Result<Job[]>>({ key: '', data: [], total: 0, error: null })

  useEffect(() => {
    const ctrl = new AbortController()
    fetchJobs({ q, city, freshersOnly }, ctrl.signal)
      .then(({ data, total }) => setResult({ key, data, total: total ?? data.length, error: null }))
      .catch((error: Error) => {
        if (error.name !== 'AbortError') setResult((r) => ({ ...r, key, error }))
      })
    return () => ctrl.abort()
  }, [key, q, city, freshersOnly])

  return { data: result.data, total: result.total, error: result.error, loading: result.key !== key }
}

export function useCities(freshersOnly = true) {
  const [result, setResult] = useState<Result<CityCount[]>>({ key: '', data: [], total: 0, error: null })
  const key = String(freshersOnly)

  useEffect(() => {
    const ctrl = new AbortController()
    fetchCities(freshersOnly, ctrl.signal)
      .then(({ data }) => setResult({ key, data, total: data.length, error: null }))
      .catch((error: Error) => {
        if (error.name !== 'AbortError') setResult((r) => ({ ...r, key, error }))
      })
    return () => ctrl.abort()
  }, [key, freshersOnly])

  return { data: result.data, error: result.error, loading: result.key !== key }
}
