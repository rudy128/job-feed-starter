import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { NotFound } from './components/NotFound.tsx'

// The whole app lives at "/"; any other path is a 404.
const isHome = ['/', '/index.html'].includes(location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>{isHome ? <App /> : <NotFound />}</ErrorBoundary>
  </StrictMode>,
)
