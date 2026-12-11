import { ArrowLeft, Search } from 'lucide-react'

import { StatusPage } from '@/components/StatusPage'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <StatusPage
      code="404"
      title="This page isn’t here."
      actions={
        <>
          <Button asChild className="h-11 rounded-lg px-5">
            <a href="/?view=jobs">
              <Search className="size-4" /> Browse jobs
            </a>
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-lg bg-card px-5">
            <a href="/">
              <ArrowLeft className="size-4" /> Back to home
            </a>
          </Button>
        </>
      }
    >
      <p>
        The link may be old or mistyped. <code className="rounded bg-muted px-1.5 py-0.5">{location.pathname}</code> doesn’t match
        anything on firstrole.
      </p>
    </StatusPage>
  )
}
