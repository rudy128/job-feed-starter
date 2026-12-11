import { apiUrl } from './config'

export type Job = {
  id: string
  title: string
  company: string
  city: string
  experience: string
  posted_on: string
  url: string
  min_years: number | null
}

export type CityCount = { city: string; count: number }

export type JobFilters = { q?: string; city?: string; freshersOnly?: boolean }

export class ApiError extends Error {
  traceId: string | null
  constructor(message: string, traceId: string | null) {
    super(message)
    this.traceId = traceId
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<{ data: T; total: number | null }> {
  const res = await fetch(apiUrl(path), { signal, headers: { Accept: 'application/json' } })
  const traceId = res.headers.get('x-trace-id')
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = await res.json()
      message = body?.error?.details ?? body?.error?.message ?? message
      if (typeof message !== 'string') message = body.error.message
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(message, traceId)
  }
  const total = res.headers.get('x-total-count')
  return { data: (await res.json()) as T, total: total === null ? null : Number(total) }
}

export function fetchJobs(filters: JobFilters, signal?: AbortSignal) {
  const params = new URLSearchParams()
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  if (filters.city) params.set('city', filters.city)
  if (filters.freshersOnly === false) params.set('fresher_only', 'false')
  const qs = params.toString()
  return get<Job[]>(`/jobs${qs ? `?${qs}` : ''}`, signal)
}

export function fetchCities(freshersOnly = true, signal?: AbortSignal) {
  return get<CityCount[]>(`/cities${freshersOnly ? '' : '?fresher_only=false'}`, signal)
}

export function fetchJob(id: string, signal?: AbortSignal) {
  return get<Job>(`/jobs/${encodeURIComponent(id)}`, signal)
}

export type Health = { status: string; jobs_loaded: number; data_version: string }

export function fetchHealth(signal?: AbortSignal) {
  return get<Health>('/health', signal)
}
