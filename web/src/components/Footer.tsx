import { Logo } from './Header'

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
        <Logo />
        <p>Fictional listings for a hiring exercise.</p>
        <nav className="flex gap-4">
          <a href="/docs" className="hover:text-foreground">API docs</a>
          <a href="/health" className="hover:text-foreground">Status</a>
        </nav>
      </div>
    </footer>
  )
}
