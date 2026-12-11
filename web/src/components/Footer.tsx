import { Logo } from './Logo'

export function Footer({ onDark = false }: { onDark?: boolean }) {
  return (
    <footer className={onDark ? 'text-primary-foreground' : 'border-t border-rule text-muted-foreground'}>
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center sm:px-8">
        <Logo className={onDark ? undefined : 'text-foreground'} />
        <nav className="flex gap-6">
          <a href="/docs" className="hover:underline hover:underline-offset-4">API docs</a>
          <a href="/health" className="hover:underline hover:underline-offset-4">Status</a>
        </nav>
      </div>
    </footer>
  )
}
