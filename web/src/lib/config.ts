/**
 * Backend base URL, from VITE_API_URL at build time (e.g. https://api.firstrole.app).
 * Empty means same origin: the Vite dev server proxies API routes to uvicorn.
 */
export const API_URL = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '')

export function apiUrl(path: string) {
  return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`
}
