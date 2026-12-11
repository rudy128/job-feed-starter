import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { Logo } from '@/components/Logo'

type Props = { code: string; title: string; children: ReactNode; actions: ReactNode }

const ease = [0.16, 1, 0.3, 1] as const

/** Full-page message used by the 404 and error screens. */
export function StatusPage({ code, title, children, actions }: Props) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="flex h-18 items-center px-4 sm:px-8 lg:px-16">
        <a href="/" aria-label="firstrole home" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
          <Logo />
        </a>
      </header>
      <main className="flex flex-1 items-center px-4 pb-24 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="tabular text-primary"
          >
            {code}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, ease, delay: 0.05 }}
            className="mt-3 text-balance font-display text-display"
          >
            {title}
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.15 }}
            className="mt-5 max-w-xl text-muted-foreground"
          >
            {children}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.25 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            {actions}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
