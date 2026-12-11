import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `pnpm build` writes dist/ (deployed as its own Vercel project). `pnpm build:local`
// writes ../public so `uv run uvicorn app.main:app` serves page and API together.
// In dev, API calls are proxied to uvicorn on :8000 unless VITE_API_URL is set.
const API = process.env.API_URL ?? 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks: app changes don't bust the cached libraries.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/ },
            { name: 'ui', test: /node_modules[\\/](radix-ui|@radix-ui|vaul|lucide-react)[\\/]/ },
          ],
        },
      },
    },
  },
  server: {
    proxy: Object.fromEntries(['/jobs', '/cities', '/health', '/docs', '/redoc', '/openapi.json'].map((p) => [p, API])),
  },
})
