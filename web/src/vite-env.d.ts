/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend base URL. Leave empty to call the API on the same origin. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
