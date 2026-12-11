import { ArrowLeft, RotateCw } from 'lucide-react'
import { Component, type ErrorInfo, type ReactNode } from 'react'

import { StatusPage } from '@/components/StatusPage'
import { Button } from '@/components/ui/button'

type State = { error: Error | null }

/** Catches render errors anywhere below it and shows a friendly page instead of a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('firstrole crashed', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <StatusPage
        code="Error"
        title="Something went wrong."
        actions={
          <>
            <Button className="h-11 rounded-lg px-5" onClick={() => location.reload()}>
              <RotateCw className="size-4" /> Reload the page
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-lg bg-card px-5">
              <a href="/">
                <ArrowLeft className="size-4" /> Back to home
              </a>
            </Button>
          </>
        }
      >
        <p>The page hit an unexpected problem. Reloading usually fixes it. If it keeps happening, try again in a few minutes.</p>
        <p className="mt-3">
          Details: <code className="rounded bg-muted px-1.5 py-0.5">{this.state.error.message || 'Unknown error'}</code>
        </p>
      </StatusPage>
    )
  }
}
